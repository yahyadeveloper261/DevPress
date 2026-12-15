
import {
  useEffect,
  useState,
  useRef,
  useCallback,
} from "react";

import { Search, X } from "lucide-react";
import { getFeed } from "../services/postApi";

import Hero from "../components/home/Hero";
import LatestArticles from "../components/home/LatestArticles";
import HomeSidebar from "../components/home/HomeSidebar";
import JoinCommunity from "../components/home/JoinCommunity";
import Footer from "../components/home/Footer";

export default function Home() {
  // Feed states
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [post, setPost] = useState([]);

  // Cursor pagination
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(false);

  // Dynamic Tags
  const [tags, setTags] = useState([]);
  const [selectedTag, setSelectedTag] = useState("");

  // Search states
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Scroll references
  const articlesRef = useRef(null);
  const loadMoreRef = useRef(null);
  const loadingMoreRef = useRef(false);

  // Home statistics
  const [feeds, setFeeds] = useState(0);
  const [writers, setWriters] = useState(0);
  const [readers, setReaders] = useState(0);
///islogin
const isLoggedIn = Boolean(localStorage.getItem("token"));
  // Fetch Feed
  const fetchPosts = async (tag = "", search = "") => {
    try {
      setLoading(true);
      setError("");

      loadingMoreRef.current = false;
      setLoadingMore(false);

      const data = await getFeed(null, tag, search);

      setPost(data.posts || []);
      setNextCursor(data.nextCursor);
      setHasMore(data.hasMore);

    const rawTags = data.tags || [];

const normalizedTags = rawTags
  .flat(Infinity)
  .filter(Boolean)
  .flatMap((item) =>
    String(item)
      .replace(/[*#\[\]"']/g, " ")
      .split(/[,\s]+/)
  )
  .map((tag) => tag.trim().toLowerCase())
  .filter((tag) => /^[a-z0-9-]+$/i.test(tag));

setTags([...new Set(normalizedTags)]);

      setWriters(data.totalWriters || 0);
      setReaders(data.totalReaders || 0);
      setFeeds(data.totalFeeds || 0);
    } catch (error) {
      console.error("Get Feed Error:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  // First Page Load + Tag Change + Search Change
  useEffect(() => {
    fetchPosts(selectedTag, searchQuery);
  }, [selectedTag, searchQuery]);

  // Search Submit
  const handleSearch = (e) => {
    e.preventDefault();

    setSearchQuery(searchInput.trim());

    setTimeout(() => {
      articlesRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  // Clear Search
  const clearSearch = () => {
    setSearchInput("");
    setSearchQuery("");
  };

  // Load More Posts
  const loadMorePosts = useCallback(async () => {
    if (
      !nextCursor ||
      loadingMoreRef.current ||
      !hasMore
    ) {
      return;
    }

    try {
      loadingMoreRef.current = true;
      setLoadingMore(true);
      setError("");

      const data = await getFeed(
        nextCursor,
        selectedTag,
        searchQuery
      );

      setPost((prevPosts) => [
        ...prevPosts,
        ...(data.posts || []),
      ]);

      setNextCursor(data.nextCursor);
      setHasMore(data.hasMore);
    } catch (error) {
      console.error("Load More Error:", error);
      setError(error.message);
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [nextCursor, selectedTag, searchQuery, hasMore]);

  // Infinite Scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (entry.isIntersecting) {
          loadMorePosts();
        }
      },
      {
        root: null,
        rootMargin: "200px",
        threshold: 0,
      }
    );

    const currentElement = loadMoreRef.current;

    if (
      currentElement &&
      hasMore &&
      !loading &&
      !loadingMore
    ) {
      observer.observe(currentElement);
    }

    return () => {
      observer.disconnect();
    };
  }, [loadMorePosts, hasMore, loading, loadingMore]);

  // Select Tag + Scroll to Articles
  const handleTagSelect = (tag) => {
    setSelectedTag((prev) => (prev === tag ? "" : tag));

    setTimeout(() => {
      articlesRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <div className="mx-auto grid max-w-[1500px] grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_300px]">

        <main className="min-w-0">

          {/* Hero */}
          <Hero
            feeds={feeds}
            writers={writers}
            readers={readers}
          />


          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mb-8 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm"
          >
            <Search
              size={21}
              className="ml-2 shrink-0 text-slate-400"
            />

            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles, topics..."
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />

            {searchInput && (
              <button
                type="button"
                onClick={clearSearch}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}

            <button
              type="submit"
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <Search size={17} />
              Search
            </button>
          </form>

          {/* Articles Section */}
          <div
            ref={articlesRef}
            className="scroll-mt-24"
          >

            {/* Active Filters */}
            {(selectedTag || searchQuery) && (
              <div className="mb-5 flex flex-wrap items-center gap-3">

                {selectedTag && (
                  <span className="rounded-lg bg-violet-100 px-3 py-2 text-sm font-semibold text-violet-700">
                    Tag: {selectedTag}
                  </span>
                )}

                {searchQuery && (
                  <span className="rounded-lg bg-indigo-100 px-3 py-2 text-sm font-semibold text-indigo-700">
                    Search: {searchQuery}
                  </span>
                )}

                <button
                  onClick={() => {
                    setSelectedTag("");
                    clearSearch();
                  }}
                  className="text-sm font-semibold text-red-500 hover:text-red-700"
                >
                  Clear All Filters
                </button>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <p className="py-10 text-center text-slate-500">
                Loading articles...
              </p>
            )}

            {/* Error */}
            {!loading && error && (
              <p className="py-6 text-center text-red-500">
                {error}
              </p>
            )}

            {/* Articles */}
            {!loading && !error && (
              <LatestArticles post={post} />
            )}

            {/* Infinite Scroll Trigger */}
            {!loading && !loadingMore && hasMore && (
              <div
                ref={loadMoreRef}
                className="h-10"
              />
            )}

            {/* Loading More */}
            {loadingMore && (
              <div className="flex items-center justify-center gap-3 py-10 text-violet-600">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-violet-600 border-t-transparent" />

                <span className="text-sm font-medium">
                  Loading more articles...
                </span>
              </div>
            )}

            {/* End Message */}
            {!loading && !hasMore && post.length > 0 && (
              <p className="py-8 text-center text-sm text-slate-500">
                You have reached the end of all articles.
              </p>
            )}

            {/* No Posts */}
            {!loading && !error && post.length === 0 && (
              <p className="py-10 text-center text-slate-500">
                No articles found.
              </p>
            )}

          </div>
        </main>

        {/* Right Sidebar */}
        <aside className="min-w-0">
          <HomeSidebar
            tags={tags}
            selectedTag={selectedTag}
            onTagSelect={handleTagSelect}
          />
        </aside>

      </div>

    {!isLoggedIn && <JoinCommunity />}

      <Footer />

    </div>
  );
}
