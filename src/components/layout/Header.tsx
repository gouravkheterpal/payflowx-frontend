import { Bell, LogOut, Menu, X, ArrowDownLeft, ArrowUpRight, CheckCheck, Clock3 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { clearCredentials } from "@/features/auth/authSlice";
import { api, useGetMyWalletQuery, useGetTransactionsQuery, useLogoutMutation } from "@/services/api";
import { formatINR } from "@/lib/format";

const titles: Record<string, string> = { "/": "Overview", "/wallet": "My wallet", "/send": "Send money", "/transactions": "Activity", "/settings": "Account settings" };

export default function Header({ name }: { name: string }) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const email = useAppSelector((s) => s.auth.email);
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const storageKey = `payflowx.notifications.readAt:${email ?? "anonymous"}`;
  const [lastReadAt, setLastReadAt] = useState(() => {
    if (typeof window === "undefined") return Date.now();
    const saved = window.localStorage.getItem(storageKey);
    return saved ? Number(saved) : Date.now();
  });
  const [logout, { isLoading }] = useLogoutMutation();
  const walletQuery = useGetMyWalletQuery(email ?? "", { skip: !email });
  const userId = walletQuery.data?.data.userId;
  const activityQuery = useGetTransactionsQuery(
    { userId: userId ?? "", page: 0, size: 10 },
    { skip: !userId, pollingInterval: 30000, refetchOnFocus: true },
  );
  const transactions = activityQuery.data?.data.content ?? [];
  const unreadCount = useMemo(
    () => transactions.filter((transaction) => new Date(transaction.createdAt).getTime() > lastReadAt).length,
    [transactions, lastReadAt],
  );
  const initials = name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");

  useEffect(() => {
    if (typeof window !== "undefined") window.localStorage.setItem(storageKey, String(lastReadAt));
  }, [lastReadAt, storageKey]);

  async function handleLogout() {
    try {
      if (refreshToken) await logout({ refreshToken }).unwrap();
    } catch {
      // Clear the local session even if the server-side logout request fails.
    } finally {
      dispatch(clearCredentials());
      dispatch(api.util.resetApiState());
      navigate("/login", { replace: true });
    }
  }

  function markAllAsRead() {
    setLastReadAt(Date.now());
  }

  function openActivity() {
    setNotificationsOpen(false);
    navigate("/transactions");
  }

  return <>
    <header className="sticky top-0 z-30 flex min-h-[82px] items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
      <div className="flex items-center gap-3">
        <button onClick={() => setMenuOpen((value) => !value)} className="rounded-lg p-2 text-slate-500 md:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div><p className="text-[10px] font-bold tracking-[.18em] text-slate-400">PAYFLOWX / PERSONAL</p><h1 className="mt-1 text-lg font-bold tracking-tight text-slate-900">{titles[location.pathname] || "PayFlowX"}</h1></div>
      </div>
      <div className="flex items-center gap-3 sm:gap-5">
        <div className="relative">
          <button
            type="button"
            aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
            aria-expanded={notificationsOpen}
            aria-haspopup="dialog"
            onClick={() => setNotificationsOpen((value) => !value)}
            className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 transition hover:bg-slate-50 hover:text-blue-700"
          >
            <Bell size={17} />
            {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-bold text-white ring-2 ring-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
          </button>
          {notificationsOpen && <div role="dialog" aria-label="Notifications" className="absolute right-0 top-[calc(100%+14px)] z-50 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl shadow-slate-900/15">
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
              <div><h2 className="text-sm font-bold">Notifications</h2><p className="mt-0.5 text-[11px] text-slate-500">Your latest wallet activity</p></div>
              <button type="button" onClick={markAllAsRead} disabled={unreadCount === 0} className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-blue-700 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-40"><CheckCheck size={14} /> Mark all as read</button>
            </div>
            {activityQuery.isLoading || walletQuery.isLoading ? <div className="px-4 py-9 text-center text-xs text-slate-500">Loading your activity…</div>
              : activityQuery.isError || walletQuery.isError ? <div className="px-4 py-7 text-center"><p className="text-xs text-rose-600">Could not load notifications.</p><button type="button" onClick={() => { walletQuery.refetch(); activityQuery.refetch(); }} className="mt-2 text-xs font-semibold text-blue-700">Try again</button></div>
              : transactions.length === 0 ? <div className="px-4 py-9 text-center"><div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-400"><Bell size={18} /></div><p className="mt-3 text-xs font-semibold text-slate-700">You're all caught up</p><p className="mt-1 text-[11px] text-slate-400">New wallet activity will appear here.</p></div>
              : <div className="max-h-[360px] overflow-y-auto">{transactions.map((transaction, index) => {
                const isCredit = transaction.type === "CREDIT";
                const isUnread = new Date(transaction.createdAt).getTime() > lastReadAt;
                return <button key={transaction.id ?? transaction.transactionId ?? `${transaction.createdAt}-${index}`} type="button" onClick={openActivity} className={`flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3.5 text-left transition hover:bg-slate-50 ${isUnread ? "bg-blue-50/50" : "bg-white"}`}>
                  <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isCredit ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"}`}>{isCredit ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</span>
                  <span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-xs font-semibold text-slate-800">{transaction.description || (isCredit ? "Money received" : "Payment sent")}</span><span className={`shrink-0 text-xs font-bold ${isCredit ? "text-emerald-600" : "text-slate-800"}`}>{isCredit ? "+" : "−"}{formatINR(transaction.amount)}</span></span><span className="mt-1 flex items-center gap-1 text-[10px] text-slate-400"><Clock3 size={11} />{new Date(transaction.createdAt).toLocaleString("en-IN")} · {transaction.status}</span></span>
                  {isUnread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-label="Unread" />}
                </button>;
              })}</div>}
            <button type="button" onClick={openActivity} className="w-full bg-slate-50 px-4 py-3 text-center text-xs font-bold text-blue-700 transition hover:bg-blue-50">View all activity</button>
          </div>}
        </div>
        <div className="flex items-center gap-2"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e9efff] text-xs font-bold text-[#2457e6]">{initials || "U"}</div><div className="hidden max-w-[130px] sm:block"><p className="truncate text-xs font-semibold text-slate-800">{name}</p><p className="text-[10px] text-slate-400">Personal account</p></div></div>
        <button onClick={handleLogout} disabled={isLoading} title="Sign out" className="rounded-xl p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"><LogOut size={17} /></button>
      </div>
    </header>
    {menuOpen && <nav className="fixed inset-x-0 top-[82px] z-40 border-b border-slate-200 bg-white p-3 shadow-lg md:hidden">{[["/", "Overview"], ["/wallet", "My wallet"], ["/send", "Send money"], ["/transactions", "Activity"], ["/settings", "Account settings"]].map(([to, label]) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setMenuOpen(false)} className={({ isActive }) => `block rounded-xl px-4 py-3 text-sm font-semibold ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-600 hover:bg-slate-50"}`}>{label}</NavLink>)}</nav>}
  </>;
}
