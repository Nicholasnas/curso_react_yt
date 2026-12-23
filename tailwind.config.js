/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fundo: "#E9EDF4",
        apagado: "#D3D9E4",
        borda: "#7C879D",
        tinta: { DEFAULT: "#17213A", suave: "#2E3B5C", claro: "#46536F", fraca: "#5B6478" },
        tomate: { DEFAULT: "#C9343F", escuro: "#B3242F", claro: "#FF7F86", fundo: "#FBE9EA" },
        folha: { DEFAULT: "#2F7D5B", claro: "#7FD1A9", escuro: "#1C4F3A" },
      },
    },
  },
  plugins: [],
}
