
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

export default function Hero({ feeds, writers, readers }) {
  return (
    <section className="bg-gradient-to-br from-violet-50 via-white to-blue-50 px-6 py-20">
      <div className="mx-auto max-w-7xl text-center">

        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-4 py-2 text-sm font-medium text-violet-700">
          <Sparkles size={16} />
          A community for curious minds
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold leading-tight text-slate-900 md:text-6xl">
          Where Ideas Find Their
          <span className="text-violet-600"> Voice.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-slate-600">
          Discover insightful stories, share your knowledge, and connect
          with developers who love learning and building.
        </p>

        <div className="mt-9 flex justify-center">
          <Link
            to="/explore"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
          >
            Explore Stories
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="mt-14 flex flex-wrap justify-center gap-12">
          <div>
            <h3 className="text-3xl font-bold text-slate-900">
              {readers}+
            </h3>
            <p className="mt-1 text-sm text-slate-500">Readers</p>
          </div>

          <div>
            <h3 className="text-3xl font-bold text-slate-900">
              {writers}+
            </h3>
            <p className="mt-1 text-sm text-slate-500">Writers</p>
          </div>

          <div>
            <h3 className="text-3xl font-bold text-slate-900">
              {feeds}+
            </h3>
            <p className="mt-1 text-sm text-slate-500">Stories</p>
          </div>
        </div>

      </div>
    </section>
  );
}
