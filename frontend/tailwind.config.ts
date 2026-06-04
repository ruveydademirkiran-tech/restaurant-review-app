import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1f2933",
        line: "#d7dde5",
        paper: "#f7f8fa",
        brand: "#0f766e"
      }
    }
  },
  plugins: []
};

export default config;
