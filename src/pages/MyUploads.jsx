import { useCallback, useEffect, useState } from "react";
import { ExternalLink, FileText, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getMyNotes, removeNote } from "../services/notes";

export default function MyUploads() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadNotes = useCallback(async () => {
    const data = await getMyNotes(user.uid);
    setNotes(data);
  }, [user.uid]);

  useEffect(() => {
    loadNotes()
      .catch((error) => {
        console.error(error);
        setMessage("Could not load your uploads.");
      })
      .finally(() => setLoading(false));
  }, [loadNotes]);

  async function handleDelete(id) {
    if (!window.confirm("Delete this note?")) return;
    try {
      await removeNote(id);
      await loadNotes();
      setMessage("Note deleted.");
    } catch (error) {
      console.error(error);
      setMessage("Could not delete this note.");
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">YOUR CONTRIBUTIONS</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">My Uploads</h1>
        <p className="mt-2 text-slate-500">Manage the notes you have shared.</p>
      </header>
      {message && <p role="status" className="rounded-xl bg-indigo-50 px-4 py-3 text-sm text-indigo-700">{message}</p>}
      {loading ? (
        <div className="rounded-2xl bg-white p-8 text-slate-500 shadow-sm">Loading your notes...</div>
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <FileText className="mx-auto text-slate-300" size={40} />
          <h2 className="mt-3 font-semibold text-slate-800">No uploads yet</h2>
          <p className="mt-1 text-sm text-slate-500">Your published notes will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <article key={note.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><FileText size={22} /></div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-slate-900">{note.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">{note.subject} · Semester {note.semester}</p>
                  <p className="mt-1 text-xs text-slate-400">{note.department}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <a href={note.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:underline">
                  View PDF <ExternalLink size={15} />
                </a>
                <button type="button" onClick={() => handleDelete(note.id)} className="inline-flex items-center gap-2 text-sm font-semibold text-red-600 hover:text-red-700">
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
