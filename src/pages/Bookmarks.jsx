import { useCallback, useEffect, useState } from "react";
import { Bookmark, ExternalLink, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getBookmarks, removeBookmark } from "../services/notes";

export default function Bookmarks() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookmarks = useCallback(async () => {
    const data = await getBookmarks(user.uid);
    setNotes(data);
  }, [user.uid]);

  useEffect(() => {
    loadBookmarks().catch(console.error).finally(() => setLoading(false));
  }, [loadBookmarks]);

  async function handleRemove(id) {
    try {
      await removeBookmark(user.uid, id);
      await loadBookmarks();
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#1f4f94]">SAVED MATERIALS</p>
        <h1 className="mt-2 text-3xl font-bold text-[#12274a]">My Bookmarks</h1>
        <p className="mt-2 text-[#4b5f80]">Notes you have saved for later.</p>
      </header>
      {loading ? (
        <div className="rounded-2xl bg-[#ffffff] p-8 text-[#4b5f80] shadow-sm">Loading bookmarks...</div>
      ) : notes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#b9c6da] bg-[#ffffff] p-12 text-center">
          <Bookmark className="mx-auto text-[#63769a]" size={40} />
          <h2 className="mt-3 font-semibold text-[#1d3257]">No bookmarks yet</h2>
          <p className="mt-1 text-sm text-[#4b5f80]">Save notes from Explore Notes to find them here.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {notes.map((note) => (
            <article key={note.id} className="rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-5 shadow-sm">
              <h2 className="font-bold text-[#12274a]">{note.title}</h2>
              <p className="mt-1 text-sm text-[#4b5f80]">{note.subject} · Semester {note.semester}</p>
              <div className="mt-5 flex items-center justify-between border-t border-[#e2e8f2] pt-4">
                <a href={note.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4f94] hover:underline">
                  View PDF <ExternalLink size={15} />
                </a>
                <button type="button" onClick={() => handleRemove(note.id)} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1f4f94]">
                  <Trash2 size={16} /> Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
