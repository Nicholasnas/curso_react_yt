export default function Input({ className = '', ...props }) {
 return (
        <input
            {...props} // espalha todas as props recebidas para o input, como type, placeholder, value e onChange
            className={`w-full rounded-md border border-slate-300 bg-white px-4 py-2 text-slate-700 placeholder:text-slate-400 outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-300 ${className}`}
        />
 );
}
