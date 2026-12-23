import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet } from "lucide-react";
import { useAppDispatch } from "@/app/hooks";
import { setCredentials } from "@/features/auth/authSlice";
import { api, useRegisterMutation } from "@/services/api";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [register, { isLoading, error }] = useRegisterMutation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const tokens = await register({ fullName, email, password }).unwrap();
      // Prevent cached wallet/transaction data from a previous session leaking
      // into this newly registered account.
      dispatch(api.util.resetApiState());
      dispatch(setCredentials({ ...tokens, email, fullName }));
      navigate("/", { replace: true });
    } catch {
      // RTK Query exposes the server error below.
    }
  }

  const errorMessage =
    error && "data" in error && typeof error.data === "object" && error.data !== null && "message" in error.data
      ? String(error.data.message)
      : "Unable to create account. Check the details and try again.";

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-8 flex items-center gap-3">
          <div className="rounded-xl bg-blue-600 p-3 text-white"><Wallet size={27} /></div>
          <div><h1 className="text-2xl font-bold text-slate-900">PayFlowX</h1><p className="text-sm text-slate-500">Digital Wallet</p></div>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Create account</h2>
        <p className="mt-2 text-slate-500">Register to start using your wallet.</p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <label className="block text-sm font-medium text-slate-700">Full name
            <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="Your full name" />
          </label>
          <label className="block text-sm font-medium text-slate-700">Email
            <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="you@example.com" />
          </label>
          <label className="block text-sm font-medium text-slate-700">Password
            <input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" placeholder="At least 8 characters" />
          </label>
          {error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{errorMessage}</p> : null}
          <button disabled={isLoading} className="w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">{isLoading ? "Creating account..." : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link className="font-semibold text-blue-600 hover:underline" to="/login">Sign in</Link></p>
      </section>
    </main>
  );
}
