
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Users,
  UserRound,
  PenTool,
  FileText,
  BookOpen,
  FileEdit,
  MessageSquare,
  RefreshCw,
} from "lucide-react";

import { getAdminStats } from "../services/adminApi";

const statCards = [
  {
    title: "Total Users",
    key: "totalUsers",
    icon: Users,
    color: "bg-violet-100 text-violet-600",
    path: "/admin/users",
  },
  {
    title: "Readers",
    key: "totalReaders",
    icon: UserRound,
    color: "bg-blue-100 text-blue-600",
    path: "/admin/users",
  },
  {
    title: "Authors",
    key: "totalAuthors",
    icon: PenTool,
    color: "bg-pink-100 text-pink-600",
    path: "/admin/users",
  },
  {
    title: "Total Posts",
    key: "totalPosts",
    icon: FileText,
    color: "bg-orange-100 text-orange-600",
    path: "/admin/posts",
  },
  {
    title: "Published Posts",
    key: "publishedPosts",
    icon: BookOpen,
    color: "bg-green-100 text-green-600",
    path: "/admin/posts",
  },
  {
    title: "Draft Posts",
    key: "draftPosts",
    icon: FileEdit,
    color: "bg-yellow-100 text-yellow-600",
    path: "/admin/posts",
  },
  {
    title: "Total Comments",
    key: "totalComments",
    icon: MessageSquare,
    color: "bg-cyan-100 text-cyan-600",
    path: "/admin/comments",
  },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAdminStats();
      setStats(data.stats || {});
    } catch (err) {
      console.error("Admin Dashboard:", err);
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="min-w-0 flex-1 bg-slate-50 p-5 sm:p-8">

      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>
          <p className="mb-1 text-sm font-semibold text-violet-600">
            Overview
          </p>

          <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Admin Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage and monitor your DevPress platform.
          </p>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />

          Refresh
        </button>

      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">

          {error}

          <button
            onClick={fetchStats}
            className="ml-2 font-bold underline"
          >
            Retry
          </button>

        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <button
              key={card.key}
              type="button"
              onClick={() => navigate(card.path)}
              className="w-full cursor-pointer rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
            >

              <div className="flex items-center justify-between">

                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <h2 className="mt-3 text-3xl font-extrabold text-slate-900">

                    {loading ? (
                      <span className="inline-block h-9 w-16 animate-pulse rounded bg-slate-100" />
                    ) : (
                      (stats[card.key] ?? 0).toLocaleString()
                    )}

                  </h2>
                </div>

                <div className={`rounded-2xl p-4 ${card.color}`}>
                  <Icon size={25} />
                </div>

              </div>

            </button>
          );
        })}

      </div>

      {/* Welcome Section */}
      <div className="mt-8 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-7 text-white shadow-lg">

        <h2 className="text-xl font-bold">
          Welcome to DevPress Admin Panel
        </h2>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">
          Manage readers, authors, articles and comments from one place.
          Keep your community safe and your content organized.
        </p>

      </div>

    </div>
  );
}
