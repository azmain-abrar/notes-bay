import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, FileText, Pencil, Trash2 } from "lucide-react";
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
        <p className="text-sm font-semibold uppercase tracking-wider text-[#1f4f94]">YOUR CONTRIBUTIONS</p>
        <h1 className="mt-2 text-3xl font-bold text-[#12274a]">My Uploads</h1>
        <p className="mt-2 text-[#4b5f80]">Manage the notes you have shared.</p>
      </header>
      {message && <p role="status" className="rounded-xl bg-[#e7eef9] px-4 py-3 text-sm text-[#1f4f94]">{message}</p>}
      {loading ? (
        <div className="rounded-2xl bg-[#ffffff] p-8 text-[#4b5f80] shadow-sm">Loading your notes...</div>
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#b9c6da] bg-[#ffffff] p-12 text-center">
          <FileText className="mx-auto text-[#63769a]" size={40} />
          <h2 className="mt-3 font-semibold text-[#1d3257]">No uploads yet</h2>
          <p className="mt-1 text-sm text-[#4b5f80]">Your published notes will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <article key={note.id} className="rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#e7eef9] p-3 text-[#1f4f94]"><FileText size={22} /></div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-[#12274a]">{note.title}</h2>
                  <p className="mt-1 text-sm text-[#4b5f80]">{note.subject} · Semester {note.semester}</p>
                  <p className="mt-1 text-xs text-[#63769a]">{note.department}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#e2e8f2] pt-4">
                <a href={note.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4f94] hover:underline">
                  View PDF <ExternalLink size={15} />
                </a>
                <div className="flex items-center gap-4">
                  <Link to={`/edit/${note.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4f94] hover:text-[#12356b]">
                    <Pencil size={16} /> Edit
                  </Link>
                  <button type="button" onClick={() => handleDelete(note.id)} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4f94] hover:text-[#12356b]">
                  <Trash2 size={16} /> Delete
                </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
