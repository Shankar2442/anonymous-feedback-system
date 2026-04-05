import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { api } from "../../lib/api";
import type { AdminDashboardResponse, Subject } from "../../types";

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ef4444"];

export const AdminOverview = () => {
  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(
    null,
  );
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const [dashboardData, subjectData] = await Promise.all([
          api.dashboards.admin(),
          api.subjects.list(),
        ]);
        setDashboard(dashboardData);
        setSubjects(subjectData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load admin overview.",
        );
      }
    };

    void loadData();
  }, []);

  if (!dashboard) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 p-8 text-sm text-gray-500">
        {error || "Loading overview..."}
      </div>
    );
  }

  const cards = [
    {
      label: "Total Students",
      value: dashboard.counts.students,
      icon: "🎓",
      color: "bg-green-50 border-green-200",
      textColor: "text-green-700",
      numColor: "text-green-600",
    },
    {
      label: "Total Faculty",
      value: dashboard.counts.faculty,
      icon: "👨‍🏫",
      color: "bg-blue-50 border-blue-200",
      textColor: "text-blue-700",
      numColor: "text-blue-600",
    },
    {
      label: "Total Admins",
      value: dashboard.counts.admins,
      icon: "🛡️",
      color: "bg-amber-50 border-amber-200",
      textColor: "text-amber-700",
      numColor: "text-amber-600",
    },
    {
      label: "Active Terms",
      value: dashboard.counts.activeTerms,
      icon: "📅",
      color: "bg-yellow-50 border-yellow-200",
      textColor: "text-yellow-700",
      numColor: "text-yellow-600",
    },
    {
      label: "Total Subjects",
      value: dashboard.counts.subjects,
      icon: "📚",
      color: "bg-indigo-50 border-indigo-200",
      textColor: "text-indigo-700",
      numColor: "text-indigo-600",
    },
    {
      label: "Total Feedbacks",
      value: dashboard.counts.feedbacks,
      icon: "💬",
      color: "bg-rose-50 border-rose-200",
      textColor: "text-rose-700",
      numColor: "text-rose-600",
    },
  ];

  const pieData = [
    { name: "Students", value: dashboard.roleDistribution.students },
    { name: "Faculty", value: dashboard.roleDistribution.faculty },
    { name: "Admins", value: dashboard.roleDistribution.admins },
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {cards.map((c) => (
          <div
            key={c.label}
            className={`bg-white border-2 ${c.color} rounded-xl p-4 flex flex-col items-center text-center`}
          >
            <span className="text-3xl mb-2">{c.icon}</span>
            <span className={`text-2xl font-bold ${c.numColor}`}>
              {c.value}
            </span>
            <span className={`text-xs font-medium ${c.textColor} mt-1`}>
              {c.label}
            </span>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            Average Rating per Subject
          </h3>
          {dashboard.subjectStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={dashboard.subjectStats.map((item) => ({
                  name: item.code,
                  avgRating: item.averageRating,
                  count: item.count,
                }))}
                margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 5]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="avgRating"
                  fill="#6366f1"
                  radius={[4, 4, 0, 0] as [number, number, number, number]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400">
              No feedback data yet
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-base font-semibold text-gray-800 mb-4">
            User Role Distribution
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                outerRadius={70}
                dataKey="value"
                label={({ name, percent }) =>
                  `${name}: ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {pieData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Feedbacks */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-base font-semibold text-gray-800 mb-4">
          Recent Feedback Submissions
        </h3>
        {dashboard.recentFeedbacks.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-6">
            No feedbacks yet
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead>
                <tr className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="pb-3 text-left">Student</th>
                  <th className="pb-3 text-left">Subject</th>
                  <th className="pb-3 text-left">Rating</th>
                  <th className="pb-3 text-left">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {dashboard.recentFeedbacks.map((f) => {
                  const subj = subjects.find((s) => s.id === f.subjectId);
                  return (
                    <tr key={f.id} className="text-sm">
                      <td className="py-2.5 pr-4">
                        <div className="font-medium text-gray-800">
                          {f.studentName}
                        </div>
                        <div className="text-xs text-gray-400">
                          {f.studentEmail}
                        </div>
                      </td>
                      <td className="py-2.5 pr-4 text-gray-600">
                        {subj ? `${subj.code} – ${subj.name}` : "—"}
                      </td>
                      <td className="py-2.5 pr-4">
                        <div className="flex items-center gap-1">
                          <span className="text-yellow-400">
                            {"★".repeat(f.rating)}
                            {"☆".repeat(5 - f.rating)}
                          </span>
                          <span className="text-gray-500 text-xs">
                            ({f.rating}/5)
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 text-gray-500 text-xs">
                        {new Date(f.submittedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
