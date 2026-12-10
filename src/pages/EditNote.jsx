import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Link as LinkIcon, Pencil } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getNote, updateNote } from "../services/notes";

export default function EditNote() {
  const { noteId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | forbidden | missing
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    getNote(noteId)
      .then((note) => {
        if (!active) return;
        if (!note) return setStatus("missing");
        if (note.uploaderId !== user?.uid) return setStatus("forbidden");
        setForm({
          title: note.title || "",
          subject: note.subject || "",
          department: note.department || "",
          semester: String(note.semester || ""),
          description: note.description || "",
          pdfUrl: note.pdfUrl || "",
        });
        setStatus("ready");
      })
      .catch((error) => {
        console.error(error);
        if (active) setStatus("missing");
      });
    return () => { active = false; };
  }, [noteId, user?.uid]);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!/^https:\/\/.+/i.test(form.pdfUrl.trim())) {
      return setMessage("Please enter a valid HTTPS sharing link.");
    }
    try {
      setSaving(true);
      setMessage("");
      await updateNote(noteId, {
        title: form.title.trim(),
        subject: form.subject.trim(),
        department: form.department.trim(),
        semester: form.semester,
        description: form.description.trim(),
        pdfUrl: form.pdfUrl.trim(),
      });
      navigate("/my-uploads", { replace: true });
    } catch (error) {
      console.error("Note update failed:", error);
      setMessage(
        error?.code === "permission-denied"
          ? "Firebase blocked this edit. Publish the latest firestore.rules in Firebase Console, then try again."
          : "Could not save your changes. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  const inputClass = "w-full rounded-xl border border-[#d5ddea] bg-[#ffffff] px-4 py-3 text-[#1d3257] outline-none transition placeholder:text-[#63769a] focus:border-[#2f6bc0] focus:ring-4 focus:ring-[#d5ddea]";

  if (status === "loading") {
    return <div className="mx-auto max-w-3xl rounded-2xl bg-[#ffffff] p-8 text-[#4b5f80] shadow-sm">Loading note...</div>;
  }

  if (status !== "ready") {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-8 shadow-sm">
        <h1 className="text-xl font-bold text-[#12274a]">
          {status === "forbidden" ? "You can only edit your own notes" : "Note not found"}
        </h1>
        <Link to="/my-uploads" className="mt-4 inline-block font-semibold text-[#1f4f94] hover:underline">Back to My Uploads</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#1f4f94]">MANAGE</p>
        <h1 className="mt-2 text-3xl font-bold text-[#12274a]">Edit Note</h1>
        <p className="mt-2 text-[#4b5f80]">Update the details of your shared note.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-[#e2e8f2] pb-5">
          <div className="rounded-xl bg-[#e7eef9] p-3 text-[#1f4f94]"><Pencil size={24} /></div>
          <h2 className="font-bold text-[#12274a]">Note Information</h2>
        </div>

        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-semibold text-[#26406b]">Note Title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} required className={inputClass} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="subject" className="mb-2 block text-sm font-semibold text-[#26406b]">Subject</label>
            <input id="subject" name="subject" value={form.subject} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label htmlFor="department" className="mb-2 block text-sm font-semibold text-[#26406b]">Department</label>
            <input id="department" name="department" value={form.department} onChange={handleChange} required className={inputClass} />
          </div>
        </div>

        <div>
          <label htmlFor="semester" className="mb-2 block text-sm font-semibold text-[#26406b]">Semester</label>
          <select id="semester" name="semester" value={form.semester} onChange={handleChange} required className={inputClass}>
            <option value="">Select semester</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={String(i + 1)}>Semester {i + 1}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="mb-2 block text-sm font-semibold text-[#26406b]">Description <span className="font-normal text-[#63769a]">(Optional)</span></label>
          <textarea id="description" name="description" value={form.description} onChange={handleChange} rows={4} className={inputClass} />
        </div>

        <div>
          <label htmlFor="pdfUrl" className="mb-2 block text-sm font-semibold text-[#26406b]">PDF Sharing Link</label>
          <div className="relative">
            <LinkIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#63769a]" />
            <input id="pdfUrl" type="url" name="pdfUrl" value={form.pdfUrl} onChange={handleChange} required className={`${inputClass} pl-11`} />
          </div>
        </div>

        {message && <p role="alert" className="rounded-xl bg-[#e7eef9] px-4 py-3 text-sm text-[#12356b]">{message}</p>}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button type="submit" disabled={saving} className="flex-1 rounded-xl bg-[#1a3a6b] px-5 py-3.5 font-semibold text-white transition hover:bg-[#12294f] disabled:cursor-not-allowed disabled:opacity-60">
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <Link to="/my-uploads" className="rounded-xl border border-[#b9c6da] px-5 py-3.5 text-center font-semibold text-[#26406b] hover:bg-[#eef3fa]">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
