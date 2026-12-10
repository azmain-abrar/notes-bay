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
        <p className="text-sm font-semibold uppercase tracking-wider text-[#8dbdff]">YOUR CONTRIBUTIONS</p>
        <h1 className="mt-2 text-3xl font-bold text-[#e5f0ff]">My Uploads</h1>
        <p className="mt-2 text-[#91afd2]">Manage the notes you have shared.</p>
      </header>
      {message && <p role="status" className="rounded-xl bg-[#17385e] px-4 py-3 text-sm text-[#a5ccff]">{message}</p>}
      {loading ? (
        <div className="rounded-2xl bg-[#102744] p-8 text-[#91afd2] shadow-sm">Loading your notes...</div>
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#315477] bg-[#102744] p-12 text-center">
          <FileText className="mx-auto text-[#7899bf]" size={40} />
          <h2 className="mt-3 font-semibold text-[#d7e8ff]">No uploads yet</h2>
          <p className="mt-1 text-sm text-[#91afd2]">Your published notes will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <article key={note.id} className="rounded-2xl border border-[#244568] bg-[#102744] p-5 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-xl bg-[#17385e] p-3 text-[#8dbdff]"><FileText size={22} /></div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-[#e5f0ff]">{note.title}</h2>
                  <p className="mt-1 text-sm text-[#91afd2]">{note.subject} · Semester {note.semester}</p>
                  <p className="mt-1 text-xs text-[#7899bf]">{note.department}</p>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-[#1a3556] pt-4">
                <a href={note.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[#8dbdff] hover:underline">
                  View PDF <ExternalLink size={15} />
                </a>
                <button type="button" onClick={() => handleDelete(note.id)} className="inline-flex items-center gap-2 text-sm font-semibold text-[#9bc8ff] hover:text-[#bddaff]">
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
