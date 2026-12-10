import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FileUp, Link as LinkIcon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { addNote } from "../services/notes";

const initialForm = {
  title: "",
  subject: "",
  department: "",
  semester: "",
  description: "",
  pdfUrl: "",
};

export default function UploadNote() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!user) return setMessage("Please sign in first.");
    if (!/^https:\/\/.+/i.test(form.pdfUrl.trim())) {
      return setMessage("Please enter a valid HTTPS sharing link.");
    }

    try {
      setLoading(true);
      setMessage("");
      await addNote({
        ...form,
        title: form.title.trim(),
        subject: form.subject.trim(),
        department: form.department.trim(),
        pdfUrl: form.pdfUrl.trim(),
        uploaderId: user.uid,
        uploaderName: user.displayName || user.email || "Student",
      });
      navigate("/my-uploads", { replace: true });
    } catch (error) {
      console.error("Note upload failed:", error);
      setMessage("Could not save the note. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-xl border border-[#d5ddea] bg-[#ffffff] px-4 py-3 text-[#1d3257] outline-none transition placeholder:text-[#63769a] focus:border-[#2f6bc0] focus:ring-4 focus:ring-[#d5ddea]";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-[#1f4f94]">CONTRIBUTE</p>
        <h1 className="mt-2 text-3xl font-bold text-[#12274a]">Upload Notes</h1>
        <p className="mt-2 text-[#4b5f80]">Share your study materials with other students.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-[#d5ddea] bg-[#ffffff] p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-[#e2e8f2] pb-5">
          <div className="rounded-xl bg-[#e7eef9] p-3 text-[#1f4f94]"><FileUp size={24} /></div>
          <div>
            <h2 className="font-bold text-[#12274a]">Note Information</h2>
            <p className="text-sm text-[#4b5f80]">Enter details about your study material.</p>
          </div>
        </div>

        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-semibold text-[#26406b]">Note Title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Data Structures - Linked List" required className={inputClass} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="subject" className="mb-2 block text-sm font-semibold text-[#26406b]">Subject</label>
            <input id="subject" name="subject" value={form.subject} onChange={handleChange} placeholder="Enter subject name" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="department" className="mb-2 block text-sm font-semibold text-[#26406b]">Department</label>
            <input id="department" name="department" value={form.department} onChange={handleChange} placeholder="e.g. CSE" required className={inputClass} />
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
          <textarea id="description" name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Write a short description about these notes..." className={inputClass} />
        </div>

        <div>
          <label htmlFor="pdfUrl" className="mb-2 block text-sm font-semibold text-[#26406b]">PDF Sharing Link</label>
          <div className="relative">
            <LinkIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#63769a]" />
            <input id="pdfUrl" type="url" name="pdfUrl" value={form.pdfUrl} onChange={handleChange} placeholder="Paste your Google Drive sharing link" required className={`${inputClass} pl-11`} />
          </div>
          <p className="mt-2 text-xs leading-5 text-[#4b5f80]">
            Upload your PDF to Google Drive, set its access to anyone with the link, then paste the sharing link here. NotesBay stores the link; it does not upload the PDF file itself.
          </p>
        </div>

        {message && <p role="alert" className="rounded-xl bg-[#e7eef9] px-4 py-3 text-sm text-[#12356b]">{message}</p>}

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#1a3a6b] px-5 py-3.5 font-semibold text-white transition hover:bg-[#12294f] disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Saving note..." : "Publish Note"}
        </button>
      </form>
    </div>
  );
}
