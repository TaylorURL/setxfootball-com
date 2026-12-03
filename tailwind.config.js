// Use ds-* colours; primary and accent exist only for the preset's gradient utilities.
const dsPreset = require("@bradley-t-t/sunday-design-system/tailwind-preset");

// The preset's bare var() colours break opacity modifiers like bg-ds-bg/85, so these
// use color-mix. The var(--tw- guard keeps unmodified colours from becoming NaN%.
const DS_COLOR_NAMES = [
  "bg",
  "bg-recessed",
  "bg-elevated",
  "surface",
  "surface-2",
  "surface-3",
  "border",
  "border-strong",
  "border-input",
  "border-hover",
  "text",
  "text-muted",
  "text-faint",
  "accent",
  "accent-bright",
  "accent-glow",
  "accent-soft",
  "accent-softer",
  "on-accent",
  "on-media",
  "on-media-muted",
  "on-media-ring",
  "glow-neutral",
  "positive",
  "positive-soft",
  "warning",
  "warning-soft",
  "danger",
  "danger-soft",
  "violet",
  "violet-soft",
  "indigo",
  "indigo-soft",
  "cyan",
  "cyan-soft",
  "slate",
  "slate-soft",
  "overlay",
  "glass-fill",
  "glass-border",
  "companion-contact",
  "companion-aura",
  "gold",
  "gold-soft",
  "on-gold",
  "ink",
  "eyebrow-bg",
  "eyebrow-fg",
  "eyebrow-rule",
];

const dsColor =
  (name) =>
  ({ opacityValue }) => {
    const token = `var(--ds-${name})`;
    const modified =
      opacityValue !== undefined &&
      opacityValue !== "1" &&
      !String(opacityValue).startsWith("var(--tw-");
    return modified
      ? `color-mix(in srgb, ${token} calc(${opacityValue} * 100%), transparent)`
      : token;
  };

const ds = Object.fromEntries(DS_COLOR_NAMES.map((name) => [name, dsColor(name)]));

module.exports = {
  presets: [dsPreset],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html",
    "./node_modules/@bradley-t-t/sunday-design-system/dist/*.js",
  ],
  theme: {
    extend: {
      colors: {
        ds,
        primary: {
          50: "var(--primary-50)",
          100: "var(--primary-100)",
          200: "var(--primary-200)",
          300: "var(--primary-300)",
          400: "var(--primary-400)",
          500: "var(--primary-500)",
          600: "var(--primary-600)",
          700: "var(--primary-700)",
          800: "var(--primary-800)",
          900: "var(--primary-900)",
        },
        accent: {
          50: "var(--accent-50)",
          100: "var(--accent-100)",
          200: "var(--accent-200)",
          300: "var(--accent-300)",
          400: "var(--accent-400)",
          500: "var(--accent-500)",
          600: "var(--accent-600)",
          700: "var(--accent-700)",
          800: "var(--accent-800)",
          900: "var(--accent-900)",
        },
      },
      // The preset sets dropdown through tooltip; spark must stay above every
      // one of them, modals included.
      zIndex: {
        base: "1",
        raised: "10",
        "sticky-nav": "1150",
        spark: "1700",
      },
      fontFamily: {
        display: ["Archivo", "Archivo Fallback", "ui-sans-serif", "system-ui", "sans-serif"],
        body: ["Archivo", "Archivo Fallback", "ui-sans-serif", "system-ui", "sans-serif"],
        numeral: ["Oswald", "Oswald Fallback", "Arial Narrow", "ui-sans-serif", "sans-serif"],
        mono: ["JetBrains Mono", "JetBrains Mono Fallback", "ui-monospace", "monospace"],
      },
      // The site has no shadows; these names stay so existing classes still resolve.
      boxShadow: {
        "hard-sm": "none",
        hard: "none",
        "hard-lg": "none",
        "hard-xl": "none",
        "hard-pressed": "none",
      },
      borderWidth: {
        rule: "var(--rule)",
      },
      minHeight: {
        control: "var(--control-h)",
      },
      height: {
        control: "var(--control-h)",
      },
      // Tailwind's ease-out points at the design system's curve so there is only one.
      transitionTimingFunction: {
        out: "var(--ease-out)",
      },
      transitionDuration: {
        press: "var(--duration-press)",
        state: "var(--duration-state)",
        enter: "var(--duration-enter)",
      },
      maxWidth: {
        measure: "var(--measure)",
      },
    },
  },
  plugins: [],
};
