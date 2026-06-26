// import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
// import type { AuthResponse, AuthState, User } from "./authTypes";

// const loadFromSessionStorage = () => {
//   try {
//     const accessToken = sessionStorage.getItem("accessToken");
//     const refreshToken = sessionStorage.getItem("refreshToken");
//     const user = sessionStorage.getItem("user");
//     return {
//       accessToken,
//       refreshToken,
//       user: user ? JSON.parse(user) : null,
//     };
//   } catch {
//     return { accessToken: null, refreshToken: null, user: null };
//   }
// };

// const { accessToken: savedAccessToken, refreshToken: savedRefreshToken, user: savedUser } = loadFromSessionStorage();

// const initialState: AuthState = {
//   user: savedUser || null,
//   accessToken: savedAccessToken || null,
//   refreshToken: savedRefreshToken || null,
//   isAuthenticated: !!savedAccessToken,
// };

// const authSlice = createSlice({
//   name: "auth",
//   initialState,
//   reducers: {
//     loginSuccess: (state, action: PayloadAction<{ access_token: string; refresh_token: string; user?: User }>) => {
//       state.accessToken = action.payload.access_token;
//       state.refreshToken = action.payload.refresh_token;
//       state.isAuthenticated = true;
      
//       if (action.payload.user) {
//         state.user = action.payload.user;
//       }
      
//       sessionStorage.setItem("accessToken", action.payload.access_token);
//       sessionStorage.setItem("refreshToken", action.payload.refresh_token);
//       if (action.payload.user) {
//         sessionStorage.setItem("user", JSON.stringify(action.payload.user));
//       }
//     },
//     // setTokens: (state, action: PayloadAction<{ access_token: string; refresh_token: string }>) => {
//     //   state.accessToken = action.payload.access_token;
//     //   state.refreshToken = action.payload.refresh_token;
//     //   state.isAuthenticated = true;
      
//     //   sessionStorage.setItem("accessToken", action.payload.access_token);
//     //   sessionStorage.setItem("refreshToken", action.payload.refresh_token);
//     // },

//     //now
//     setTokens: (state, action: PayloadAction<{ access_token: string; refresh_token: string }>) => {
//     console.log("Setting new tokens:", action.payload);
//     state.accessToken = action.payload.access_token;
//     state.refreshToken = action.payload.refresh_token;
//     state.isAuthenticated = true;
    
//     sessionStorage.setItem("accessToken", action.payload.access_token);
//     sessionStorage.setItem("refreshToken", action.payload.refresh_token);
// },
// //    logout: (state) => {
// //   state.user = null;
// //   state.accessToken = null;
// //   state.refreshToken = null;
// //   state.isAuthenticated = false;
  
// //   sessionStorage.clear(); // Wipes everything in one go
// // },
// logout: (state) => {
//   state.user = null;
//   state.accessToken = null;
//   state.refreshToken = null;
//   state.isAuthenticated = false;
  
//   sessionStorage.clear();
//   // ✅ Also clear localStorage if you're using it
//   localStorage.removeItem("accessToken");
//   localStorage.removeItem("refreshToken");
// },
//     setUser: (state, action: PayloadAction<User>) => {
//       state.user = action.payload;
//       sessionStorage.setItem("user", JSON.stringify(action.payload));
//     },
//   },
// });

// export const { loginSuccess, logout, setTokens, setUser } = authSlice.actions;
// export default authSlice.reducer;


// import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
// import type { AuthState, User } from "./authTypes";

// const loadFromSessionStorage = () => {
//   try {
//     const accessToken = sessionStorage.getItem("accessToken");
//     const refreshToken = sessionStorage.getItem("refreshToken");
//     const user = sessionStorage.getItem("user");

//     return {
//       accessToken,
//       refreshToken,
//       user: user ? JSON.parse(user) : null,
//     };
//   } catch {
//     return { accessToken: null, refreshToken: null, user: null };
//   }
// };

// const { accessToken, refreshToken, user } = loadFromSessionStorage();

// const initialState: AuthState = {
//   user: user || null,
//   accessToken: accessToken || null,
//   refreshToken: refreshToken || null,
//   isAuthenticated: !!accessToken,
// };

// const authSlice = createSlice({
//   name: "auth",
//   initialState,
//   reducers: {
//     loginSuccess: (
//       state,
//       action: PayloadAction<{ access_token: string; refresh_token: string; user?: User }>
//     ) => {
//       state.accessToken = action.payload.access_token;
//       state.refreshToken = action.payload.refresh_token;
//       state.isAuthenticated = true;
//       state.user = action.payload.user || null;

//       sessionStorage.setItem("accessToken", action.payload.access_token);
//       sessionStorage.setItem("refreshToken", action.payload.refresh_token);

//       if (action.payload.user) {
//         sessionStorage.setItem("user", JSON.stringify(action.payload.user));
//       }
//     },

//     setTokens: (
//       state,
//       action: PayloadAction<{ access_token: string; refresh_token: string }>
//     ) => {
//       state.accessToken = action.payload.access_token;
//       state.refreshToken = action.payload.refresh_token;
//       state.isAuthenticated = true;

//       sessionStorage.setItem("accessToken", action.payload.access_token);
//       sessionStorage.setItem("refreshToken", action.payload.refresh_token);
//     },

//     logout: (state) => {
//       state.user = null;
//       state.accessToken = null;
//       state.refreshToken = null;
//       state.isAuthenticated = false;

//       sessionStorage.clear();
//       localStorage.removeItem("accessToken");
//       localStorage.removeItem("refreshToken");
//     },

//     setUser: (state, action: PayloadAction<User>) => {
//       state.user = action.payload;
//       sessionStorage.setItem("user", JSON.stringify(action.payload));
//     },
//   },
// });

// export const { loginSuccess, logout, setTokens, setUser } = authSlice.actions;
// export default authSlice.reducer;


// features/auth/authSlice.ts
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, User } from "./authTypes";

const loadFromSessionStorage = () => {
  try {
    const accessToken = sessionStorage.getItem("accessToken");
    const refreshToken = sessionStorage.getItem("refreshToken");
    const user = sessionStorage.getItem("user");

    return {
      accessToken,
      refreshToken,
      user: user ? JSON.parse(user) : null,
    };
  } catch {
    return { accessToken: null, refreshToken: null, user: null };
  }
};

const { accessToken, refreshToken, user } = loadFromSessionStorage();

const initialState: AuthState = {
  user: user || null,
  accessToken: accessToken || null,
  refreshToken: refreshToken || null,
  isAuthenticated: !!accessToken,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    loginSuccess: (
      state,
      action: PayloadAction<{ access_token: string; refresh_token: string; user?: User }>
    ) => {
      state.accessToken = action.payload.access_token;
      state.refreshToken = action.payload.refresh_token;
      state.isAuthenticated = true;
      state.user = action.payload.user || null;

      sessionStorage.setItem("accessToken", action.payload.access_token);
      sessionStorage.setItem("refreshToken", action.payload.refresh_token);

      if (action.payload.user) {
        sessionStorage.setItem("user", JSON.stringify(action.payload.user));
      }
    },

    setTokens: (
      state,
      action: PayloadAction<{ access_token: string; refresh_token: string }>
    ) => {
      console.log("🔄 Setting new tokens:", action.payload);
      state.accessToken = action.payload.access_token;
      state.refreshToken = action.payload.refresh_token;
      state.isAuthenticated = true;

      sessionStorage.setItem("accessToken", action.payload.access_token);
      sessionStorage.setItem("refreshToken", action.payload.refresh_token);
    },

    logout: (state) => {
      console.log("🚪 Logging out, clearing all tokens");
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isAuthenticated = false;

      sessionStorage.clear();
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
    },

    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      sessionStorage.setItem("user", JSON.stringify(action.payload));
    },
  },
});

export const { loginSuccess, logout, setTokens, setUser } = authSlice.actions;
export default authSlice.reducer;