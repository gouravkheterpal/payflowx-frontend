import { Navigate, Route, Routes } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import WalletPage from "@/pages/Wallet";
import Transactions from "@/pages/Transactions";
import SendMoney from "@/pages/SendMoney";
import Settings from "@/pages/Settings";
function ProtectedRoute({children}:{children:React.ReactNode}){const token=useAppSelector(s=>s.auth.accessToken);return token?<>{children}</>:<Navigate to="/login" replace/>;}
export default function App(){const token=useAppSelector(s=>s.auth.accessToken);return <Routes><Route path="/login" element={token?<Navigate to="/" replace/>:<Login/>}/><Route path="/register" element={token?<Navigate to="/" replace/>:<Register/>}/><Route path="/" element={<ProtectedRoute><Dashboard/></ProtectedRoute>}/><Route path="/wallet" element={<ProtectedRoute><WalletPage/></ProtectedRoute>}/><Route path="/transactions" element={<ProtectedRoute><Transactions/></ProtectedRoute>}/><Route path="/send" element={<ProtectedRoute><SendMoney/></ProtectedRoute>}/><Route path="/settings" element={<ProtectedRoute><Settings/></ProtectedRoute>}/><Route path="*" element={<Navigate to={token?"/":"/login"} replace/>}/></Routes>}
