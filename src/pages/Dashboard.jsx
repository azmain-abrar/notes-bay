import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  FileText,
  FolderOpen,
  GraduationCap,
  Pencil,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getAllNotes, getMyNotes, removeNote } from "../services/notes";

export default function Dashboard() {
  const { user } = useAuth();
  const [totalNotes, setTotalNotes] = useState(0);
  const [myUploads, setMyUploads] = useState(0);
  const [recentNotes, setRecentNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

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

  async function handleDelete(note) {
    if (!window.confirm("Delete this note? This cannot be undone.")) return;
    try {
      await removeNote(note.id);
      setRecentNotes((current) => current.filter((item) => item.id !== note.id));
      setTotalNotes((count) => Math.max(0, count - 1));
      setMyUploads((count) => Math.max(0, count - 1));
      setMessage("Note deleted.");
    } catch (error) {
      console.error("Note delete failed:", error);
      setMessage("Could not delete this note.");
    }
  }

  const firstName = user?.displayName?.split(" ")[0] || "Student";
  const actions = [
    { title: "Explore Notes", description: "Find useful study materials", path: "/explore", icon: Search, color: "bg-[#e7eef9] text-[#1f4f94]" },
    { title: "Upload Notes", description: "Share your study materials", path: "/upload", icon: Upload, color: "bg-[#e7eef9] text-[#1f4f94]" },
    { title: "My Uploads", description: "Manage your uploaded notes", path: "/my-uploads", icon: FolderOpen, color: "bg-[#e7eef9] text-[#1f4f94]" },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <section className="flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#0f2a4d] to-[#1c3f73] border-b-4 border-[#c9a24a] p-7 text-[#dceaff] shadow-lg sm:flex-row sm:items-center sm:p-9">
        <div>
          <p className="text-sm font-semibold tracking-wider text-[#c2dcfa]">YOUR LEARNING SPACE</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Welcome back, {firstName}!</h1>
          <p className="mt-3 text-sm text-[#c2dcfa] sm:text-base">
            Discover, share and organize your study materials.
          </p>
        </div>
        <div className="hidden rounded-2xl bg-[#102744]/15 p-5 sm:block">
          <GraduationCap size={55} />
        </div>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-[#1d3257]">Overview</h2>
          <p className="mt-1 text-sm text-[#4b5f80]">Your NotesBay activity at a glance.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {[
            { title: "Available Notes", value: totalNotes, icon: BookOpen, color: "bg-[#e7eef9] text-[#1f4f94]" },
            { title: "My Uploads", value: myUploads, icon: Upload, color: "bg-[#e7eef9] text-[#1f4f94]" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-[#4b5f80]">{item.title}</p>
                    <h3 className="mt-3 text-3xl font-bold text-[#12274a]">{loading ? "..." : item.value}</h3>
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
          <h2 className="text-xl font-bold text-[#1d3257]">Quick Actions</h2>
          <p className="mt-1 text-sm text-[#4b5f80]">What would you like to do today?</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} to={action.path} className="group rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-5 shadow-sm transition hover:-translate-y-1 hover:border-[#7f9bc4] hover:shadow-md">
                <div className={`mb-4 inline-flex rounded-xl p-3 ${action.color}`}><Icon size={23} /></div>
                <h3 className="font-bold text-[#1d3257]">{action.title}</h3>
                <p className="mt-2 text-sm text-[#4b5f80]">{action.description}</p>
                <div className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#1f4f94]">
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
            <h2 className="text-xl font-bold text-[#1d3257]">Recently Added Notes</h2>
            <p className="mt-1 text-sm text-[#4b5f80]">Latest study materials from students.</p>
          </div>
          <Link to="/explore" className="flex shrink-0 items-center gap-1 text-sm font-semibold text-[#1f4f94] hover:text-[#12356b]">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        {message && <p role="status" className="mb-3 rounded-xl bg-[#e7eef9] px-4 py-3 text-sm text-[#12356b]">{message}</p>}
        <div className="overflow-hidden rounded-2xl border border-[#d5ddea] bg-[#ffffff] shadow-sm">
          {loading ? (
            <p className="p-6 text-sm text-[#4b5f80]">Loading notes...</p>
          ) : recentNotes.length === 0 ? (
            <div className="p-10 text-center">
              <FileText className="mx-auto text-[#63769a]" size={38} />
              <p className="mt-3 font-semibold text-[#26406b]">No notes available yet</p>
              <p className="mt-1 text-sm text-[#4b5f80]">Be the first to share your study materials.</p>
              <Link to="/upload" className="mt-4 inline-block rounded-lg bg-[#1a3a6b] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#12294f]">
                Upload Notes
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentNotes.map((note) => (
                <div key={note.id} className="flex items-center justify-between gap-4 p-5 transition hover:bg-[#eef3fa]">
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="rounded-xl bg-[#e7eef9] p-3 text-[#1f4f94]"><FileText size={22} /></div>
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold text-[#1d3257]">{note.title}</h3>
                      <p className="mt-1 text-sm text-[#4b5f80]">{note.subject} · Semester {note.semester}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-4">
                    <Link to="/explore" className="text-sm font-semibold text-[#1f4f94] hover:underline">View</Link>
                    {note.uploaderId === user?.uid && (
                      <>
                        <Link to={`/edit/${note.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[#1f4f94] hover:underline">
                          <Pencil size={14} /> Edit
                        </Link>
                        <button type="button" onClick={() => handleDelete(note)} className="inline-flex items-center gap-1 text-sm font-semibold text-[#1f4f94] hover:underline">
                          <Trash2 size={14} /> Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
