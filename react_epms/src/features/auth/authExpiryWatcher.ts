import { jwtDecode } from "jwt-decode";
import { logout } from "./authSlice";
import type { AppDispatch } from "../../app/store";

let logoutTimer: any = null;

export const startAuthExpiryWatcher = (
  dispatch: AppDispatch,
  refreshToken: string | null
) => {
  if (!refreshToken) return;

  try {
    const decoded: any = jwtDecode(refreshToken);
    const expiryTime = decoded.exp * 1000;
    const now = Date.now();

    const timeout = expiryTime - now;

    if (logoutTimer) clearTimeout(logoutTimer);

    if (timeout <= 0) {
      dispatch(logout());
      return;
    }

    logoutTimer = setTimeout(() => {
      console.log("🚨 Refresh token expired → auto logout");
      dispatch(logout());
    }, timeout);

  } catch (err) {
    dispatch(logout());
  }
};