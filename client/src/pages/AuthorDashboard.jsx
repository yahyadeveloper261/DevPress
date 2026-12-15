
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FileText,
  Eye,
  Heart,
  MessageCircle,
  PenSquare,
  BookOpen,
  RefreshCw,
} from "lucide-react";

import { getAuthorDashboardStats } from "../services/dashboardApi";

export default function AuthorDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalPosts: 0,
    totalPublished: 0,
    totalDrafts: 0,
    totalViews: 0,
    totalLikes: 0,
    totalComments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAuthorDashboardStats();
      setStats(data.stats);
    } catch (err) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Posts",
      value: stats.totalPosts,
      icon: FileText,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Published",
      value: stats.totalPublished,
      icon: BookOpen,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Drafts",
      value: stats.totalDrafts,
      icon: PenSquare,
      color: "bg-orange-100 text-orange-600",
    },
    {
      title: "Total Views",
      value: stats.totalViews,
      icon: Eye,
      color: "bg-purple-100 text-purple-600",
    },
    {
      title: "Total Likes",
      value: stats.totalLikes,
      icon: Heart,
      color: "bg-pink-100 text-pink-600",
    },
    {
      title: "Comments",
      value: stats.totalComments,
      icon: MessageCircle,
      color: "bg-cyan-100 text-cyan-600",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 p-8">
        <p className="text-slate-500">Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-7xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Author Dashboard
            </h1>
            <p className="mt-2 text-slate-500">
              Manage your articles and track your performance.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={loadDashboard}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 font-medium text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw size={18} />
              Refresh
            </button>

            <Link
              to="/create-article"
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-3 font-medium text-white hover:bg-violet-700"
            >
              <PenSquare size={18} />
              Write Article
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-600">
            <p>{error}</p>
            <button
              onClick={loadDashboard}
              className="mt-2 font-semibold underline"
            >
              Try Again
            </button>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      {card.title}
                    </p>
                    <h2 className="mt-3 text-3xl font-bold text-slate-900">
                      {card.value.toLocaleString()}
                    </h2>
                  </div>

                  <div className={`rounded-xl p-4 ${card.color}`}>
                    <Icon size={25} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <Link
            to="/author/posts"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="text-violet-600" size={25} />
              <h3 className="text-xl font-bold text-slate-900">
                My Published Articles
              </h3>
            </div>
            <p className="mt-3 text-slate-500">
              View and manage all your published articles.
            </p>
          </Link>

          <Link
            to="/author/drafts"
            className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:shadow-md"
          >
            <div className="flex items-center gap-3">
              <FileText className="text-orange-500" size={25} />
              <h3 className="text-xl font-bold text-slate-900">
                My Drafts
              </h3>
            </div>
            <p className="mt-3 text-slate-500">
              Continue writing your saved articles.
            </p>
          </Link>
        </div>

      </div>
    </div>
  );
}
