
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  MessageCircle,
  Clock3,
  BookOpen,
} from "lucide-react";

import {
  getLikeStatus,
  toggleLike,
} from "../../services/likeApi";

import { getComments } from "../../services/commentApi";

// Normalize Tags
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

  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return normalizeTags(parsed);
    }
  } catch {
    // Handle malformed tags
  }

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

  return [
    ...new Set(
      value
        .replace(/[\[\]"'#]/g, "")
        .split(/[,\s]+/)
        .map((tag) => tag.trim())
        .filter(Boolean)
    ),
  ];
};

export default function ArticleCard({ article }) {
  const navigate = useNavigate();

  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(
    article.likesCount || 0
  );
  const [commentsCount, setCommentsCount] = useState(
    article.commentsCount || 0
  );
  const [likeLoading, setLikeLoading] = useState(false);

  const postTags = normalizeTags(article.tags);

  // Fetch Like Status and Comments
  useEffect(() => {
    let isMounted = true;

    const fetchCardData = async () => {
      try {
        const commentsData = await getComments(article._id);

        if (isMounted) {
          setCommentsCount(commentsData.totalComments || 0);
        }
      } catch (error) {
        console.error("Comments Count Error:", error);
      }

      if (localStorage.getItem("token")) {
        try {
          const likeData = await getLikeStatus(article._id);

          if (isMounted) {
            setIsLiked(likeData.isLiked);
            setLikesCount(likeData.totalLikes || 0);
          }
        } catch (error) {
          console.error("Like Status Error:", error);
        }
      }
    };

    fetchCardData();

    return () => {
      isMounted = false;
    };
  }, [article._id]);

  // Toggle Like
  const handleLike = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (likeLoading) return;

    try {
      setLikeLoading(true);

      const data = await toggleLike(article._id);

      setIsLiked(data.isLiked);
      setLikesCount(data.totalLikes || 0);
    } catch (error) {
      console.error("Like Error:", error);
      alert(error.message || "Failed to update like");
    } finally {
      setLikeLoading(false);
    }
  };

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">

      {/* Cover Image */}
      <Link to={`/posts/${article.slug}`}>
        <div className="h-48 overflow-hidden bg-slate-100">
          {article.coverImage ? (
            <img
              src={article.coverImage}
              alt={article.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <BookOpen size={42} className="text-slate-300" />
            </div>
          )}
        </div>
      </Link>

      <div className="p-5">

        {/* Tags */}
        {postTags.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {postTags.slice(0, 3).map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="rounded-full bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Title */}
        <Link to={`/posts/${article.slug}`}>
          <h3 className="line-clamp-2 min-h-14 text-xl font-bold leading-7 text-slate-900 transition group-hover:text-violet-600">
            {article.title}
          </h3>
        </Link>

        {/* Description */}
        <p className="mt-3 line-clamp-3 min-h-[66px] text-sm leading-6 text-slate-500">
          {article.description || "No description available."}
        </p>

        {/* Author & Reading Time */}
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <p className="text-sm font-semibold text-slate-700">
              {article.author?.name || "Unknown Author"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Author
            </p>
          </div>

          <div className="flex items-center gap-1 text-xs text-slate-400">
            <Clock3 size={14} />
            {article.readingTime || 1} min read
          </div>
        </div>

        {/* Like & Comments */}
        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">

          <div className="flex items-center gap-4 text-sm text-slate-500">

            <button
              type="button"
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-1 transition ${
                isLiked
                  ? "text-red-500"
                  : "hover:text-red-500"
              }`}
            >
              <Heart
                size={17}
                fill={isLiked ? "currentColor" : "none"}
              />
              {likesCount}
            </button>

            <Link
              to={`/posts/${article.slug}`}
              className="flex items-center gap-1 transition hover:text-violet-600"
            >
              <MessageCircle size={17} />
              {commentsCount}
            </Link>

          </div>

        </div>

        {/* Read Article */}
        <Link
          to={`/posts/${article.slug}`}
          className="mt-5 flex items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-violet-600"
        >
          Read Article
        </Link>

      </div>
    </article>
  );
}
