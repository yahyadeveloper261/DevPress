
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authApi";

import {
  Mail,
  Lock,
  LogIn,
  Feather,
  Heart,
} from "lucide-react";

export const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState({});

  const handleLogin = async (e) => {
    e.preventDefault();

    setErrors({});
    setSuccess("");
    setLoading(true);

    try {
      const data = await loginUser({
        email,
        password,
      });

      setSuccess("Login successful!");

      setEmail("");
      setPassword("");

      const role = data.user?.role || localStorage.getItem("role");

      setTimeout(() => {
        if (role === "author") {
          navigate("/author/dashboard", { replace: true });
        } else if (role === "admin") {
          navigate("/admin/dashboard", { replace: true });
        } else {
          navigate("/", { replace: true });
        }
      }, 700);

    } catch (error) {
      const fieldErrors = {};

      // Backend Zod validation errors
      if (Array.isArray(error.errors)) {
        error.errors.forEach((item) => {
          const field = item.path?.[0] || item.field;

          if (field === "email" || field === "password") {
            fieldErrors[field] = item.message;
          }
        });
      }

      // General backend error
      if (Object.keys(fieldErrors).length === 0) {
        fieldErrors.general =
          error.message || "Something went wrong. Please try again.";
      }

      setErrors(fieldErrors);

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-100 via-blue-100 to-indigo-200 px-4 py-10">
      <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl sm:p-10">

        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mb-3 flex items-center justify-center gap-2">
            <Feather className="h-10 w-10 text-violet-600" />

            <h1 className="text-3xl font-extrabold text-slate-900">
              Dev<span className="text-violet-600">Press</span>
            </h1>
          </div>

          <p className="text-sm text-slate-500">
            Write • Share • Grow
          </p>
        </div>

        {/* Heading */}
        <div className="mb-7 text-center">
          <h2 className="text-3xl font-bold text-slate-900">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Login to continue your blogging journey
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-5">

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Email Address
            </label>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    email: "",
                    general: "",
                  }));
                }}
                required
                className={`w-full rounded-xl border py-3.5 pl-12 pr-4 outline-none transition focus:ring-4 focus:ring-violet-100 ${
                  errors.email
                    ? "border-red-500"
                    : "border-slate-200 focus:border-violet-500"
                }`}
              />
            </div>

            {errors.email && (
              <p className="mt-1 text-sm text-red-500">
                {errors.email}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Password
            </label>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({
                    ...prev,
                    password: "",
                    general: "",
                  }));
                }}
                required
                className={`w-full rounded-xl border py-3.5 pl-12 pr-4 outline-none transition focus:ring-4 focus:ring-violet-100 ${
                  errors.password
                    ? "border-red-500"
                    : "border-slate-200 focus:border-violet-500"
                }`}
              />
            </div>

            {errors.password && (
              <p className="mt-1 text-sm text-red-500">
                {errors.password}
              </p>
            )}
          </div>

          {/* General Error */}
          {errors.general && (
            <p className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-600">
              {errors.general}
            </p>
          )}

          {/* Success */}
          {success && (
            <p className="rounded-lg bg-green-50 p-3 text-sm text-green-600">
              {success}
            </p>
          )}

          {/* Button */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 py-3.5 font-semibold text-white shadow-lg shadow-violet-200 transition hover:from-violet-700 hover:to-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogIn size={20} />
            {loading ? "Logging In..." : "Login"}
          </button>
        </form>

        {/* Register Link */}
        <div className="mt-7 border-t border-slate-100 pt-6 text-center">
          <p className="text-sm text-slate-500">
            Don't have an account?
          </p>

          <Link
            to="/register"
            className="mt-2 inline-block font-semibold text-violet-600 transition hover:text-violet-800"
          >
            Create Account →
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-7 flex items-center justify-center gap-2 text-xs text-slate-400">
          <Heart size={15} className="fill-violet-500 text-violet-500" />
          Built with love for Bloggers
        </p>

      </div>
    </div>
  );
};
