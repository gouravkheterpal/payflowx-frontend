import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import type { Transaction } from "@/services/api";
import { formatINR } from "@/lib/format";

interface Props {
  transactions: Transaction[];
  isLoading: boolean;
  error: boolean;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export default function RecentTransactions({ transactions, isLoading, error }: Props) {
  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-900">Recent Transactions</h2>
        <span className="text-sm text-slate-500">Latest 5</span>
      </div>
      {isLoading ? <p className="py-8 text-center text-slate-500">Loading transactions...</p> :
        error ? <p role="alert" className="py-8 text-center text-red-600">Could not load transactions.</p> :
        transactions.length === 0 ? <p className="py-8 text-center text-slate-500">No transactions yet. Your activity will appear here.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead><tr className="border-b text-sm text-slate-500">
                <th className="py-4 font-medium">Transaction</th><th className="py-4 font-medium">Date</th><th className="py-4 font-medium">Type</th><th className="py-4 font-medium">Amount</th><th className="py-4 font-medium">Status</th>
              </tr></thead>
              <tbody>
                {transactions.map((transaction) => {
                  const isCredit = transaction.type === "CREDIT";
                  return (
                    <tr key={transaction.id} className="border-b last:border-0">
                      <td className="py-4 font-medium text-slate-800">{transaction.description || transaction.reference || "Wallet transaction"}</td>
                      <td className="py-4 text-slate-500">{formatDate(transaction.createdAt)}</td>
                      <td className="py-4"><span className="inline-flex items-center gap-2 text-slate-600">{isCredit ? <ArrowDownLeft size={16} className="text-emerald-600" /> : <ArrowUpRight size={16} className="text-rose-600" />}{isCredit ? "Credit" : "Debit"}</span></td>
                      <td className={`py-4 font-semibold ${isCredit ? "text-emerald-600" : "text-rose-600"}`}>{isCredit ? "+" : "-"}{formatINR(transaction.amount)}</td>
                      <td className="py-4"><span className={`rounded-full px-3 py-1 text-xs font-medium ${transaction.status === "SUCCESS" || transaction.status === "COMPLETED" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>{transaction.status}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
    </section>
  );
}
