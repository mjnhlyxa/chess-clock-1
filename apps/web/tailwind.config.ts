import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "bg-page": "var(--bg-page)",
        "bg-surface": "var(--bg-surface)",
        "bg-surface-elevated": "var(--bg-surface-elevated)",
        "clock-white-bg": "var(--clock-white-bg)",
        "clock-white-text": "var(--clock-white-text)",
        "clock-black-bg": "var(--clock-black-bg)",
        "clock-black-text": "var(--clock-black-text)",
        "accent-primary": "var(--accent-primary)",
        "accent-secondary": "var(--accent-secondary)",
        "accent-gold": "var(--accent-gold)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "success": "var(--success)",
        "warning": "var(--warning)",
        "error": "var(--error)",
        "info": "var(--info)",
        "timer-running": "var(--timer-running)",
        "timer-warning": "var(--timer-warning)",
        "timer-critical": "var(--timer-critical)",
        "timer-paused": "var(--timer-paused)",
      },
      fontFamily: {
        heading: ["var(--font-heading)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        sm: "4px",
        md: "8px",
        lg: "12px",
        full: "9999px",
      },
      boxShadow: {
        glow: "0 0 20px rgba(233, 69, 96, 0.4)",
        md: "0 4px 12px rgba(0, 0, 0, 0.4)",
        lg: "0 8px 32px rgba(0, 0, 0, 0.5)",
      },
    },
  },
  plugins: [],
};

export default config;
