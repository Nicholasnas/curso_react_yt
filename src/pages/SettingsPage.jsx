import PageHeader from "../components/PageHeader";
import SeusDados from "../components/SeusDados";
import SobreOSite from "../components/SobreOSite";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-slate-500 p-6">
      <div className="mx-auto w-full max-w-[500px] space-y-4">
        <PageHeader>Configurações</PageHeader>
        <SeusDados />
        <SobreOSite />
      </div>
    </div>
  );
}
