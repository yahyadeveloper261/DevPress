
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bookmark, BookmarkX, Clock3 } from "lucide-react";

import { getBookmarks, toggleBookmark } from "../services/bookmarkApi";

export default function Bookmarks() {
  const navigate = useNavigate();

  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  // Fetch Bookmarks
  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getBookmarks();

      setBookmarks(data.bookmarks || []);
    } catch (err) {
      setError(err.message || "Failed to load bookmarks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    fetchBookmarks();
  }, []);

  // Remove Bookmark
  const handleRemoveBookmark = async (postId) => {
    try {
      setRemovingId(postId);

      await toggleBookmark(postId);

      setBookmarks((prev) =>
        prev.filter((bookmark) => bookmark.post?._id !== postId)
      );
    } catch (err) {
      setError(err.message || "Failed to remove bookmark");
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-3">
          <div className="rounded-xl bg-violet-100 p-3 text-violet-600">
            <Bookmark size={25} />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-slate-900">
              Bookmarks
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Your saved articles in one place.
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-500">
          {bookmarks.length} saved articles
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
          <button
            onClick={fetchBookmarks}
            className="ml-3 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
          <p className="mt-4 text-slate-500">
            Loading your bookmarks...
          </p>
        </div>
      ) : bookmarks.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-20 text-center">
          <Bookmark size={45} className="mx-auto text-slate-300" />

          <h2 className="mt-5 text-xl font-bold text-slate-800">
            No bookmarks yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Save interesting articles and they will appear here.
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            Explore Articles
          </Link>
        </div>
      ) : (
        /* Bookmarks Grid */
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {bookmarks.map((bookmark) => {
            const post = bookmark.post;

            if (!post) return null;

            return (
              <article
                key={bookmark._id}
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
                      <div className="flex h-full items-center justify-center text-slate-400">
                        <Bookmark size={40} />
                      </div>
                    )}
                  </div>
                </Link>

                <div className="p-5">
                  {/* Tags */}
                  <div className="mb-3 flex flex-wrap gap-2">
                    {(post.tags || []).slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Title */}
                  <Link to={`/posts/${post.slug}`}>
                    <h2 className="line-clamp-2 text-xl font-bold text-slate-900 transition hover:text-violet-600">
                      {post.title}
                    </h2>
                  </Link>

                  {/* Description */}
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                    {post.description}
                  </p>

                  {/* Author + Reading Time */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {post.author?.name || "Unknown Author"}
                      </p>

                      <div className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <Clock3 size={13} />
                        {post.readingTime || 1} min read
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveBookmark(post._id)}
                      disabled={removingId === post._id}
                      title="Remove bookmark"
                      className="rounded-lg bg-red-50 p-2.5 text-red-500 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <BookmarkX size={19} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
