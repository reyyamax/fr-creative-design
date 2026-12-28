import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    allowedHosts: true,
    // Browser eka /api kiyala gahuwama Vite server eka (sandbox eka athula)
    // backend ekata proxy karanawa — browser ekata localhost pennay na.
    proxy: {
      "/api": "http://localhost:4001",
      "/uploads": "http://localhost:4001",
    },
  },
});
