
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Flame,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";

import { getTrendingArticles } from "../../services/postApi";

export default function TrendingArticles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTrendingArticles = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getTrendingArticles();

        setArticles((data.posts || []).slice(0, 4));
      } catch (err) {
        console.error("Trending Articles Error:", err);
        setError("Failed to load trending articles.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrendingArticles();
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">

      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-orange-100 p-2 text-orange-600">
          <Flame size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Trending Articles
          </h2>

          <p className="text-sm text-slate-500">
            Popular stories this week
          </p>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-5">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="flex animate-pulse gap-4">
              <div className="h-8 w-8 rounded bg-slate-100" />

              <div className="flex-1 space-y-3">
                <div className="h-3 w-20 rounded bg-slate-100" />
                <div className="h-4 w-full rounded bg-slate-100" />
                <div className="h-3 w-28 rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <p className="py-6 text-center text-sm text-red-500">
          {error}
        </p>
      )}

      {/* Empty State */}
      {!loading && !error && articles.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">
          No trending articles available yet.
        </p>
      )}

      {/* Trending Articles */}
      {!loading && !error && articles.length > 0 && (
        <div className="space-y-5">
          {articles.map((article, index) => (
            <Link
              to={`/posts/${article.slug}`}
              key={article._id}
              className="group flex gap-4 border-b border-slate-100 pb-5 last:border-0 last:pb-0"
            >
              {/* Ranking */}
              <span className="text-2xl font-extrabold text-slate-200">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="min-w-0 flex-1">

                {/* Category */}
                <span className="text-xs font-semibold text-violet-600">
                  {article.tags?.[0] || "Article"}
                </span>

                {/* Title */}
                <h3 className="mt-1 font-semibold leading-6 text-slate-900 transition group-hover:text-violet-600">
                  {article.title}
                </h3>

                {/* Author & Likes */}
                <div className="mt-2 flex items-center justify-between gap-2 text-xs text-slate-500">

                  <span className="truncate">
                    {article.author?.name || "Unknown Author"}
                  </span>

                  <span className="flex shrink-0 items-center gap-1">
                    <TrendingUp size={13} />
                    {article.recentLikes || 0} likes
                  </span>

                </div>
              </div>

              {/* Arrow */}
              <ArrowUpRight
                size={18}
                className="shrink-0 text-slate-400 transition group-hover:text-violet-600"
              />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
