
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import {
  House,
  Newspaper,
  Compass,
  Bookmark,
  Users,
  PenLine,
  LayoutDashboard,
  LogOut,
  X,
  Phone,
} from "lucide-react";

export default function LeftSidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [showContact, setShowContact] = useState(false);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const isAuthor = token && role === "author";
  const isAdmin = token && role === "admin";
  const isReader = token && role === "reader";

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
    window.location.reload();
  };

  const menuItems = [
    ...(isAuthor
      ? [
          {
            name: "Dashboard",
            icon: LayoutDashboard,
            path: "/author/dashboard",
          },
        ]
      : []),

    ...(isAdmin
      ? [
          {
            name: "Admin Dashboard",
            icon: LayoutDashboard,
            path: "/admin/dashboard",
          },
        ]
      : []),

    { name: "Home", icon: House, path: "/" },
    { name: "My Feed", icon: Newspaper, path: "/feed" },

    ...(!isAdmin
      ? [{ name: "Explore", icon: Compass, path: "/explore" }]
      : []),

    { name: "Following", icon: Users, path: "/following" },
    { name: "Bookmarks", icon: Bookmark, path: "/bookmarks" },
  ];

  return (
    <aside className="flex min-h-full w-full flex-col gap-6">

      {/* Main Navigation */}
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <p className="px-3 pb-3 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          MENU
        </p>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const active =
              item.path === "/"
                ? location.pathname === "/"
                : location.pathname === item.path ||
                  location.pathname.startsWith(item.path + "/");

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? "bg-violet-50 text-violet-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon size={19} strokeWidth={1.8} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Write Article - Author and Reader Only */}
      {(isAuthor || isReader) && (
        <div className="rounded-xl border border-slate-200 bg-white p-4">

          <div className="mb-3 flex items-center gap-2">
            <div className="rounded-lg bg-violet-100 p-2 text-violet-600">
              <PenLine size={19} />
            </div>

            <h3 className="font-semibold text-slate-900">
              Start Writing
            </h3>
          </div>

          <p className="mb-4 text-sm leading-6 text-slate-500">
            Share your knowledge and publish your first story.
          </p>

          {isAuthor ? (
            <Link
              to="/create-article"
              className="flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <PenLine size={16} />
              Write an Article
            </Link>
          ) : (
            <button
              onClick={() => setShowContact(true)}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <PenLine size={16} />
              Write an Article
            </button>
          )}
        </div>
      )}

      {/* Reader Contact Message */}
      {showContact && isReader && (
        <div className="rounded-xl border border-violet-200 bg-violet-50 p-4">

          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-violet-900">
              Become an Author
            </h3>

            <button
              onClick={() => setShowContact(false)}
              className="rounded-lg p-1 text-slate-500 transition hover:bg-violet-100 hover:text-slate-900"
              aria-label="Close contact message"
            >
              <X size={19} />
            </button>
          </div>

          <p className="mb-4 text-sm leading-6 text-slate-700">
            To get author access and start publishing your articles,
            kindly contact us using the details below.
          </p>

          <div className="rounded-lg border border-violet-100 bg-white p-3">
            <p className="mb-2 text-sm font-bold text-slate-900">
              Muhammad Yahya
            </p>

            <a
              href="tel:03106801549"
              className="flex items-center gap-2 text-sm font-semibold text-violet-700 hover:text-violet-900"
            >
              <Phone size={16} />
              03106801549
            </a>
          </div>
        </div>
      )}

      {/* Logout at Bottom */}
      {token && (
        <div className="mt-auto border-t border-slate-200 pt-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      )}

    </aside>
  );
}
