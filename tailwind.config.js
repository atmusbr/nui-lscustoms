/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
  // O bundle original emite `.lowercase` (word-match incidental) e NÃO emite
  // `.filter` — que aqui vazaria do token `Array.filter(...)`. Forçamos a paridade.
  safelist: ["lowercase"],
  blocklist: ["filter"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Manrope",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
          '"Noto Color Emoji"',
        ],
      },
      // Cores de tema como string `rgb(var(--x))` SEM <alpha-value>: o parseColor
      // do Tailwind não consegue ler o var(), então a utility base sai limpa
      // (`rgb(var(--main))`) sem a maquinaria --tw-*-opacity — idêntico ao bundle.
      // Modificadores (`bg-from/40`) ainda funcionam via parse "loose".
      colors: {
        main: "rgb(var(--main))",
        mainText: "rgb(var(--mainText))",
        mainHover: "rgb(var(--mainHover))",
        accept: "rgb(var(--accept-background))",
        acceptText: "rgb(var(--accept-letter))",
        from: "rgb(var(--from))",
        to: "rgb(var(--to))",
      },
      backgroundImage: {
        // bg-default: gradiente horizontal único (cartão/painel).
        default:
          "linear-gradient(to right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / 0) 60%)",
        // bg-full: gradiente diagonal cheio.
        full: "linear-gradient(to bottom right, rgb(var(--from) / var(--tw-bg-opacity, 0.9)), rgb(var(--to) / var(--tw-bg-opacity, 0.9)))",
        "shadow-circle":
          "radial-gradient(circle, rgb(var(--main)), rgb(var(--main) / 0) 75%)",
        "shadow-circle-grayscale":
          "radial-gradient(circle, #c8c8c8, #c8c8c800 75%)",
        "shadow-out":
          "radial-gradient(rgb(var(--from) / 0.8), rgb(var(--from) / 0) 70%)",
      },
      keyframes: {
        dash: {
          "0%": { strokeDasharray: "1, 200", strokeDashoffset: "0" },
          "50%": { strokeDasharray: "89, 200", strokeDashoffset: "-35" },
          "100%": { strokeDasharray: "89, 200", strokeDashoffset: "-124" },
        },
        progress: {
          "0%": { width: "100%" },
          "100%": { width: "0%" },
        },
        rotate: {
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        dash: "dash 1.75s ease-in-out infinite",
        progress: "progress var(--timeout, 5s) linear",
        rotate: "rotate 1.5s linear infinite",
      },
      dropShadow: {
        light: "0.0625rem 0.0625rem 0.0625rem rgb(0 0 0 / 0.5)",
      },
      // Anel em rem (escala com o zoom do :root font-size).
      ringWidth: {
        1: "0.0625rem",
        4: "0.25rem",
      },
      // border-width DEFAULT em rem → `.border` agrupa com `.border-[0.0625rem]`.
      borderWidth: {
        DEFAULT: "0.0625rem",
      },
    },
  },
  plugins: [],
};
