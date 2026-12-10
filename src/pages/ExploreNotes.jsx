import { useEffect, useMemo, useState } from "react";
import { ExternalLink, FileText, Search, Star } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getAllNotes, getUserRatings, rateNote } from "../services/notes";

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

  async function handleRating(note, rating) {
    if (!user?.uid || ratingInProgress) return;
    setRatingInProgress(note.id);
    setMessage("");
    try {
      const result = await rateNote(user.uid, note.id, rating);
      setUserRatings((current) => ({ ...current, [note.id]: rating }));
      setNotes((current) => current.map((item) => item.id === note.id
        ? { ...item, ratingTotal: result.ratingTotal, ratingCount: result.ratingCount }
        : item));
      setMessage("Your rating has been saved.");
    } catch (error) {
      console.error("Rating save failed:", error);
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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wider text-[#8dbdff]">NOTES LIBRARY</p>
        <h1 className="mt-2 text-3xl font-bold text-[#e5f0ff]">Explore Notes</h1>
        <p className="mt-2 text-[#91afd2]">Search and discover study materials shared by students.</p>
      </header>

      <div className="grid gap-3 rounded-2xl border border-[#244568] bg-[#102744] p-4 shadow-sm md:grid-cols-[1fr_190px_190px]">
        <div className="flex items-center gap-3 rounded-xl border border-[#244568] px-4">
          <Search size={19} className="text-[#7899bf]" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search title, subject or description..." className="search-input w-full bg-transparent py-3 outline-none" />
        </div>
        <select value={semester} onChange={(event) => setSemester(event.target.value)} className="rounded-xl border border-[#244568] bg-[#102744] px-3 py-3 text-[#c9ddf7] outline-none focus:border-[#78b5ff]">
          <option value="">All semesters</option>
          {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={String(i + 1)}>Semester {i + 1}</option>)}
        </select>
        <select value={department} onChange={(event) => setDepartment(event.target.value)} className="rounded-xl border border-[#244568] bg-[#102744] px-3 py-3 text-[#c9ddf7] outline-none focus:border-[#78b5ff]">
          <option value="">All departments</option>
          {departments.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>

      {message && <p role="status" className="rounded-xl bg-[#17385e] px-4 py-3 text-sm text-[#a5ccff]">{message}</p>}

      <div className="flex items-center justify-between">
        <p className="text-sm text-[#91afd2]">{loading ? "Loading..." : `${filteredNotes.length} note(s) found`}</p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[#244568] bg-[#102744] p-8 text-center text-[#91afd2]">Loading notes...</div>
      ) : filteredNotes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#315477] bg-[#102744] p-12 text-center">
          <FileText className="mx-auto text-[#7899bf]" size={40} />
          <h2 className="mt-3 font-semibold text-[#d7e8ff]">No notes found</h2>
          <p className="mt-1 text-sm text-[#91afd2]">Try changing your search or filters.</p>
        </div>
      ) : (
        <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredNotes.map((note) => (
            <article key={note.id} className="flex flex-col rounded-2xl border border-[#244568] bg-[#102744] p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
              <div className="mb-4 flex items-start justify-between">
                <div className="rounded-xl bg-[#17385e] p-3 text-[#8dbdff]"><FileText size={23} /></div>
                <span className="rounded-full bg-[#0b203b] px-3 py-1 text-xs font-medium text-[#aec7e5]">Semester {note.semester}</span>
              </div>
              <h2 className="text-lg font-bold text-[#e5f0ff]">{note.title}</h2>
              <p className="mt-1 text-sm font-medium text-[#8dbdff]">{note.subject}</p>
              <p className="mt-3 text-sm text-[#91afd2]">Department: {note.department}</p>
              <div className="mt-4 rounded-xl border border-[#244568] bg-[#0b203b] p-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#aec7e5]">Rate this note</span>
                  <span className="text-xs text-[#7899bf]">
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
                        disabled={ratingInProgress === note.id}
                        aria-label={`${rating} star${rating === 1 ? "" : "s"}`}
                        aria-pressed={userRatings[note.id] === rating}
                        className="rounded-md p-1 text-[#8dbdff] transition hover:bg-[#17385e] disabled:cursor-wait disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8dbdff]"
                      >
                        <Star size={20} fill={selected ? "currentColor" : "none"} />
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-xs text-[#7899bf]">{userRatings[note.id] ? `Your rating: ${userRatings[note.id]} / 5` : "Choose 1–5 stars"}</p>
              </div>
              {note.description && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#aec7e5]">{note.description}</p>}
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <a href={note.pdfUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-[#24558a] px-4 py-2.5 text-sm font-semibold text-[#dceaff] hover:bg-[#1d4775]">
                  View PDF <ExternalLink size={15} />
                </a>
              </div>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
