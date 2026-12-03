import { Mail, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">My Profile</h1>
        <p className="mt-2 text-slate-500">Your signed-in account information.</p>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4 border-b border-slate-100 pb-6">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-indigo-50 text-indigo-600">
            {user?.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="h-full w-full object-cover" />
            ) : (
              <UserRound size={30} />
            )}
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">{user?.displayName || "Student"}</h2>
            <p className="text-sm text-slate-500">NotesBay member</p>
          </div>
        </div>

        <div className="space-y-5 pt-6">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Name</p>
            <p className="font-medium text-slate-800">{user?.displayName || "Not available"}</p>
          </div>
          <div>
            <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Mail size={14} /> Email
            </p>
            <p className="font-medium text-slate-800">{user?.email || "Not available"}</p>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">User ID</p>
            <p className="break-all font-mono text-sm text-slate-600">{user?.uid}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
