
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  Clock3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
} from "lucide-react";

import { getFollowingFeed } from "../services/followingApi";

// Normalize tags from API
const normalizeTags = (input) => {
  if (!input) return [];

  if (Array.isArray(input)) {
    return [
      ...new Set(
        input
          .flatMap((item) => normalizeTags(item))
          .filter(Boolean)
      ),
    ];
  }

  if (typeof input !== "string") return [];

  const value = input.trim();

  if (!value) return [];

  // Try parsing valid JSON arrays
  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return normalizeTags(parsed);
    }
  } catch {}

  // Handle malformed strings like ["React""Node.js""MongoDB"]
  const matches = value.match(/"([^"]+)"/g);

  if (matches) {
    return [
      ...new Set(
        matches
          .map((tag) => tag.replace(/"/g, "").trim())
          .filter(Boolean)
      ),
    ];
  }

  // Handle normal comma-separated or space-separated strings
  return [
    ...new Set(
      value
        .replace(/[\[\]"'#]/g, "")
        .split(/[,\n]+/)
        .map((tag) => tag.trim())
        .filter(Boolean)
    ),
  ];
};

export default function Following() {
  const navigate = useNavigate();

  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalPosts, setTotalPosts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    let ignore = false;

    const fetchFollowingPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getFollowingFeed(page, 9);

        if (ignore) return;

        setPosts(data.posts || []);
        setTotalPages(data.totalPages || 0);
        setTotalPosts(data.totalPosts || 0);
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load following feed");
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    };

    fetchFollowingPosts();

    return () => {
      ignore = true;
    };
  }, [page, navigate]);

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <section className="mb-8 rounded-3xl bg-gradient-to-r from-indigo-700 via-violet-700 to-purple-700 px-6 py-10 text-white sm:px-10">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/15 p-3">
            <Users size={26} />
          </div>

          <div>
            <p className="text-sm font-medium text-violet-200">
              YOUR COMMUNITY
            </p>
            <h1 className="text-3xl font-bold">Following</h1>
          </div>
        </div>

        <p className="mt-4 max-w-xl text-sm leading-7 text-violet-100">
          Read the latest articles from authors you follow.
          Stay connected with your favorite writers.
        </p>
      </section>

      {/* Articles Heading */}
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-violet-600">
            Your personalized feed
          </p>

          <h2 className="text-2xl font-bold text-slate-900">
            Latest from Authors
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {totalPosts} published articles
          </p>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <div
              key={item}
              className="animate-pulse overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <div className="h-48 bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-1/3 rounded bg-slate-200" />
                <div className="h-5 w-full rounded bg-slate-200" />
                <div className="h-4 w-2/3 rounded bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-red-600">{error}</p>

          <button
            onClick={() => setPage(1)}
            className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
          <Users size={45} className="mx-auto text-slate-300" />

          <h2 className="mt-5 text-xl font-bold text-slate-800">
            Your feed is empty
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            Follow your favorite authors to see their latest articles here.
          </p>

          <Link
            to="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            <Compass size={18} />
            Explore Authors
          </Link>
        </div>
      ) : (
        <>
          {/* Posts Grid */}
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => {
              const tags = normalizeTags(post.tags);

              return (
                <article
                  key={post._id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Cover Image */}
                  <Link to={`/posts/${post.slug}`}>
                    <div className="h-48 overflow-hidden bg-slate-100">
                      {post.coverImage ? (
                        <img
                          src={post.coverImage}
                          alt={post.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <BookOpen
                            size={42}
                            className="text-slate-300"
                          />
                        </div>
                      )}
                    </div>
                  </Link>

                  <div className="p-5">
                    {/* Tags */}
                    {tags.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-2">
                        {tags.slice(0, 3).map((tag, index) => (
                          <Link
                            key={`${tag}-${index}`}
                            to="/explore"
                            className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600 hover:bg-violet-100"
                          >
                            {tag}
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* Title */}
                    <Link to={`/posts/${post.slug}`}>
                      <h3 className="line-clamp-2 text-xl font-bold leading-7 text-slate-900 transition hover:text-violet-600">
                        {post.title}
                      </h3>
                    </Link>

                    {/* Description */}
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                      {post.description}
                    </p>

                    {/* Author */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-700">
                          {post.author?.name || "Unknown Author"}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          Followed Author
                        </p>
                      </div>

                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock3 size={14} />
                        {post.readingTime || 1} min read
                      </div>
                    </div>

                    {/* Read Article */}
                    <Link
                      to={`/posts/${post.slug}`}
                      className="mt-5 flex items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-600"
                    >
                      Read Article
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => {
                  setPage((prev) => Math.max(1, prev - 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={page === 1}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={18} />
                Previous
              </button>

              <span className="text-sm font-medium text-slate-500">
                Page {page} of {totalPages}
              </span>

              <button
                onClick={() => {
                  setPage((prev) => Math.min(totalPages, prev + 1));
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                disabled={page === totalPages}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
