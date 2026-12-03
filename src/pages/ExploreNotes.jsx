import { useEffect, useMemo, useState } from "react";
import { Bookmark, ExternalLink, FileText, Search } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { addBookmark, getAllNotes } from "../services/notes";

export default function ExploreNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("");
  const [department, setDepartment] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAllNotes()
      .then((data) => { if (active) setNotes(data); })
      .catch((error) => {
        console.error(error);
        if (active) setMessage("Could not load notes. Please try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const departments = useMemo(
    () => [...new Set(notes.map((note) => note.department).filter(Boolean))].sort(),
    [notes]
  );

  const filteredNotes = notes.filter((note) => {
    const term = search.toLowerCase();
    const matchesSearch =
      note.title?.toLowerCase().includes(term) ||
      note.subject?.toLowerCase().includes(term) ||
      note.description?.toLowerCase().includes(term);
    return matchesSearch &&
      (!semester || String(note.semester) === semester) &&
      (!department || note.department === department);
  });

  async function handleBookmark(note) {
    try {
      await addBookmark(user.uid, note);
      setMessage("Note added to your bookmarks.");
    } catch (error) {
      console.error(error);
      setMessage("Could not save bookmark. Please try again.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">NOTES LIBRARY</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Explore Notes</h1>
        <p className="mt-2 text-slate-500">Search and discover study materials shared by students.</p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-[1fr_190px_190px]">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4">
          <Search size={19} className="text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, subject or description..." className="w-full py-3 outline-none" />
        </div>
        <select value={semester} onChange={(event) => setSemester(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-700 outline-none focus:border-indigo-500">
          <option value="">All semesters</option>
          {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={String(i + 1)}>Semester {i + 1}</option>)}
        </select>
        <select value={department} onChange={(event) => setDepartment(event.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-slate-700 outline-none focus:border-indigo-500">
          <option value="">All departments</option>
          {departments.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>

      {message && <p role="status" className="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-700">{message}</p>}

      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{loading ? "Loading..." : `${filteredNotes.length} note(s) found`}</p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">Loading notes...</div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileText className="mx-auto text-slate-300" size={40} />
          <h2 className="mt-3 font-semibold text-slate-800">No notes found</h2>
          <p className="mt-1 text-sm text-slate-500">Try changing your search or filters.</p>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note) => (
            <article key={note.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 flex items-start justify-between">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><FileText size={23} /></div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">Semester {note.semester}</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900">{note.title}</h2>
              <p className="mt-1 text-sm font-medium text-indigo-600">{note.subject}</p>
              <p className="mt-3 text-sm text-slate-500">Department: {note.department}</p>
              {note.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">{note.description}</p>}
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <a href={note.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
                  View PDF <ExternalLink size={15} />
                </a>
                <button type="button" onClick={() => handleBookmark(note)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  <Bookmark size={16} /> Save
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
