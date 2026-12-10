import { Mail, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#1f4f94]">ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-bold text-[#12274a]">My Profile</h1>
        <p className="mt-2 text-[#4b5f80]">Your signed-in account information.</p>
      </header>

      <section className="rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4 border-b border-[#e2e8f2] pb-6">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-[#e7eef9] text-[#1f4f94]">
            <UserRound size={30} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-[#12274a]">{user?.displayName || "Student"}</h2>
            <p className="text-sm text-[#4b5f80]">NotesBay member</p>
          </div>
        </div>

        <div className="space-y-5 pt-6">
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#63769a]">Name</p>
            <p className="font-medium text-[#1d3257]">{user?.displayName || "Not available"}</p>
          </div>
          <div>
            <p className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#63769a]">
              <Mail size={14} /> Email
            </p>
            <p className="font-medium text-[#1d3257]">{user?.email || "Not available"}</p>
          </div>
          <div>
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#63769a]">User ID</p>
            <p className="break-all font-mono text-sm text-[#4b5f80]">{user?.uid}</p>
          </div>
        </div>
      </section>
    </div>
  );
}
