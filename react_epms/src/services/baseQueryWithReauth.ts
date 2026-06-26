

// services/baseQueryWithReauth.ts
import { logout, setTokens } from "../features/auth/authSlice";
import { baseQuery } from "./baseQuery";
import type { AuthResponse } from "../features/auth/authTypes";

// Queue for pending requests while refreshing
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: any = null, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

export const baseQueryWithReauth = async (args: any, api: any, extraOptions: any) => {
  let result = await baseQuery(args, api, extraOptions);

  // Don't try to refresh on the refresh endpoint itself to avoid loops
  if (args.url === "/auth/refresh") return result;

  // If access token expired (401)
  if (result.error && result.error.status === 401) {
    const state = api.getState();
    const refreshToken = state.auth.refreshToken;

    // No refresh token -> logout
    if (!refreshToken) {
      api.dispatch(logout());
      return result;
    }
    
    // If already refreshing, queue this request
    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then(token => {
        if (token) {
          // Retry with new token
          return baseQuery(
            {
              ...args,
              headers: {
                ...args.headers,
                Authorization: `Bearer ${token}`,
              },
            },
            api,
            extraOptions
          );
        }
        return result;
      });
    }

    isRefreshing = true;

    try {
      // Attempt to refresh token
      const refreshResult = await baseQuery(
        {
          url: "/auth/refresh",
          method: "POST",
          body: { refreshToken },
          headers: { Authorization: "" },
        },
        api,
        extraOptions
      );

      if (refreshResult.data) {
        const data = refreshResult.data as AuthResponse;
        
        // Store new tokens
        api.dispatch(
          setTokens({
            access_token: data.access_token,
            refresh_token: data.refresh_token,
          })
        );

        // Process queued requests
        processQueue(null, data.access_token);

        // Retry original request with new token
        result = await baseQuery(
          {
            ...args,
            headers: {
              ...args.headers,
              Authorization: `Bearer ${data.access_token}`,
            },
          },
          api,
          extraOptions
        );
      } else {
        // Refresh failed - logout
        processQueue(refreshResult.error, null);
        api.dispatch(logout());
        sessionStorage.clear();
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      }
    } catch (error) {
      processQueue(error, null);
      api.dispatch(logout());
      sessionStorage.clear();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    } finally {
      isRefreshing = false;
    }
  }

  return result;
};