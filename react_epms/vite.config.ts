// import { defineConfig } from "vite";
// import react from "@vitejs/plugin-react";
// import tailwindcss from "@tailwindcss/vite";

// export default defineConfig({
//   define: {
//     global: "window", // global ကို window အဖြစ် သတ်မှတ်ပေးလိုက်ခြင်း
//   },
//   plugins: [react(), tailwindcss()],
// });

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig({
  define: {
    global: "window",
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
   optimizeDeps: {
    include: ['recharts', 'react-is']
  },
  plugins: [react(), tailwindcss()],
});