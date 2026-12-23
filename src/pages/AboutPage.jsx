import PageHeader from "../components/PageHeader";

const PASSOS = [
  ["Write the task", "A short title is enough. The description is optional."],
  ["Choose up to 3 for today", "Tap the sun on a task. Tasks due today go there on their own, and anything left open is still there tomorrow."],
  ["Break it into steps", "List the steps in the task details. The app always highlights the next one."],
  ["Start the focus timer", "You get 25 minutes for a single task. The timer keeps running even if you leave the page."],
  ["Take a break", "After each focus session you get a 5-minute break, and a 15-minute break after every 4 sessions."],
  ["Finish it", "Complete the steps and the task right in the panel. Done early? Skip to the break, and the session still counts."],
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-500 p-6">
      <div className="mx-auto w-full max-w-[500px]">
        <PageHeader>About</PageHeader>
        <div className="space-y-4 rounded-xl bg-white/90 p-6 shadow-sm">
          <p className="text-slate-700">
            This app helps you decide where to put your attention now and work on one thing at a time, with breaks.
          </p>
          <ol className="space-y-3">
            {PASSOS.map(([titulo, texto], indice) => (
              <li key={titulo} className="flex gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white"
                >
                  {indice + 1}
                </span>
                <p className="text-sm text-slate-600">
                  <strong className="block text-slate-700">{titulo}</strong>
                  {texto}
                </p>
              </li>
            ))}
          </ol>
          <p className="border-t border-slate-200 pt-4 text-sm text-slate-600">
            Your tasks are stored only in this browser. Open the settings and export a backup to keep them safe or move
            them to another device.
          </p>
          <p className="text-sm text-slate-600">
            To use it like an app, open the browser menu and choose Install or Add to Home screen. After your first
            visit, it even opens offline.
          </p>
        </div>
      </div>
    </div>
  );
}
