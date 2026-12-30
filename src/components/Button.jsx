const VARIANTES = {
  foco: "bg-tomate text-sobre hover:bg-tomate-escuro",
  principal: "bg-destaque text-sobre hover:bg-destaque-forte",
  secundario: "bg-fundo text-tinta hover:bg-apagado",
  discreto: "text-tinta-fraca hover:bg-fundo hover:text-tinta",
  perigo: "text-tomate-escuro hover:bg-tomate-fundo",
};

// Tira o className de dentro das props para juntar com as classes padrão,
// em vez de uma sobrescrever a outra. O children vai junto no {...props}.
export default function Button({ className = '', variante = 'secundario', type = 'button', ...props }) {
    return (
        <button
            type={type}
            {...props}
            className={`inline-flex min-h-10 min-w-10 items-center justify-center gap-2 rounded-xl px-4 font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-tinta ${VARIANTES[variante]} ${className}`}
        />
    )
}
