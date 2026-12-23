import type { ReactNode } from "react";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { useAppSelector } from "@/app/hooks";
export default function AppShell({children}: {children: ReactNode}) {
 const name = useAppSelector(s => s.auth.fullName || s.auth.email || "Account Holder");
 return <div className="min-h-screen bg-[#f5f7fb] text-slate-900"><Sidebar/><main className="min-h-screen min-w-0 md:ml-[260px]"><Header name={name}/><div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-10 lg:py-9">{children}</div></main></div>;
}
