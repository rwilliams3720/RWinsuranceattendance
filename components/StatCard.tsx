"use client";

interface Props {
  label: string;
  value: number | string;
  icon: string;
  color: "blue" | "yellow" | "green" | "purple";
}

const colorMap = {
  blue: "bg-blue-50 text-blue-600",
  yellow: "bg-yellow-50 text-yellow-600",
  green: "bg-green-50 text-green-600",
  purple: "bg-purple-50 text-purple-600",
};

const valueColor = {
  blue: "text-blue-700",
  yellow: "text-yellow-700",
  green: "text-green-700",
  purple: "text-purple-700",
};

export default function StatCard({ label, value, icon, color }: Props) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl ${colorMap[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
        <p className={`text-2xl font-bold mt-0.5 ${valueColor[color]}`}>{value}</p>
      </div>
    </div>
  );
}
