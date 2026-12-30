import PageHeader from "../components/PageHeader";

const PASSOS = [
  ["Write the task", "A short title is enough. You can add a description later, in the task details."],
  ["Plan your day", "New tasks are due today and repeat every day, unless you change that. Drag tasks between Today and Later, or use the button on each one. Anything left open is still there tomorrow."],
  ["Reach a bigger goal", "Open Goals at the top and paste the steps of a course or project. On the days you choose, the next step goes to Today."],
  ["Break it into steps", "List the steps in the task details. The app always highlights the next one."],
  ["Start the focus timer", "Choose 5 to 30 minutes for a single task. The timer keeps running even if you leave the page. You can also turn on a background noise."],
  ["Take a break", "After each focus session you get a 5-minute break, and a 15-minute break after every 4 sessions."],
  ["Finish it", "Complete the steps and the task right in the panel. Done early? Skip to the break, and the session still counts."],
  ["Review what you study", "Open Review at the top, choose a topic and a level, and answer a few cards. Each one comes back later, so you remember it longer. To study from your own notes, import them in Your cards. For a task without cards, turn on Study task in its details."],
];

export default function AboutPage() {
  return (
    <div className="min-h-screen px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <PageHeader>About</PageHeader>
        <div className="space-y-4 rounded-2xl bg-cartao p-5">
          <p>
            This app helps you decide where to put your attention now and work on one thing at a time, with breaks.
          </p>
          <ol className="space-y-3">
            {PASSOS.map(([titulo, texto], indice) => (
              <li key={titulo} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-destaque text-xs font-semibold text-sobre"
                >
                  {indice + 1}
                </span>
                <p className="text-sm text-tinta-fraca">
                  <strong className="block text-tinta">{titulo}</strong>
                  {texto}
                </p>
              </li>
            ))}
          </ol>
          <p className="border-t border-apagado pt-4 text-sm text-tinta-fraca">
            Your tasks, goals and card reviews are stored only in this browser. Open the settings and export a backup to keep them safe or move
            them to another device.
          </p>
          <p className="text-sm text-tinta-fraca">
            To use it like an app, open the browser menu and choose Install or Add to Home screen. After your first
            visit, it even opens offline.
          </p>
        </div>
      </div>
    </div>
  );
}
