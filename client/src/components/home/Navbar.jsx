
import { useState, useEffect, useRef } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";

import {
  Feather,
  Search,
  PanelLeftClose,
  UserRound,
  LayoutDashboard,
  PenLine,
  Bookmark,
  LogOut,
  ChevronDown,
  ShieldCheck,
} from "lucide-react";

export default function Navbar({ sidebarOpen, onSidebarToggle }) {
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const dashboardPath =
    role === "admin"
      ? "/admin/dashboard"
      : role === "author"
      ? "/author/dashboard"
      : null;

  const navLinkClass = ({ isActive }) =>
    `relative py-2 font-medium transition ${
      isActive
        ? "text-violet-600 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-violet-600"
        : "text-slate-600 hover:text-violet-600"
    }`;

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    setDropdownOpen(false);
    navigate("/login", { replace: true });
    window.location.reload();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4">

        {/* Logo + Sidebar Toggle */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onSidebarToggle}
            className="rounded-lg p-2 text-slate-600 transition hover:bg-violet-50 hover:text-violet-600"
            title={sidebarOpen ? "Hide Sidebar" : "Show Sidebar"}
            aria-label="Toggle Sidebar"
          >
            <PanelLeftClose
              size={22}
              className={`transition-transform duration-300 ${
                sidebarOpen ? "" : "rotate-180"
              }`}
            />
          </button>

          <Link to="/" className="flex items-center gap-2">
            <Feather className="h-8 w-8 text-violet-600" />

            <span className="text-2xl font-extrabold">
              Dev<span className="text-violet-600">Press</span>
            </span>
          </Link>
        </div>

        {/* Navigation Links */}
        <div className="hidden items-center gap-8 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/explore" className={navLinkClass}>
            Explore
          </NavLink>

          <NavLink to="/feed" className={navLinkClass}>
            My Feed
          </NavLink>

          {/* Author / Admin Dashboard */}
          {token && dashboardPath && (
            <NavLink to={dashboardPath} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">

          {/* Search */}
          <button
            onClick={() =>
              document.getElementById("search-input")?.focus()
            }
            className="rounded-full p-2 text-slate-600 transition hover:bg-violet-50 hover:text-violet-600"
            aria-label="Focus search"
          >
            <Search size={21} />
          </button>

          {!token ? (
            <>
              <Link
                to="/login"
                className="hidden font-semibold text-slate-700 hover:text-violet-600 sm:block"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="rounded-full bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
              >
                Get Started
              </Link>
            </>
          ) : (

            /* Profile Dropdown */
            <div className="relative" ref={dropdownRef}>

              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-white p-1.5 pr-3 transition hover:border-violet-300 hover:bg-violet-50"
                aria-label="Open profile menu"
                aria-expanded={dropdownOpen}
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-white">
                  <UserRound size={20} />
                </div>

                <ChevronDown
                  size={16}
                  className={`text-slate-500 transition ${
                    dropdownOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-14 z-50 w-60 overflow-hidden rounded-2xl border border-slate-200 bg-white py-2 shadow-xl">

                  {/* Account Header */}
                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="font-bold text-slate-800">
                      My Account
                    </p>

                    <p className="mt-1 text-xs capitalize text-violet-600">
                      {role || "User"} Account
                    </p>
                  </div>

                  {/* Author Options */}
                  {role === "author" && (
                    <>
                      <Link
                        to="/author/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-violet-50 hover:text-violet-600"
                      >
                        <LayoutDashboard size={18} />
                        Author Dashboard
                      </Link>

                      <Link
                        to="/create-article"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-violet-50 hover:text-violet-600"
                      >
                        <PenLine size={18} />
                        Write Article
                      </Link>
                    </>
                  )}

                  {/* Admin Options */}
                  {role === "admin" && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-violet-50 hover:text-violet-600"
                    >
                      <ShieldCheck size={18} />
                      Admin Dashboard
                    </Link>
                  )}

                  {/* Reader Options */}
                  {role === "reader" && (
                    <Link
                      to="/bookmarks"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-slate-700 transition hover:bg-violet-50 hover:text-violet-600"
                    >
                      <Bookmark size={18} />
                      My Bookmarks
                    </Link>
                  )}

                  {/* Logout */}
                  <div className="mt-1 border-t border-slate-100 pt-1">
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </div>

                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
