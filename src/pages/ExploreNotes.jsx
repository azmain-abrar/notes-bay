import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, FileText, Pencil, Search, Star, Trash2, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getAllNotes, getUserRatings, rateNote, removeNote, removeRating } from "../services/notes";

export default function ExploreNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("");
  const [department, setDepartment] = useState("");
  const [message, setMessage] = useState("");
  const [userRatings, setUserRatings] = useState({});
  const [ratingInProgress, setRatingInProgress] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getAllNotes()
      .then(async (data) => {
        if (!active) return;
        setNotes(data);
        if (user?.uid && data.length) {
          const ratings = await getUserRatings(user.uid, data.map((note) => note.id));
          if (active) setUserRatings(ratings);
        }
      })
      .catch((error) => {
        console.error(error);
        if (active) setMessage("Could not load notes. Please try again.");
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user?.uid]);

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

  // Update a note's rating instantly in the UI, then sync with Firebase in the background.
  // If Firebase rejects it, the previous values are restored.
  function applyRatingLocally(noteId, newRating, ratingTotal, ratingCount) {
    setUserRatings((current) => ({ ...current, [noteId]: newRating }));
    setNotes((current) => current.map((item) => item.id === noteId
      ? { ...item, ratingTotal, ratingCount }
      : item));
  }

  async function handleRating(note, rating) {
    if (!user?.uid || ratingInProgress === note.id) return;
    const previous = Number(userRatings[note.id] || 0);
    if (previous === rating) return;

    const oldTotal = Number(note.ratingTotal || 0);
    const oldCount = Number(note.ratingCount || 0);

    setRatingInProgress(note.id);
    setMessage("");
    // Optimistic update: stars and average change immediately.
    applyRatingLocally(note.id, rating, oldTotal - previous + rating, oldCount + (previous ? 0 : 1));

    try {
      const result = await rateNote(user.uid, note.id, rating);
      applyRatingLocally(note.id, rating, result.ratingTotal, result.ratingCount);
      setMessage("Your rating has been saved.");
    } catch (error) {
      console.error("Rating save failed:", error);
      applyRatingLocally(note.id, previous, oldTotal, oldCount);
      if (error?.code === "permission-denied") {
        setMessage("Firebase blocked this rating. Publish the project's firestore.rules in Firebase Console, then try again.");
      } else if (error?.code === "unauthenticated") {
        setMessage("Please log in before rating a note.");
      } else {
        setMessage(`Could not save your rating${error?.code ? ` (${error.code})` : ""}. Please try again.`);
      }
    } finally {
      setRatingInProgress("");
    }
  }

  async function handleRemoveRating(note) {
    const previous = Number(userRatings[note.id] || 0);
    if (!user?.uid || ratingInProgress === note.id || !previous) return;

    const oldTotal = Number(note.ratingTotal || 0);
    const oldCount = Number(note.ratingCount || 0);

    setRatingInProgress(note.id);
    setMessage("");
    applyRatingLocally(note.id, 0, Math.max(0, oldTotal - previous), Math.max(0, oldCount - 1));

    try {
      const result = await removeRating(user.uid, note.id);
      applyRatingLocally(note.id, 0, result.ratingTotal, result.ratingCount);
      setMessage("Your rating has been removed.");
    } catch (error) {
      console.error("Rating remove failed:", error);
      applyRatingLocally(note.id, previous, oldTotal, oldCount);
      if (error?.code === "permission-denied") {
        setMessage("Firebase blocked this action. Publish the latest firestore.rules in Firebase Console, then try again.");
      } else {
        setMessage(`Could not remove your rating${error?.code ? ` (${error.code})` : ""}. Please try again.`);
      }
    } finally {
      setRatingInProgress("");
    }
  }

  async function handleDeleteNote(note) {
    // Only the uploader may delete (also enforced by firestore.rules).
    if (!user?.uid || note.uploaderId !== user.uid) return;
    if (!window.confirm("Delete this note? This cannot be undone.")) return;
    try {
      await removeNote(note.id);
      setNotes((current) => current.filter((item) => item.id !== note.id));
      setMessage("Note deleted.");
    } catch (error) {
      console.error("Note delete failed:", error);
      setMessage("Could not delete this note.");
    }
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#1f4f94]">NOTES LIBRARY</p>
        <h1 className="mt-2 text-3xl font-bold text-[#12274a]">Explore Notes</h1>
        <p className="mt-2 text-[#4b5f80]">Search and discover study materials shared by students.</p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-4 shadow-sm md:grid-cols-[1fr_190px_190px]">
        <div className="flex items-center gap-3 rounded-xl border border-[#d5ddea] px-4">
          <Search size={19} className="text-[#63769a]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, subject or description..." className="search-input w-full bg-transparent py-3 outline-none" />
        </div>
        <select value={semester} onChange={(event) => setSemester(event.target.value)} className="rounded-xl border border-[#d5ddea] bg-[#ffffff] px-3 py-3 text-[#26406b] outline-none focus:border-[#2f6bc0]">
          <option value="">All semesters</option>
          {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={String(i + 1)}>Semester {i + 1}</option>)}
        </select>
        <select value={department} onChange={(event) => setDepartment(event.target.value)} className="rounded-xl border border-[#d5ddea] bg-[#ffffff] px-3 py-3 text-[#26406b] outline-none focus:border-[#2f6bc0]">
          <option value="">All departments</option>
          {departments.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>

      {message && <p role="status" className="rounded-xl bg-[#e7eef9] px-4 py-3 text-sm text-[#1f4f94]">{message}</p>}

      <div className="flex items-center justify-between">
        <p className="text-sm text-[#4b5f80]">{loading ? "Loading..." : `${filteredNotes.length} note(s) found`}</p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-8 text-center text-[#4b5f80]">Loading notes...</div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#b9c6da] bg-[#ffffff] p-12 text-center">
          <FileText className="mx-auto text-[#63769a]" size={40} />
          <h2 className="mt-3 font-semibold text-[#1d3257]">No notes found</h2>
          <p className="mt-1 text-sm text-[#4b5f80]">Try changing your search or filters.</p>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note) => (
            <article key={note.id} className="flex flex-col rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 flex items-start justify-between">
                <div className="rounded-xl bg-[#e7eef9] p-3 text-[#1f4f94]"><FileText size={23} /></div>
                <span className="rounded-full bg-[#f4f7fb] px-3 py-1 text-xs font-medium text-[#4b5f80]">Semester {note.semester}</span>
              </div>
              <h2 className="text-lg font-bold text-[#12274a]">{note.title}</h2>
              <p className="mt-1 text-sm font-medium text-[#1f4f94]">{note.subject}</p>
              <p className="mt-3 text-sm text-[#4b5f80]">Department: {note.department}</p>
              <div className="mt-4 rounded-xl border border-[#d5ddea] bg-[#f4f7fb] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#4b5f80]">Rate this note</span>
                  <span className="text-xs text-[#63769a]">
                    {Number(note.ratingCount || 0) > 0
                      ? `${(Number(note.ratingTotal || 0) / Number(note.ratingCount)).toFixed(1)} / 5 (${note.ratingCount})`
                      : "No ratings yet"}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1" role="group" aria-label={`Rate ${note.title} from 1 to 5 stars`}>
                  {[1, 2, 3, 4, 5].map((rating) => {
                    const selected = Number(userRatings[note.id] || 0) >= rating;
                    return (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => handleRating(note, rating)}
                        aria-label={`${rating} star${rating === 1 ? "" : "s"}`}
                        aria-pressed={userRatings[note.id] === rating}
                        className="rounded-md p-1 text-[#1f4f94] transition hover:bg-[#e7eef9] disabled:cursor-wait disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1f4f94]"
                      >
                        <Star size={20} fill={selected ? "currentColor" : "none"} />
                      </button>
                    );
                  })}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="text-xs text-[#63769a]">{userRatings[note.id] ? `Your rating: ${userRatings[note.id]} / 5` : "Choose 1–5 stars"}</p>
                  {userRatings[note.id] > 0 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRating(note)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#1f4f94] hover:text-[#12356b] disabled:cursor-wait disabled:opacity-50"
                    >
                      <X size={13} /> Remove rating
                    </button>
                  )}
                </div>
              </div>
              {note.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#4b5f80]">{note.description}</p>}
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <a href={note.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#1a3a6b] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#12294f]">
                  View PDF <ExternalLink size={15} />
                </a>
                {user?.uid && note.uploaderId === user.uid && (
                  <Link to={`/edit/${note.id}`} className="inline-flex items-center gap-2 rounded-lg border border-[#b9c6da] px-4 py-2.5 text-sm font-semibold text-[#1f4f94] hover:bg-[#e7eef9]">
                    <Pencil size={15} /> Edit
                  </Link>
                )}
                {user?.uid && note.uploaderId === user.uid && (
                  <button type="button" onClick={() => handleDeleteNote(note)} className="inline-flex items-center gap-2 rounded-lg border border-[#b9c6da] px-4 py-2.5 text-sm font-semibold text-[#1f4f94] hover:bg-[#e7eef9]">
                    <Trash2 size={15} /> Delete
                  </button>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
