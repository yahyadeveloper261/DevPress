
import { Link } from "react-router-dom";
import { PenLine, ArrowRight } from "lucide-react";

export default function JoinCommunity() {
  return (
    <section className="px-6 py-12">
      <div className="mx-auto max-w-5xl rounded-2xl border border-violet-100 bg-violet-50 px-6 py-12 text-center">

        <p className="mb-3 text-sm font-semibold text-violet-600">
          Join Our Community
        </p>

        <h2 className="text-2xl font-bold text-slate-900 md:text-3xl">
          Ready to Share Your Knowledge?
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-slate-600">
          Create an account, publish your articles and connect
          with developers around the world.
        </p>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/register"
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700"
          >
            <PenLine size={17} />
            Get Started
            <ArrowRight size={17} />
          </Link>

          <Link
            to="/login"
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-100"
          >
            Sign In
          </Link>
        </div>

      </div>
    </section>
  );
}
