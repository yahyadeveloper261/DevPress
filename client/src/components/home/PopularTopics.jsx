
import { Hash, ArrowRight } from "lucide-react";

export default function PopularTopics({
  tags = [],
  selectedTag,
  onTagSelect,
}) {
  // Clean and normalize tags
  const cleanTag = (value) => {
    if (!value) return [];

    let result = [];

    const extract = (item) => {
      if (Array.isArray(item)) {
        item.forEach(extract);
        return;
      }

      if (typeof item !== "string") return;

      // Handle malformed tag strings
      const matches = item.match(
        /[a-zA-Z0-9]+(?:[-_][a-zA-Z0-9]+)*/g
      );

      if (!matches) return;

      matches.forEach((tag) => {
        const normalized = tag.toLowerCase();

        if (!result.includes(normalized)) {
          result.push(normalized);
        }
      });
    };

    extract(value);

    return result;
  };

  const cleanTags = cleanTag(tags);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6">

      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="mb-1 text-sm font-semibold text-violet-600">
            Explore Interests
          </p>

          <h2 className="text-xl font-bold text-slate-900">
            Popular Topics
          </h2>
        </div>

        <Hash size={22} className="text-violet-600" />
      </div>

      {/* Dynamic Tags */}
      <div className="flex flex-wrap gap-3">
        {cleanTags.map((tag) => (
          <button
            key={tag}
            onClick={() => onTagSelect(tag)}
            className={`rounded-xl border px-4 py-3 text-left transition ${
              selectedTag === tag
                ? "border-violet-500 bg-violet-100 text-violet-700"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-300 hover:bg-violet-50"
            }`}
          >
            <span className="block text-sm font-semibold">
              {tag}
            </span>
          </button>
        ))}
      </div>

      {/* Empty State */}
      {cleanTags.length === 0 && (
        <p className="py-4 text-center text-sm text-slate-500">
          No topics available yet.
        </p>
      )}

      {/* Clear Filter */}
      {selectedTag && (
        <button
          onClick={() => onTagSelect("")}
          className="mt-5 text-sm font-semibold text-violet-600 hover:text-violet-800"
        >
          Clear selected topic
        </button>
      )}

      {/* Explore All */}
      <button
        onClick={() => onTagSelect("")}
        className="mt-6 flex items-center gap-2 text-sm font-semibold text-violet-600 transition hover:gap-3 hover:text-violet-800"
      >
        Explore all topics
        <ArrowRight size={16} />
      </button>

    </section>
  );
}
