
import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { GraduationCap, Lock, Mail } from "lucide-react";

import {
  loginUser,
  registerUser,
  loginWithGoogle,
  resetPassword,
} from "../firebase/auth";

import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center campus-dark-bg text-[#1d3257]">
        Loading...
      </div>
    );
  }

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleForgotPassword() {
    const cleanEmail = email.trim();
    setError("");
    setInfo("");

    if (!cleanEmail) {
      setError("Enter your email address above, then click Forgot password.");
      return;
    }

    setLoading(true);
    try {
      await resetPassword(cleanEmail);
      setInfo(
        `If an account exists for ${cleanEmail}, a password reset link has been sent. Check your inbox and spam folder.`
      );
    } catch (err) {
      console.error("Password reset failed:", err);
      const messages = {
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/too-many-requests": "Too many attempts. Please wait a few minutes and try again.",
        "auth/network-request-failed": "Network error. Please try again.",
      };
      setError(messages[err.code] || "Could not send the reset email. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailAuth(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setInfo("");

    try {
      if (isRegister) {
        await registerUser(email.trim(), password);
      } else {
        await loginUser(email.trim(), password);
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Authentication failed:", err);

      const messages = {
        "auth/email-already-in-use": "This email is already registered.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password must contain at least 6 characters.",
        "auth/invalid-credential": "Incorrect email or password.",
        "auth/network-request-failed": "Network error. Please try again.",
        "auth/operation-not-allowed": "Email/Password sign-in is not enabled.",
      };

      setError(
        messages[err.code] || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setLoading(true);
    setError("");

    try {
      await loginWithGoogle();
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Google login failed:", err);
      setError("Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center campus-dark-bg px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#d5ddea] bg-[#ffffff] shadow-xl md:grid-cols-2">

        <section className="hidden flex-col justify-between bg-[#071a33] p-12 text-[#dceaff] md:flex">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#24558a] p-3">
              <GraduationCap size={29} />
            </div>
            <span className="text-2xl font-bold">NotesBay</span>
          </div>

          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-[#9bc8ff]">
              Your Learning Space
            </p>

            <h1 className="mt-4 text-4xl font-bold leading-tight">
              Your learning journey starts here.
            </h1>

            <p className="mt-5 max-w-sm leading-7 text-[#7899bf]">
              Explore study materials, share useful notes and keep your
              learning resources organized.
            </p>
          </div>

          <p className="text-sm text-[#91afd2]">
            Learn. Share. Grow.
          </p>
        </section>

        <section className="p-8 sm:p-12">

          <div className="mb-8 flex items-center gap-3 md:hidden">
            <div className="rounded-xl bg-[#1a3a6b] p-3 text-white">
              <GraduationCap size={27} />
            </div>
            <span className="text-2xl font-bold text-[#12274a]">
              NotesBay
            </span>
          </div>

          <h2 className="text-3xl font-bold text-[#12274a]">
            {isRegister ? "Create Account" : "Welcome back!"}
          </h2>

          <p className="mt-2 text-[#4b5f80]">
            {isRegister
              ? "Create your NotesBay account to get started."
              : "Sign in to continue to your account."}
          </p>

          <form onSubmit={handleEmailAuth} className="mt-8 space-y-5">

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#26406b]"
              >
                Email Address
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#d5ddea] px-4 transition focus-within:border-[#2f6bc0] focus-within:ring-4 focus-within:ring-[#d5ddea]">
                <Mail size={19} className="text-[#63769a]" />

                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="Enter your email"
                  required
                  className="auth-input w-full bg-transparent py-3.5 text-[#1d3257] outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#26406b]"
              >
                Password
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-[#d5ddea] px-4 transition focus-within:border-[#2f6bc0] focus-within:ring-4 focus-within:ring-[#d5ddea]">
                <Lock size={19} className="text-[#63769a]" />

                <input
                  id="password"
                  type="password"
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  minLength={6}
                  required
                  className="auth-input w-full bg-transparent py-3.5 text-[#1d3257] outline-none"
                />
              </div>

              {!isRegister && (
                <div className="mt-2 text-right">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={loading}
                    className="text-sm font-semibold text-[#1f4f94] hover:text-[#12356b] disabled:opacity-60"
                  >
                    Forgot password?
                  </button>
                </div>
              )}
            </div>

            {info && (
              <p role="status" className="rounded-xl bg-[#e7eef9] px-4 py-3 text-sm text-[#1d3257]">
                {info}
              </p>
            )}

            {error && (
              <p role="alert" className="text-sm text-[#1f4f94]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#1a3a6b] py-3.5 font-semibold text-white transition hover:bg-[#12294f] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : isRegister
                  ? "Create Account"
                  : "Sign In"}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-[#4b5f80]">
            {isRegister
              ? "Already have an account?"
              : "Don't have an account?"}

            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
                setInfo("");
              }}
              className="ml-2 font-semibold text-[#1f4f94] hover:text-[#12356b]"
            >
              {isRegister ? "Sign In" : "Create Account"}
            </button>
          </p>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-[#e2e8f2]" />
            <span className="text-xs font-medium text-[#63769a]">
              OR CONTINUE WITH
            </span>
            <div className="h-px flex-1 bg-[#e2e8f2]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#d5ddea] py-3.5 font-semibold text-[#26406b] transition hover:bg-[#eef3fa] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span className="text-xl font-bold text-[#1f4f94]">G</span>
            Continue with Google
          </button>

          <p className="mt-8 text-center text-xs text-[#63769a]">
            Secure authentication powered by Firebase.
          </p>

        </section>
      </div>
    </div>
  );
}
