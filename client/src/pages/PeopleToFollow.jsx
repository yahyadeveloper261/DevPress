
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Users, UserPlus, UserCheck, Loader2, ArrowLeft, ArrowRight } from "lucide-react";

import { getPeopleToFollow } from "../services/followingApi";
import { toggleFollow } from "../services/followApi";
export default function PeopleToFollow() {
  const navigate = useNavigate();

  const [people, setPeople] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [followLoading, setFollowLoading] = useState(null);

  const loadPeople = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPeopleToFollow(page, 10);

      setPeople(data.people || []);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      setError(err.message || "Failed to load authors");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    loadPeople();
  }, [page]);

  const handleFollow = async (userId) => {
    try {
      setFollowLoading(userId);

      await toggleFollow(userId);

      // Remove followed author from suggestions
      setPeople((prev) =>
        prev.filter((person) => person._id !== userId)
      );

    } catch (err) {
      setError(err.message || "Failed to follow author");
    } finally {
      setFollowLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-2 text-sm text-gray-500">
            <Users size={18} />
            <span>Community</span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            People to Follow
          </h1>

          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Discover talented authors and follow them to see their latest articles.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
            {error}
            <button
              onClick={loadPeople}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-indigo-600" size={35} />
          </div>
        ) : people.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-800 dark:bg-gray-900">
            <Users className="mx-auto mb-4 text-gray-400" size={45} />

            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              No authors available
            </h2>

            <p className="mt-2 text-gray-500">
              You've discovered all available authors. Check back later!
            </p>

            <Link
              to="/explore"
              className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
            >
              Explore Articles
            </Link>
          </div>
        ) : (
          <>
            {/* People List */}
            <div className="grid gap-4 sm:grid-cols-2">

              {people.map((person) => (
                <div
                  key={person._id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex min-w-0 items-center gap-4">

                    {/* Avatar */}
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {person.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    {/* Author Info */}
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                        {person.name}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        Author
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {person.followersCount || 0} Followers
                      </p>
                    </div>
                  </div>

                  {/* Follow Button */}
                  <button
                    onClick={() => handleFollow(person._id)}
                    disabled={followLoading === person._id}
                    className="flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {followLoading === person._id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <UserPlus size={16} />
                    )}

                    Follow
                  </button>
                </div>
              ))}

            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">

                <button
                  onClick={() => setPage((prev) => prev - 1)}
                  disabled={page === 1}
                  className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  <ArrowLeft size={16} />
                  Previous
                </button>

                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Page {page} of {totalPages}
                </span>

                <button
                  onClick={() => setPage((prev) => prev + 1)}
                  disabled={page === totalPages}
                  className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                >
                  Next
                  <ArrowRight size={16} />
                </button>

              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}
