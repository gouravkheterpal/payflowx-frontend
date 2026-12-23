
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  amount: string;
  subtitle: string;
  icon: LucideIcon;
}

export default function StatCard({
  title,
  amount,
  subtitle,
  icon: Icon,
}: StatCardProps) {
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between">
        <p className="text-gray-500 font-medium">
          {title}
        </p>

        <div className="bg-blue-50 p-3 rounded-xl">
          <Icon size={27} className="text-blue-600" />
        </div>
      </div>

      <h2 className="text-3xl font-bold text-gray-900 mt-7">
        {amount}
      </h2>

      <p className="text-gray-500 mt-3">
        {subtitle}
      </p>
    </div>
  );
}
