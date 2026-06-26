// // src/app/store.ts
// import { configureStore } from "@reduxjs/toolkit";
// import authReducer from "../features/auth/authSlice";
// import themeReducer from "../features/theme/themeSlice";
// import { api } from "../services/api";
// import { departmentApi } from "../features/department/departmentApi"; // ✅ Add this
// import { positionApi } from "../features/position/positionApi"; // ✅ Add this

// export const store = configureStore({
//     reducer: {
//         auth: authReducer,
//         theme: themeReducer,
//         [api.reducerPath]: api.reducer,
//         [departmentApi.reducerPath]: departmentApi.reducer, // ✅ Add this
//         [positionApi.reducerPath]: positionApi.reducer, // ✅ Add this
//     },
//     middleware: (getDefaultMiddleware) => 
//         getDefaultMiddleware().concat(
//             api.middleware,
//             departmentApi.middleware, // ✅ Add this
//             positionApi.middleware // ✅ Add this
//         ),
// });

// export type RootState = ReturnType<typeof store.getState>;
// export type AppDispatch = typeof store.dispatch;

import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../features/auth/authSlice";
import themeReducer from "../features/theme/themeSlice";
import { api } from "../services/api";
import { departmentApi } from "../features/department/departmentApi";
import { positionApi } from "../features/position/positionApi";
import { teamAssignmentApiSlice } from "../features/team assignment/teamAssignmentApiSlice"; // ✅ Add this
export const store = configureStore({
    reducer: {
        
        auth: authReducer,
        theme: themeReducer,
        [api.reducerPath]: api.reducer,
        [departmentApi.reducerPath]: departmentApi.reducer,
        [positionApi.reducerPath]: positionApi.reducer,
        [teamAssignmentApiSlice.reducerPath]:teamAssignmentApiSlice.reducer,
    },
    middleware: (getDefaultMiddleware) => 
        getDefaultMiddleware().concat(
            api.middleware,
            departmentApi.middleware,
            positionApi.middleware,
            teamAssignmentApiSlice.middleware
        ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;