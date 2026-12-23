import { useEffect, useState } from "react";
import { useAppSelector } from "@/app/hooks";
import AppShell from "@/components/layout/AppShell";
import { Moon, ShieldCheck, Sun, UserRound } from "lucide-react";

type Theme = "light" | "dark";
const THEME_KEY = "payflowx-theme";
function readTheme(): Theme {
  try { return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; }
  catch { return "light"; }
}
export default function Settings() {
  const { email, fullName } = useAppSelector(s => s.auth);
  const [theme, setTheme] = useState<Theme>(readTheme);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage may be unavailable */ }
  }, [theme]);
  return <AppShell>
    <div className="mb-8"><p className="text-sm font-semibold text-blue-600">PREFERENCES</p><h2 className="mt-1 text-3xl font-bold text-slate-900">Settings</h2><p className="mt-2 text-slate-500">Manage your account and appearance preferences.</p></div>
    <div className="max-w-2xl space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5"><span className="rounded-xl bg-blue-50 p-3 text-blue-600"><UserRound/></span><div><h3 className="font-bold text-slate-900">Profile</h3><p className="text-sm text-slate-500">Details associated with this session</p></div></div>
        <dl className="mt-6 space-y-5"><div><dt className="text-sm text-slate-500">Full name</dt><dd className="mt-1 font-semibold text-slate-900">{fullName || "Not provided by authentication response"}</dd></div><div><dt className="text-sm text-slate-500">Email</dt><dd className="mt-1 font-semibold text-slate-900">{email || "—"}</dd></div></dl>
        <div className="mt-7 flex gap-3 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800"><ShieldCheck size={20} className="shrink-0"/><p>Your session uses access-token authentication and refresh-token support. Sign out when using a shared device.</p></div>
      </section>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="flex items-center gap-3"><span className="rounded-xl bg-indigo-50 p-3 text-indigo-600">{theme === "dark" ? <Moon/> : <Sun/>}</span><div><h3 className="font-bold text-slate-900">Appearance</h3><p className="text-sm text-slate-500">Choose how PayFlowX looks on this device.</p></div></div>
        <div className="mt-6 flex items-center justify-between gap-4 rounded-xl border border-slate-200 p-4"><div><p className="font-semibold text-slate-900">Dark theme</p><p className="mt-1 text-sm text-slate-500">Use a darker interface across the application.</p></div><button type="button" role="switch" aria-checked={theme === "dark"} aria-label="Enable dark theme" onClick={() => setTheme(current => current === "dark" ? "light" : "dark")} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${theme === "dark" ? "bg-blue-600" : "bg-slate-300"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${theme === "dark" ? "translate-x-6" : "translate-x-1"}`}/></button></div>
        <p className="mt-3 text-xs text-slate-400">Your preference is saved on this device and restored next time you open PayFlowX.</p>
      </section>
    </div>
  </AppShell>;
}
