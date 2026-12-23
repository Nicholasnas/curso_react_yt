// Tira o className de dentro das props para juntar com as classes padrão,
// em vez de uma sobrescrever a outra. O children vai junto no {...props}.
export default function Button({ className = '', type = 'button', ...props }) {
    return (
        <button
            type={type}
            {...props}
            className={`bg-slate-400 text-white p-2 rounded-md transition-colors hover:bg-slate-500 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-600 ${className}`}
        />
    )
}
