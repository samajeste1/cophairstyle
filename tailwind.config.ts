import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#1a237e", // Bleu foncé professionnel
        secondary: "#ffd700", // Or pour aspect premium
        accent: "#4a90e2", // Bleu clair pour les accents
      },
    },
  },
  plugins: [],
};
export default config;
