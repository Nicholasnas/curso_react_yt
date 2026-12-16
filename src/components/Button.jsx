// Tira o className de dentro das props para juntar com as classes padrão,
// em vez de uma sobrescrever a outra. O children vai junto no {...props}.
export default function Button({ className = '', ...props }) {
    return (
        <button
            {...props}
            className={`bg-slate-400 text-white p-2 rounded-md ${className}`}
        />
    )
}
