import type { Config } from "tailwindcss";

// Les couleurs de marque passent par des variables CSS (voir globals.css) :
// changer la teinte de ChurnSight se fait à un seul endroit.
const channel = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (name: string) =>
  Object.fromEntries(
    [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950].map((step) => [
      step,
      channel(`${name}-${step}`),
    ]),
  );

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/shared/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: scale("brand"),
        ink: {
          DEFAULT: channel("ink"),
          soft: channel("ink-soft"),
        },
        cream: {
          DEFAULT: channel("cream"),
          deep: channel("cream-deep"),
        },
        line: {
          DEFAULT: channel("line"),
          strong: channel("line-strong"),
        },
        accent: channel("accent"),
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: [
          "var(--font-display)",
          "var(--font-sans)",
          "ui-sans-serif",
          "sans-serif",
        ],
      },
      borderRadius: {
        card: "1.25rem",
        panel: "1.75rem",
      },
      boxShadow: {
        card: "0 1px 2px rgb(var(--ink) / 0.04), 0 1px 1px rgb(var(--ink) / 0.02)",
        lift: "0 12px 32px -12px rgb(var(--ink) / 0.18)",
        float: "0 32px 64px -24px rgb(var(--ink) / 0.28)",
      },
      letterSpacing: {
        display: "-0.035em",
      },
    },
  },
  plugins: [],
};

export default config;
