import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderOpen,
  GraduationCap,
  Search,
  Upload,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getAllNotes, getMyNotes } from "../services/notes";

export default function Dashboard() {
  const { user } = useAuth();
  const [totalNotes, setTotalNotes] = useState(0);
  const [myUploads, setMyUploads] = useState(0);
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      try {
        const [allNotes, ownNotes] = await Promise.all([
          getAllNotes(),
          getMyNotes(user.uid),
        ]);
        if (!active) return;
        setTotalNotes(allNotes.length);
        setMyUploads(ownNotes.length);
        setRecentNotes(allNotes.slice(0, 4));
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        if (active) setLoading(false);
      }
    }
    if (user) loadDashboard();
    return () => { active = false; };
  }, [user]);

  const firstName = user?.displayName?.split(" ")[0] || "Student";
  const actions = [
    { title: "Explore Notes", description: "Find useful study materials", path: "/explore", icon: Search, color: "bg-indigo-50 text-indigo-600" },
    { title: "Upload Notes", description: "Share your study materials", path: "/upload", icon: Upload, color: "bg-blue-50 text-blue-600" },
    { title: "My Uploads", description: "Manage your uploaded notes", path: "/my-uploads", icon: FolderOpen, color: "bg-emerald-50 text-emerald-600" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-indigo-700 to-blue-600 p-7 text-white shadow-lg sm:flex-row sm:items-center sm:p-9">
        <div>
          <p className="text-sm font-semibold tracking-wider text-indigo-100">YOUR LEARNING SPACE</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Welcome back, {firstName}!</h1>
          <p className="mt-3 text-sm text-indigo-100 sm:text-base">
            Discover, share and organize your study materials.
          </p>
        </div>
        <div className="hidden rounded-2xl bg-white/15 p-5 sm:block">
          <GraduationCap size={55} />
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-800">Overview</h2>
          <p className="mt-1 text-sm text-slate-500">Your NotesBay activity at a glance.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            { title: "Available Notes", value: totalNotes, icon: BookOpen, color: "bg-indigo-50 text-indigo-600" },
            { title: "My Uploads", value: myUploads, icon: Upload, color: "bg-emerald-50 text-emerald-600" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">{item.title}</p>
                    <h3 className="mt-3 text-3xl font-bold text-slate-900">{loading ? "..." : item.value}</h3>
                  </div>
                  <div className={`rounded-xl p-4 ${item.color}`}><Icon size={25} /></div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-800">Quick Actions</h2>
          <p className="mt-1 text-sm text-slate-500">What would you like to do today?</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} to={action.path} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md">
                <div className={`mb-4 inline-flex rounded-xl p-3 ${action.color}`}><Icon size={23} /></div>
                <h3 className="font-bold text-slate-800">{action.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{action.description}</p>
                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-indigo-600">
                  Open <ArrowRight size={16} className="transition group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Recently Added Notes</h2>
            <p className="mt-1 text-sm text-slate-500">Latest study materials from students.</p>
          </div>
          <Link to="/explore" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-800">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <p className="p-6 text-sm text-slate-500">Loading notes...</p>
          ) : recentNotes.length === 0 ? (
            <div className="p-10 text-center">
              <FileText className="mx-auto text-slate-300" size={38} />
              <p className="mt-3 font-semibold text-slate-700">No notes available yet</p>
              <p className="mt-1 text-sm text-slate-500">Be the first to share your study materials.</p>
              <Link to="/upload" className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
                Upload Notes
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentNotes.map((note) => (
                <div key={note.id} className="flex items-center justify-between gap-4 p-5 transition hover:bg-slate-50">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><FileText size={22} /></div>
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-slate-800">{note.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{note.subject} · Semester {note.semester}</p>
                    </div>
                  </div>
                  <Link to="/explore" className="shrink-0 text-sm font-semibold text-indigo-600 hover:underline">View</Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
