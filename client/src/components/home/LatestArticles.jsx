import { ArrowRight } from "lucide-react";
import ArticleCard from "./ArticleCard";

export default function LatestArticles({ post = [] }) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-violet-600">
            Freshly Published
          </p>

          <h2 className="text-3xl font-bold text-slate-900">
            Latest Articles
          </h2>
        </div>

        <button className="hidden items-center gap-2 font-semibold text-violet-600 hover:text-violet-800 sm:flex">
          View All <ArrowRight size={18} />
        </button>
      </div>

      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {post.map((post) => (
          <ArticleCard
            key={post._id}
            article={post}
          />
        ))}
      </div>
    </section>
  );
}