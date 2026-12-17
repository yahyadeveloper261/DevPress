import { Helmet } from "react-helmet-async";
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

import { getPostBySlug } from "../services/postApi";

import {
  getBookmarks,
  toggleBookmark,
} from "../services/bookmarkApi";

import {
  getLikeStatus,
  toggleLike,
} from "../services/likeApi";

import {
  getComments,
  createComment,
  deleteComment,
} from "../services/commentApi";

import {
  getFollowStatus,
  toggleFollow,
} from "../services/followApi";

import {
  ArrowLeft,
  Calendar,
  User,
  Clock,
  Heart,
  Bookmark,
  MessageCircle,
  Share2,
  Send,
  Reply,
  Trash2,
  X,
} from "lucide-react";

// =====================================
// NORMALIZE TAGS
// =====================================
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

  // Valid JSON array
  try {
    const parsed = JSON.parse(value);

    if (Array.isArray(parsed)) {
      return normalizeTags(parsed);
    }
  } catch {}

  // Malformed JSON: ["React""Node.js""MongoDB"]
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

  // Normal string / comma-separated tags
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

export default function PostDetails() {
  const { slug } = useParams();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Current User
  const currentUser = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  const currentUserId = currentUser?._id || currentUser?.id;
  const currentRole = localStorage.getItem("role") || currentUser?.role;
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  // Like States
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [likeLoading, setLikeLoading] = useState(false);
  const [likeError, setLikeError] = useState("");

  // Bookmark States
  const [bookmarked, setBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [bookmarkError, setBookmarkError] = useState("");

  // Follow States
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followLoading, setFollowLoading] = useState(false);
  const [followError, setFollowError] = useState("");

  // Comment States
  const [comments, setComments] = useState([]);
  const [totalComments, setTotalComments] = useState(0);
  const [comment, setComment] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState("");

  // Reply States
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");

  // =====================================
  // FETCH POST
  // =====================================
  useEffect(() => {
    let ignore = false;

    const fetchPost = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getPostBySlug(slug);
        const currentPost = data.post || data;

        if (!ignore) {
          setPost(currentPost);
        }
      } catch (error) {
        console.error("Post Error:", error);

        if (!ignore) {
          setError(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchPost();

    return () => {
      ignore = true;
    };
  }, [slug]);

  // =====================================
  // GET LIKE STATUS
  // =====================================
  useEffect(() => {
    const checkLikeStatus = async () => {
      if (!post?._id || !isLoggedIn) return;

      try {
        const data = await getLikeStatus(post._id);

        setLiked(data.isLiked);
        setLikeCount(data.totalLikes);
      } catch (error) {
        console.error("Like Status Error:", error);
        setLikeError(error.message);
      }
    };

    checkLikeStatus();
  }, [post?._id, isLoggedIn]);

  // Toggle Like
  const handleLike = async () => {
    if (!post?._id || likeLoading) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    try {
      setLikeLoading(true);
      setLikeError("");

      const data = await toggleLike(post._id);

      setLiked(data.isLiked);
      setLikeCount(data.totalLikes);
    } catch (error) {
      setLikeError(error.message);
    } finally {
      setLikeLoading(false);
    }
  };

  // =====================================
  // GET BOOKMARK STATUS
  // =====================================
  useEffect(() => {
    const checkBookmark = async () => {
      if (!post?._id || !isLoggedIn) return;

      try {
        const data = await getBookmarks();

        const isSaved = data.bookmarks?.some(
          (item) => item.post?._id === post._id
        );

        setBookmarked(Boolean(isSaved));
      } catch (error) {
        console.error("Bookmark Status Error:", error);
        setBookmarkError(error.message);
      }
    };

    checkBookmark();
  }, [post?._id, isLoggedIn]);

  // Toggle Bookmark
  const handleBookmark = async () => {
    if (!post?._id || bookmarkLoading) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    try {
      setBookmarkLoading(true);
      setBookmarkError("");

      const data = await toggleBookmark(post._id);

      setBookmarked(data.isBookmarked);
    } catch (error) {
      setBookmarkError(error.message);
    } finally {
      setBookmarkLoading(false);
    }
  };

  // =====================================
  // GET FOLLOW STATUS
  // =====================================
  useEffect(() => {
    const checkFollowStatus = async () => {
      const authorId = post?.author?._id;

      if (!authorId) return;

      if (
        currentUserId &&
        String(authorId) === String(currentUserId)
      ) {
        setIsFollowing(false);
        return;
      }

      if (!isLoggedIn) return;

      try {
        setFollowError("");

        const data = await getFollowStatus(authorId);

        setIsFollowing(data.isFollowing);
        setFollowersCount(data.followersCount || 0);
      } catch (error) {
        console.error("Follow Status Error:", error);
        setFollowError(error.message);
      }
    };

    checkFollowStatus();
  }, [post?.author?._id, currentUserId, isLoggedIn]);

  // Toggle Follow
  const handleFollow = async () => {
    const authorId = post?.author?._id;

    if (!authorId || followLoading) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    if (
      currentUserId &&
      String(authorId) === String(currentUserId)
    ) {
      return;
    }

    try {
      setFollowLoading(true);
      setFollowError("");

      const data = await toggleFollow(authorId);

      setIsFollowing(data.isFollowing);

      if (data.followersCount !== undefined) {
        setFollowersCount(data.followersCount);
      }
    } catch (error) {
      setFollowError(error.message);
    } finally {
      setFollowLoading(false);
    }
  };

  // =====================================
  // FETCH COMMENTS
  // =====================================
  const fetchComments = async () => {
    if (!post?._id) return;

    try {
      setCommentsLoading(true);
      setCommentError("");

      const data = await getComments(post._id);

      setComments(data.comments || []);
      setTotalComments(data.totalComments || 0);
    } catch (error) {
      console.error("Comments Error:", error);
      setCommentError(error.message);
    } finally {
      setCommentsLoading(false);
    }
  };

  useEffect(() => {
    if (post?._id) {
      fetchComments();
    }
  }, [post?._id]);

  // Create Comment
  const handleComment = async () => {
    if (!comment.trim() || commentLoading) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    try {
      setCommentLoading(true);
      setCommentError("");

      await createComment(post._id, comment.trim());

      setComment("");
      await fetchComments();
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setCommentLoading(false);
    }
  };

  // Create Reply
  const handleReply = async (parentCommentId) => {
    if (!replyText.trim() || commentLoading) return;

    if (!isLoggedIn) {
      window.location.href = "/login";
      return;
    }

    try {
      setCommentLoading(true);
      setCommentError("");

      await createComment(
        post._id,
        replyText.trim(),
        parentCommentId
      );

      setReplyText("");
      setReplyingTo(null);

      await fetchComments();
    } catch (error) {
      setCommentError(error.message);
    } finally {
      setCommentLoading(false);
    }
  };

  // Delete Comment
  const handleDeleteComment = async (commentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this comment?"
    );

    if (!confirmed) return;

    try {
      setCommentError("");

      await deleteComment(commentId);
      await fetchComments();
    } catch (error) {
      setCommentError(error.message);
    }
  };

  // Check Comment Ownership
  const canDelete = (item) => {
    const authorId = item.author?._id || item.author?.id;

    return (
      currentRole === "admin" ||
      (currentUserId && String(authorId) === String(currentUserId))
    );
  };

  // Share Article
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert("Article link copied!");
    } catch (error) {
      console.error("Share Error:", error);
    }
  };

  // =====================================
  // LOADING
  // =====================================
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-medium text-slate-500">
          Loading article...
        </p>
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-red-500">{error}</p>

        <Link to="/" className="text-indigo-600">
          Back to Home
        </Link>
      </div>
    );
  }

  if (!post) {
    return <p className="p-10 text-center">Article not found.</p>;
  }

  // =====================================
  // RECURSIVE COMMENT COMPONENT
  // =====================================
  const renderComment = (item) => {
    const authorName = item.author?.name || "Unknown User";

    return (
      <div
        key={item._id}
        className="rounded-2xl border border-slate-200 bg-white p-5"
      >
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-600">
            {authorName[0]?.toUpperCase()}
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">
              {authorName}
            </h3>

            <p className="text-xs text-slate-400">
              {item.createdAt
                ? new Date(item.createdAt).toLocaleString()
                : ""}
            </p>
          </div>
        </div>

        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
          {item.content}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            onClick={() =>
              setReplyingTo(
                replyingTo === item._id ? null : item._id
              )
            }
            className="flex items-center gap-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            {replyingTo === item._id ? (
              <X size={16} />
            ) : (
              <Reply size={16} />
            )}

            {replyingTo === item._id ? "Cancel" : "Reply"}
          </button>

          {canDelete(item) && (
            <button
              onClick={() => handleDeleteComment(item._id)}
              className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-700"
            >
              <Trash2 size={16} />
              Delete
            </button>
          )}
        </div>

        {/* Reply Input */}
        {replyingTo === item._id && (
          <div className="mt-4">
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              maxLength={2000}
              placeholder={`Reply to ${authorName}...`}
              className="min-h-24 w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-indigo-500"
            />

            <div className="mt-2 flex justify-end">
              <button
                onClick={() => handleReply(item._id)}
                disabled={!replyText.trim() || commentLoading}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send size={15} />
                {commentLoading ? "Sending..." : "Send Reply"}
              </button>
            </div>
          </div>
        )}

        {/* Nested Replies */}
        {item.replies?.length > 0 && (
          <div className="mt-5 space-y-4 border-l-2 border-indigo-100 pl-4 md:ml-5">
            {item.replies.map((reply) => renderComment(reply))}
          </div>
        )}
      </div>
    );
  };

  // Normalize post tags once
  const postTags = normalizeTags(post.tags);

  // SEO metadata for the current article
  const pageUrl = window.location.href;
  const pageTitle = `${post.title} | DevPress`;
  const pageDescription =
    post.description || "Read this article on DevPress.";
  const pageImage = post.coverImage;

  return (
    <>
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />

        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={pageUrl} />
        {pageImage && <meta property="og:image" content={pageImage} />}

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDescription} />
        {pageImage && <meta name="twitter:image" content={pageImage} />}

        <link rel="canonical" href={pageUrl} />
      </Helmet>

      <div className="min-h-screen bg-slate-50 px-4 py-12">
      <article className="mx-auto max-w-4xl">

        {/* Back Button */}
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to Articles
        </Link>

        {/* Article Header */}
        <div className="mb-8">

          {/* Tags */}
          {postTags.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {postTags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <h1 className="mb-5 text-3xl font-extrabold leading-tight text-slate-900 md:text-5xl">
            {post.title}
          </h1>

          <p className="mb-6 text-lg leading-8 text-slate-500">
            {post.description}
          </p>

          <div className="flex flex-wrap items-center gap-5 border-y border-slate-200 py-5 text-sm text-slate-500">

            {/* Author and Follow Button */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-2">
                <User size={17} />
                {post.author?.name || "Unknown Author"}
              </span>

              {post.author?._id &&
                String(post.author._id) !== String(currentUserId) && (
                  <>
                    {isLoggedIn ? (
                      <button
                        onClick={handleFollow}
                        disabled={followLoading}
                        className={`rounded-full px-4 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                          isFollowing
                            ? "border border-slate-300 bg-white text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                            : "bg-indigo-600 text-white hover:bg-indigo-700"
                        }`}
                      >
                        {followLoading
                          ? "Please wait..."
                          : isFollowing
                            ? "Following"
                            : "Follow"}
                      </button>
                    ) : (
                      <Link
                        to="/login"
                        className="rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Login to Follow
                      </Link>
                    )}
                  </>
                )}

              <span className="text-xs text-slate-400">
                {followersCount} Followers
              </span>
            </div>

            {post.createdAt && (
              <span className="flex items-center gap-2">
                <Calendar size={17} />
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
            )}

            {post.readingTime && (
              <span className="flex items-center gap-2">
                <Clock size={17} />
                {post.readingTime} min read
              </span>
            )}
          </div>

          {followError && (
            <p className="mt-3 text-sm text-red-500">
              {followError}
            </p>
          )}
        </div>

        {/* Cover Image */}
        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            className="mb-10 max-h-[450px] w-full rounded-2xl object-cover"
          />
        )}

        {/* Article Content */}
        <div
          className="prose prose-lg max-w-none rounded-2xl bg-white p-6 leading-8 shadow-sm md:p-10"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Engagement Bar */}
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleLike}
              disabled={likeLoading}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 transition disabled:opacity-60 ${
                liked
                  ? "bg-rose-100 text-rose-600"
                  : "bg-slate-100 text-slate-600 hover:bg-rose-50"
              }`}
            >
              <Heart
                size={19}
                fill={liked ? "currentColor" : "none"}
              />

              {likeLoading ? "Please wait..." : `Like (${likeCount})`}
            </button>

            <button
              onClick={handleBookmark}
              disabled={bookmarkLoading}
              className={`flex items-center gap-2 rounded-full px-5 py-2.5 transition disabled:opacity-60 ${
                bookmarked
                  ? "bg-indigo-100 text-indigo-600"
                  : "bg-slate-100 text-slate-600 hover:bg-indigo-50"
              }`}
            >
              <Bookmark
                size={19}
                fill={bookmarked ? "currentColor" : "none"}
              />

              {bookmarkLoading
                ? "Please wait..."
                : bookmarked
                  ? "Saved"
                  : "Bookmark"}
            </button>

            <a
              href="#comments"
              className="flex items-center gap-2 rounded-full bg-slate-100 px-5 py-2.5 text-slate-600 hover:bg-indigo-50"
            >
              <MessageCircle size={19} />
              {totalComments} Comments
            </a>

            <button
              onClick={handleShare}
              className="flex items-center gap-2 rounded-full bg-slate-100 px-5 py-2.5 text-slate-600 hover:bg-indigo-50"
            >
              <Share2 size={19} />
              Share
            </button>
          </div>

          {likeError && (
            <p className="mt-3 text-sm text-red-500">
              {likeError}
            </p>
          )}

          {bookmarkError && (
            <p className="mt-3 text-sm text-red-500">
              {bookmarkError}
            </p>
          )}
        </div>

        {/* Comments Section */}
        <section id="comments" className="mt-12">
          <h2 className="mb-2 text-2xl font-bold text-slate-900">
            Discussion ({totalComments})
          </h2>

          <p className="mb-6 text-sm text-slate-500">
            Share your thoughts with the community.
          </p>

          {/* New Comment */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={2000}
              placeholder="Write your comment..."
              className="min-h-28 w-full resize-none outline-none"
            />

            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {comment.length}/2000
              </span>

              <button
                onClick={handleComment}
                disabled={!comment.trim() || commentLoading}
                className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send size={16} />
                {commentLoading ? "Posting..." : "Post Comment"}
              </button>
            </div>
          </div>

          {commentError && (
            <p className="mt-4 text-sm text-red-500">
              {commentError}
            </p>
          )}

          {/* Comments List */}
          <div className="mt-8 space-y-5">
            {commentsLoading ? (
              <p className="text-center text-slate-500">
                Loading comments...
              </p>
            ) : comments.length === 0 ? (
              <p className="rounded-xl bg-white p-6 text-center text-slate-500">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              comments.map((item) => renderComment(item))
            )}
          </div>
        </section>
      </article>
      </div>
    </>
  );
}
