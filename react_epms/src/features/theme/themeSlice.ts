// import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

// export type ThemeMode = "light" | "dark";

// interface ThemeState {
//     mode: ThemeMode;
// }

// const initialState: ThemeState = {
//     mode: (localStorage.getItem("theme") as ThemeMode) || "light",
// };

// const themeSlice = createSlice({
//     name: "theme",
//     initialState,
//     reducers: {
//         setTheme: (state,action: PayloadAction<ThemeMode>) => {
//             state.mode = action.payload;
//             localStorage.setItem("theme", action.payload);
//         },
//         toggleTheme: (state) => {
//             state.mode = state.mode === "light" ? "dark" : "light";
//             localStorage.setItem("theme", state.mode);
//         },
//     },
// });

// export const {setTheme, toggleTheme} = themeSlice.actions;
// export default themeSlice.reducer;

import { createSlice, type PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark";
export type ThemeColor = "blue" | "green" | "purple" | "orange" | "teal" | "rose";

interface ThemeState {
    mode: ThemeMode;
    color: ThemeColor;
    isLoading: boolean;
}

const callApi = async (url: string, method: string, body?: any) => {
    const token = localStorage.getItem("accessToken");
    const response = await fetch(`http://localhost:8080/api/v1${url}`, {
        method,
        headers: {
            "Content-Type": "application/json",
            "Authorization": token ? `Bearer ${token}` : "",
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    
    if (!response.ok) {
        throw new Error(`API call failed: ${response.status}`);
    }
    
    return response.json();
};

export const loadUserTheme = createAsyncThunk(
    "theme/loadUserTheme",
    async (): Promise<{ mode: ThemeMode; color: ThemeColor }> => {
        try {
            const data = await callApi("/user/me/theme", "GET");
            return { mode: data.mode || "light", color: data.color || "blue" };
        } catch (error) {
            const saved = localStorage.getItem("theme");
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    return { mode: parsed.mode || "light", color: parsed.color || "blue" };
                } catch {
                    return { mode: "light", color: "blue" };
                }
            }
            return { mode: "light", color: "blue" };
        }
    }
);

export const saveUserTheme = createAsyncThunk<
    { mode: ThemeMode; color: ThemeColor },
    { mode: ThemeMode; color: ThemeColor }
>(
    "theme/saveUserTheme",
    async (themeData) => {
        try {
            await callApi("/user/me/theme", "PUT", themeData);
            localStorage.setItem("theme", JSON.stringify(themeData));
            return themeData;
        } catch (error) {
            localStorage.setItem("theme", JSON.stringify(themeData));
            return themeData;
        }
    }
);

const getInitialState = (): ThemeState => {
    const saved = localStorage.getItem("theme");
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            return {
                mode: parsed.mode || "light",
                color: parsed.color || "blue",
                isLoading: false,
            };
        } catch {
            return { mode: "light", color: "blue", isLoading: false };
        }
    }
    return { mode: "light", color: "blue", isLoading: false };
};

const themeSlice = createSlice({
    name: "theme",
    initialState: getInitialState(),
    reducers: {
        setThemeMode: (state, action: PayloadAction<ThemeMode>) => {
            state.mode = action.payload;
            localStorage.setItem("theme", JSON.stringify({ 
                mode: state.mode, 
                color: state.color 
            }));
        },
        setThemeColor: (state, action: PayloadAction<ThemeColor>) => {
            state.color = action.payload;
            localStorage.setItem("theme", JSON.stringify({ 
                mode: state.mode, 
                color: state.color 
            }));
        },
        toggleThemeMode: (state) => {
            state.mode = state.mode === "light" ? "dark" : "light";
            localStorage.setItem("theme", JSON.stringify({ 
                mode: state.mode, 
                color: state.color 
            }));
        },
        resetTheme: (state) => {
            state.mode = "light";
            state.color = "blue";
            localStorage.setItem("theme", JSON.stringify({ 
                mode: state.mode, 
                color: state.color 
            }));
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadUserTheme.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(loadUserTheme.fulfilled, (state, action) => {
                state.mode = action.payload.mode;
                state.color = action.payload.color;
                state.isLoading = false;
            })
            .addCase(loadUserTheme.rejected, (state) => {
                state.isLoading = false;
            })
            .addCase(saveUserTheme.fulfilled, (state, action) => {
                state.mode = action.payload.mode;
                state.color = action.payload.color;
            });
    },
});

export const { setThemeMode, setThemeColor, toggleThemeMode, resetTheme } = themeSlice.actions;
export default themeSlice.reducer;