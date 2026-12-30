export default function Input({ className = '', ...props }) {
 return (
        <input
            {...props} // espalha todas as props recebidas para o input, como type, placeholder, value e onChange
            className={`min-h-10 w-full rounded-xl border border-borda bg-cartao px-3 text-tinta placeholder:text-tinta-fraca outline-none focus:border-tinta focus:ring-2 focus:ring-apagado ${className}`}
        />
 );
}
