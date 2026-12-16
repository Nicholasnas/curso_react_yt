export default function Input({ className = '', ...props }) {
 return (
        <input
            {...props} // espalha todas as props recebidas para o input, como type, placeholder, value e onChange
            className={`border border-slate-300 outline-slate-400 px-4 py-2 ${className}`}
        />
 );
}
