
import {
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";

import {
  Newspaper,
  Users,
  TrendingUp,
  Clock,
  Sparkles,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { getFeed } from "../services/postApi";
import { getFollowingFeed } from "../services/followingApi";

import LatestArticles from "../components/home/LatestArticles";

const feedTabs = [
  { name: "For You", type: "forYou", icon: Sparkles },
  { name: "Popular", type: "popular", icon: TrendingUp },
  { name: "Latest", type: "latest", icon: Clock },
  { name: "Trending", type: "trending", icon: Newspaper },
  { name: "Following", type: "following", icon: Users },
];

export default function Feed() {
  const navigate = useNavigate();

  const [activeFeed, setActiveFeed] = useState("For You");
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  const [followingPage, setFollowingPage] = useState(1);

  const loadMoreRef = useRef(null);
  const loadingMoreRef = useRef(false);

  const selectedTab = feedTabs.find(
    (tab) => tab.name === activeFeed
  );

  const feedType = selectedTab?.type || "forYou";

  // Fetch selected feed
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError("");
      setPosts([]);
      setNextCursor(null);
      setFollowingPage(1);
      setHasMore(false);
      loadingMoreRef.current = false;

      if (feedType === "following") {
        if (!localStorage.getItem("token")) {
          navigate("/login");
          return;
        }

        const data = await getFollowingFeed(1, 9);

        setPosts(data.posts || []);
        setFollowingPage(1);
        setHasMore(data.hasMore || false);
      } else {
        const data = await getFeed(null, "", "", feedType);

        setPosts(data.posts || []);
        setNextCursor(data.nextCursor);
        setHasMore(data.hasMore || false);
      }
    } catch (err) {
      setPosts([]);
      setError(err.message || "Failed to load feed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [feedType]);

  // Load more posts
  const loadMorePosts = useCallback(async () => {
    if (!hasMore || loadingMoreRef.current) {
      return;
    }

    if (feedType !== "following" && !nextCursor) {
      return;
    }

    try {
      loadingMoreRef.current = true;
      setLoadingMore(true);

      let data;

      if (feedType === "following") {
        const nextPage = followingPage + 1;

        data = await getFollowingFeed(nextPage, 9);

        setFollowingPage(nextPage);
      } else {
        data = await getFeed(
          nextCursor,
          "",
          "",
          feedType
        );

        setNextCursor(data.nextCursor);
      }

      setPosts((prev) => [
        ...prev,
        ...(data.posts || []),
      ]);

      setHasMore(data.hasMore || false);
    } catch (err) {
      setError(err.message || "Failed to load more articles");
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [
    nextCursor,
    hasMore,
    feedType,
    followingPage,
  ]);

  // Infinite Scroll
  useEffect(() => {
    if (
      !hasMore ||
      loading ||
      loadingMore ||
      !loadMoreRef.current
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMorePosts();
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, loadMorePosts]);

  return (
    <div className="min-h-screen">

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">
          My Feed
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Discover articles from the developer community.
        </p>
      </div>

      {/* Feed Tabs */}
      <div className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-200">
        {feedTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeFeed === tab.name;

          return (
            <button
              key={tab.name}
              onClick={() => setActiveFeed(tab.name)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition ${
                active
                  ? "border-violet-600 text-violet-700"
                  : "border-transparent text-slate-500 hover:text-slate-900"
              }`}
            >
              <Icon size={17} />
              {tab.name}
            </button>
          );
        })}
      </div>

      {/* Loading */}
      {loading && (
        <p className="py-10 text-center text-slate-500">
          Loading {activeFeed} articles...
        </p>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600">
          {error}

          <button
            onClick={fetchPosts}
            className="ml-2 font-semibold underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Articles */}
      {!loading && !error && posts.length > 0 && (
        <LatestArticles post={posts} />
      )}

      {/* Empty State */}
      {!loading && !error && posts.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <Newspaper
            size={30}
            className="mx-auto mb-3 text-slate-400"
          />

          <h2 className="font-semibold text-slate-800">
            {feedType === "following"
              ? "No articles from followed authors"
              : "No articles found"}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {feedType === "following"
              ? "Follow some authors to see their latest articles here."
              : "Articles will appear here when available."}
          </p>

          {feedType === "following" && (
            <button
              onClick={() => navigate("/people-to-follow")}
              className="mt-5 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
            >
              Discover Authors
            </button>
          )}
        </div>
      )}

      {/* Infinite Scroll */}
      {!loading && hasMore && (
        <div ref={loadMoreRef} className="h-10" />
      )}

      {loadingMore && (
        <p className="py-8 text-center text-violet-600">
          Loading more articles...
        </p>
      )}

      {!loading && !hasMore && posts.length > 0 && (
        <p className="py-8 text-center text-sm text-slate-500">
          You have reached the end of this feed.
        </p>
      )}

    </div>
  );
}
