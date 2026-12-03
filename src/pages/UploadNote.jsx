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

  const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50";

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-wider text-indigo-600">CONTRIBUTE</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Upload Notes</h1>
        <p className="mt-2 text-slate-500">Share your study materials with other students.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><FileUp size={24} /></div>
          <div>
            <h2 className="font-bold text-slate-900">Note Information</h2>
            <p className="text-sm text-slate-500">Enter details about your study material.</p>
          </div>
        </div>

        <div>
          <label htmlFor="title" className="mb-2 block text-sm font-semibold text-slate-700">Note Title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} placeholder="e.g. Data Structures - Linked List" required className={inputClass} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="subject" className="mb-2 block text-sm font-semibold text-slate-700">Subject</label>
            <input id="subject" name="subject" value={form.subject} onChange={handleChange} placeholder="Enter subject name" required className={inputClass} />
          </div>
          <div>
            <label htmlFor="department" className="mb-2 block text-sm font-semibold text-slate-700">Department</label>
            <input id="department" name="department" value={form.department} onChange={handleChange} placeholder="e.g. CSE" required className={inputClass} />
          </div>
        </div>

        <div>
          <label htmlFor="semester" className="mb-2 block text-sm font-semibold text-slate-700">Semester</label>
          <select id="semester" name="semester" value={form.semester} onChange={handleChange} required className={inputClass}>
            <option value="">Select semester</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={String(i + 1)}>Semester {i + 1}</option>)}
          </select>
        </div>

        <div>
          <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">Description <span className="font-normal text-slate-400">(Optional)</span></label>
          <textarea id="description" name="description" value={form.description} onChange={handleChange} rows={4} placeholder="Write a short description about these notes..." className={inputClass} />
        </div>

        <div>
          <label htmlFor="pdfUrl" className="mb-2 block text-sm font-semibold text-slate-700">PDF Sharing Link</label>
          <div className="relative">
            <LinkIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input id="pdfUrl" type="url" name="pdfUrl" value={form.pdfUrl} onChange={handleChange} placeholder="Paste your Google Drive sharing link" required className={`${inputClass} pl-11`} />
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            Upload your PDF to Google Drive, set its access to anyone with the link, then paste the sharing link here. NotesBay stores the link; it does not upload the PDF file itself.
          </p>
        </div>

        {message && <p role="alert" className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">{message}</p>}

        <button type="submit" disabled={loading} className="w-full rounded-xl bg-indigo-600 px-5 py-3.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
          {loading ? "Saving note..." : "Publish Note"}
        </button>
      </form>
    </div>
  );
}
