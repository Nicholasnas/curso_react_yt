// Os valores de cada tema ficam em src/index.css
const cor = (nome) => `rgb(var(--${nome}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        fundo: cor("fundo"),
        cartao: cor("cartao"),
        apagado: cor("apagado"),
        borda: cor("borda"),
        sobre: cor("sobre"),
        tinta: { DEFAULT: cor("tinta"), fraca: cor("tinta-fraca") },
        destaque: { DEFAULT: cor("destaque"), forte: cor("destaque-forte") },
        tomate: { DEFAULT: cor("tomate"), escuro: cor("tomate-escuro"), fundo: cor("tomate-fundo") },
        ambar: { DEFAULT: cor("ambar"), escuro: cor("ambar-escuro") },
        ceu: { DEFAULT: cor("ceu"), escuro: cor("ceu-escuro") },
        folha: { DEFAULT: cor("folha"), escuro: cor("folha-escuro") },
        painel: {
          DEFAULT: cor("painel"),
          descanso: cor("painel-descanso"),
          texto: cor("painel-texto"),
          fraco: cor("painel-fraco"),
          traco: cor("painel-traco"),
          foco: cor("painel-foco"),
          pausa: cor("painel-pausa"),
        },
      },
    },
  },
  plugins: [],
}
