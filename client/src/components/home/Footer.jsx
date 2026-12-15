
import { Link } from "react-router-dom";

import {
  Feather,
  Heart,
  ArrowRight,
  MessageCircle,
} from "lucide-react";

import {
  FaGithub,
  FaLinkedin,
} from "react-icons/fa6";

export default function Footer() {
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  const githubUrl = "https://github.com/yahyadeveloper261";

  const linkedinUrl =
    "https://www.linkedin.com/in/muhammad-yahya-117607393/";

  const whatsappUrl = "https://wa.me/923106801549";

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">

      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-14 md:grid-cols-2 lg:grid-cols-4">

        {/* Brand */}
        <div>
          <Link
            to="/"
            className="flex items-center gap-2 text-2xl font-bold text-white"
          >
            <Feather className="text-violet-400" size={28} />
            DevPress
          </Link>

          <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">
            A place where developers share ideas, discover knowledge,
            and inspire each other through stories.
          </p>

          {/* Social Links */}
          <div className="mt-6 flex gap-5">

            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="transition hover:text-violet-400"
            >
              <FaGithub size={22} />
            </a>

            <a
              href={linkedinUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="transition hover:text-violet-400"
            >
              <FaLinkedin size={22} />
            </a>

          </div>
        </div>

        {/* Explore */}
        <div>
          <h3 className="mb-5 font-bold text-white">
            Explore
          </h3>

          <ul className="space-y-3 text-sm text-slate-400">
            <li>
              <Link to="/" className="hover:text-violet-400">
                Home
              </Link>
            </li>

            <li>
              <Link to="/explore" className="hover:text-violet-400">
                Explore Stories
              </Link>
            </li>

            <li>
              <Link to="/feed" className="hover:text-violet-400">
                Feeds
              </Link>
            </li>
          </ul>
        </div>

        {/* Community */}
        <div>
          <h3 className="mb-5 font-bold text-white">
            Community
          </h3>

          <ul className="space-y-3 text-sm text-slate-400">

            {!isLoggedIn && (
              <>
                <li>
                  <Link
                    to="/register"
                    className="hover:text-violet-400"
                  >
                    Join DevPress
                  </Link>
                </li>

                <li>
                  <Link
                    to="/login"
                    className="hover:text-violet-400"
                  >
                    Sign In
                  </Link>
                </li>
              </>
            )}

            <li>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-violet-400"
              >
                Contact Us
              </a>
            </li>

            <li>
              <a
                href={githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-violet-400"
              >
                My GitHub
              </a>
            </li>

            <li>
              <a
                href={linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-violet-400"
              >
                My LinkedIn
              </a>
            </li>

          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 font-bold text-white">
            Let's Connect
          </h3>

          <p className="mb-4 text-sm leading-6 text-slate-400">
            Have a question, collaboration idea, or project?
            Feel free to contact me directly.
          </p>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <MessageCircle size={18} />
            Contact on WhatsApp
            <ArrowRight size={16} />
          </a>
        </div>

      </div>

      {/* Bottom Footer */}
      <div className="border-t border-slate-800">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-6 text-center text-sm text-slate-500 md:flex-row">

          <p>
            © {new Date().getFullYear()} DevPress. All rights reserved.
          </p>

          <p className="flex items-center gap-1">
            Made with
            <Heart
              size={15}
              className="fill-red-500 text-red-500"
            />
            for developers
          </p>

        </div>
      </div>

    </footer>
  );
}
