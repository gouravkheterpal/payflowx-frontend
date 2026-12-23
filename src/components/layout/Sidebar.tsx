import { NavLink } from "react-router-dom";
import { LayoutDashboard, Wallet, ArrowLeftRight, Send, Settings, ShieldCheck, CircleHelp } from "lucide-react";
const items = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/wallet", label: "My wallet", icon: Wallet },
  { to: "/send", label: "Send money", icon: Send },
  { to: "/transactions", label: "Activity", icon: ArrowLeftRight },
  { to: "/settings", label: "Account settings", icon: Settings },
];
export default function Sidebar() { return <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-slate-200/80 bg-white px-5 py-7 md:flex">
 <a href="/" className="mb-12 flex items-center gap-3 px-2"><span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#2457e6] text-white shadow-lg shadow-blue-200"><Wallet size={21}/></span><span><b className="block text-[19px] tracking-tight text-slate-950">PayFlow<span className="text-blue-600">X</span></b><small className="text-[11px] font-medium tracking-[.16em] text-slate-400">MONEY, IN MOTION</small></span></a>
 <p className="mb-3 px-3 text-[10px] font-bold tracking-[.18em] text-slate-400">YOUR SPACE</p><nav className="space-y-1.5">{items.map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} className={({isActive})=>`group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-semibold transition-all ${isActive?"bg-[#edf2ff] text-[#2457e6]":"text-slate-500 hover:bg-slate-50 hover:text-slate-900"}`}><Icon size={18}/>{label}</NavLink>)}</nav>
 <div className="mt-auto rounded-2xl bg-[#101d3a] p-4 text-white"><div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/10"><ShieldCheck size={18}/></div><p className="text-sm font-semibold">Your money, protected</p><p className="mt-1 text-xs leading-5 text-slate-300">Secure sessions and protected payment requests keep your wallet safer.</p><div className="mt-4 flex items-center gap-2 text-[10px] font-semibold tracking-wide text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400"/> SECURITY ACTIVE</div></div>
 <div className="mt-5 flex items-center gap-2 px-2 text-xs text-slate-400"><CircleHelp size={15}/> Help & support</div>
 </aside> }
