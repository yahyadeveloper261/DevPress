
import { useEffect, useState } from "react";

import {
  Users,
  ArrowUpRight,
} from "lucide-react";

import { getTopWriters } from "../../services/postApi";

const avatarColors = [
  "bg-violet-600",
  "bg-pink-500",
  "bg-blue-600",
];

export default function TopWriters() {
  const [writers, setWriters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTopWriters = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getTopWriters();

        setWriters(data.writers || []);
      } catch (err) {
        console.error("Top Writers Error:", err);
        setError("Failed to load top writers.");
      } finally {
        setLoading(false);
      }
    };

    fetchTopWriters();
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">

      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-violet-100 p-2 text-violet-600">
          <Users size={22} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Top Writers
          </h2>

          <p className="text-sm text-slate-500">
            Meet our talented creators
          </p>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="space-y-5">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="flex animate-pulse items-center gap-3"
            >
              <div className="h-12 w-12 rounded-full bg-slate-100" />

              <div className="flex-1 space-y-2">
                <div className="h-4 w-32 rounded bg-slate-100" />
                <div className="h-3 w-24 rounded bg-slate-100" />
                <div className="h-3 w-40 rounded bg-slate-100" />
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
      {!loading && !error && writers.length === 0 && (
        <p className="py-6 text-center text-sm text-slate-500">
          No writers available yet.
        </p>
      )}

      {/* Writers */}
      {!loading && !error && writers.length > 0 && (
        <div className="space-y-5">
          {writers.map((writer, index) => (
            <div
              key={writer._id}
              className="flex items-center justify-between gap-3 border-b border-slate-100 pb-5 last:border-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">

                {/* Avatar */}
                {writer.avatar ? (
                  <img
                    src={writer.avatar}
                    alt={writer.name}
                    className="h-12 w-12 shrink-0 rounded-full object-cover"
                  />
                ) : (
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                      avatarColors[index % avatarColors.length]
                    } text-lg font-bold text-white`}
                  >
                    {writer.name?.charAt(0).toUpperCase() || "W"}
                  </div>
                )}

                {/* Writer Details */}
                <div className="min-w-0">
                  <h3 className="truncate font-semibold text-slate-900">
                    {writer.name}
                  </h3>

                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {writer.bio || "DevPress Writer"}
                  </p>

                  <p className="mt-1 text-xs font-medium text-violet-600">
                    {writer.articles}{" "}
                    {writer.articles === 1 ? "article" : "articles"}
                  </p>
                </div>
              </div>

              <ArrowUpRight
                size={18}
                className="shrink-0 text-slate-400"
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
