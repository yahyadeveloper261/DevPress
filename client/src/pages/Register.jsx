
import { useState } from "react";
import { Link, useNavigate} from "react-router-dom";
import { registerUser } from "../services/authApi";
import {
  User,
  Mail,
  Lock,
  UserPlus,
  Feather,
  Heart,
} from "lucide-react";

export const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [errors, setErrors] = useState({});
const navigate=useNavigate()
  const handleRegister = async (e) => {
    e.preventDefault();

    setErrors({});
    setSuccess("");
    setLoading(true);

    try {
      const data = await registerUser({
        name,
        email,
        password,
      });

      setSuccess("Account created successfully!");

      setName("");
      setEmail("");
      setPassword("");
     setTimeout(() => {
  navigate("/login");
}, 1500)

    } catch (error) {
      const fieldErrors = {};

      error.errors?.forEach((item) => {
        fieldErrors[item.field] = item.message;
      });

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
            Create Your Account
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Join DevPress and start your blogging journey
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleRegister} className="space-y-5">

          {/* Name */}
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Full Name
            </label>

            <div className="relative">
              <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: "" }));
                }}
                required
                className={`w-full rounded-xl border py-3.5 pl-12 pr-4 outline-none transition focus:ring-4 focus:ring-violet-100 ${
                  errors.name
                    ? "border-red-500"
                    : "border-slate-200 focus:border-violet-500"
                }`}
              />
            </div>

            {errors.name && (
              <p className="mt-1 text-sm text-red-500">
                {errors.name}
              </p>
            )}
          </div>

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
                  setErrors((prev) => ({ ...prev, email: "" }));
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
                placeholder="Create a strong password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setErrors((prev) => ({ ...prev, password: "" }));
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
            <UserPlus size={20} />
            {loading ? "Creating Account..." : "Register"}
          </button>
        </form>

        {/* Login Link */}
        <div className="mt-7 border-t border-slate-100 pt-6 text-center">
          <p className="text-sm text-slate-500">
            Already have an account?
          </p>

          <Link
            to="/login"
            className="mt-2 inline-block font-semibold text-violet-600 transition hover:text-violet-800"
          >
            Login Here →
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
