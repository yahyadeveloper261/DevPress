
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Compass,
  Hash,
  Clock3,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  X,
} from "lucide-react";

import { getExplorePosts } from "../services/postApi";

// Normalize tags from API
const normalizeTags = (input) => {
  let values = input;

  if (typeof values === "string") {
    try {
      const parsed = JSON.parse(values);

      if (Array.isArray(parsed)) {
        values = parsed;
      }
    } catch {
      // Normal string
    }
  }

  if (!Array.isArray(values)) {
    values = String(values || "").split(/[,\s]+/);
  }

  return [
    ...new Set(
      values
        .flatMap((item) => {
          let value = String(item).trim();

          try {
            const parsed = JSON.parse(value);

            if (Array.isArray(parsed)) {
              return parsed;
            }
          } catch {
            // Normal tag
          }

          return value
            .replace(/[\[\]"']/g, "")
            .split(/[,\s]+/);
        })
        .map((tag) =>
          String(tag).trim().replace(/^#+/, "")
        )
        .filter(Boolean)
    ),
  ];
};

export default function Explore() {
  const [posts, setPosts] = useState([]);
  const [allTags, setAllTags] = useState([]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalPosts, setTotalPosts] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Explore Posts
  useEffect(() => {
    let ignore = false;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getExplorePosts(
          debouncedSearch,
          selectedTag,
          page,
          9
        );

        if (ignore) return;

        setPosts(data.posts || []);
        setAllTags(normalizeTags(data.allTags || []));
        setTotalPosts(data.totalPosts || 0);
        setTotalPages(data.totalPages || 0);
      } catch (err) {
        if (!ignore) {
          setError(err.message || "Failed to load articles");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchPosts();

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, selectedTag, page, retryCount]);

  // Search
  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  // Select Topic
  const handleTagSelect = (tag) => {
    setSelectedTag((prev) => (prev === tag ? "" : tag));
    setPage(1);
  };

  // Clear Filters
  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setSelectedTag("");
    setPage(1);
  };

  // Pagination
  const changePage = (newPage) => {
    setPage(newPage);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="mx-auto max-w-7xl">

      {/* Hero Section */}
      <section className="mb-8 rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-700 px-6 py-12 text-white sm:px-10">
        <div className="max-w-2xl">

          <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-violet-200">
            <Compass size={18} />
            DISCOVER SOMETHING NEW
          </div>

          <h1 className="text-3xl font-bold sm:text-4xl">
            Explore Articles
          </h1>

          <p className="mt-3 text-sm leading-7 text-violet-100 sm:text-base">
            Discover fresh ideas, learn new technologies and explore
            articles from the developer community.
          </p>

          {/* Search */}
          <div className="mt-7 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lg">
            <Search
              className="shrink-0 text-slate-400"
              size={21}
            />

            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search articles, technologies..."
              className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400"
            />

            {search && (
              <button
                onClick={() => {
                  setSearch("");
                  setDebouncedSearch("");
                  setPage(1);
                }}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={19} />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Popular Topics */}
      <section className="mb-10">

        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-violet-600">
              Browse by category
            </p>

            <h2 className="text-2xl font-bold text-slate-900">
              Popular Topics
            </h2>
          </div>

          {selectedTag && (
            <button
              onClick={() => handleTagSelect(selectedTag)}
              className="text-sm font-semibold text-violet-600 hover:text-violet-800"
            >
              Clear topic
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">

          {allTags.length > 0 ? (
            allTags.map((tag) => (
            <button
  key={tag}
  onClick={() => handleTagSelect(tag)}
  className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
    selectedTag === tag
      ? "border-violet-600 bg-violet-600 text-white"
      : "border-slate-200 bg-white text-slate-600 hover:border-violet-400 hover:text-violet-600"
  }`}
>
  {String(tag).replace(/^#+/, "")}
</button>
            ))
          ) : (
            <p className="text-sm text-slate-400">
              No topics available yet.
            </p>
          )}

        </div>
      </section>

      {/* All Articles */}
      <section>

        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-violet-600">
              Discover more
            </p>

            <h2 className="text-2xl font-bold text-slate-900">
              All Articles
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {totalPosts} published articles available
            </p>
          </div>

          {(search || selectedTag) && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-red-500"
            >
              <X size={16} />
              Clear filters
            </button>
          )}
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
                  <div className="h-3 w-1/3 rounded bg-slate-200" />
                  <div className="h-5 w-full rounded bg-slate-200" />
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>

        ) : error ? (

          /* Error */
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <p className="text-red-600">{error}</p>

            <button
              onClick={() => setRetryCount((prev) => prev + 1)}
              className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>

        ) : posts.length === 0 ? (

          /* Empty State */
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <BookOpen
              size={42}
              className="mx-auto text-slate-300"
            />

            <h3 className="mt-4 text-xl font-bold text-slate-800">
              No articles found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Try another search or select a different topic.
            </p>

            <button
              onClick={clearFilters}
              className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Clear Filters
            </button>
          </div>

        ) : (

          <>
            {/* Article Cards */}
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

              {posts.map((post) => {
                const postTags = normalizeTags(post.tags);

                return (
                  <article
                    key={post._id}
                    className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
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
                      {postTags.length > 0 && (
                        <div className="mb-3 flex flex-wrap gap-2">

                          {postTags.slice(0, 3).map((tag) => (
                            <button
                              key={tag}
                              onClick={() => handleTagSelect(tag)}
                              className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600 transition hover:bg-violet-100"
                            >
                              {tag}
                            </button>
                          ))}

                        </div>
                      )}

                      {/* Title */}
                      <Link to={`/posts/${post.slug}`}>
                        <h3 className="line-clamp-2 min-h-14 text-xl font-bold leading-7 text-slate-900 transition hover:text-violet-600">
                          {post.title}
                        </h3>
                      </Link>

                      {/* Description */}
                      <p className="mt-3 line-clamp-3 min-h-[66px] text-sm leading-6 text-slate-500">
                        {post.description || "No description available."}
                      </p>

                      {/* Author & Reading Time */}
                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">

                        <div>
                          <p className="text-sm font-semibold text-slate-700">
                            {post.author?.name || "Unknown Author"}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Author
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
                  onClick={() => changePage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-violet-400 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                  Previous
                </button>

                <span className="text-sm font-medium text-slate-500">
                  Page {page} of {totalPages}
                </span>

                <button
                  onClick={() => changePage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-violet-400 hover:text-violet-600 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={18} />
                </button>

              </div>
            )}

          </>
        )}
      </section>
    </div>
  );
}
