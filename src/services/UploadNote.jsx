
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { addNote } from "../services/notes";

function UploadNote() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    subject: "",
    department: "",
    semester: "",
    description: "",
    pdfUrl: ""
  });

  const [message, setMessage] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      if (!form.pdfUrl.startsWith("https://")) {
        setMessage("Please enter a valid PDF link.");
        return;
      }

      await addNote({
        ...form,
        uploaderId: user.uid,
        uploaderName: user.displayName || "Student"
      });

      setMessage("Note added successfully!");
      navigate("/my-uploads");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return (
    <main className="min-h-screen bg-[#0b203b] p-6">
      <form
        onSubmit={handleSubmit}
        className="mx-auto max-w-xl space-y-4 rounded-xl bg-[#102744] p-6 shadow"
      >
        <h1 className="text-2xl font-bold">Upload Notes</h1>

        {Object.keys(form).map(key => (
          <input
            key={key}
            name={key}
            value={form[key]}
            onChange={handleChange}
            placeholder={key}
            required
            className="w-full rounded-lg border p-3"
          />
        ))}

        <button className="w-full rounded-lg bg-[#24558a] p-3 text-[#dceaff]">
          Upload Note
        </button>

        <p>{message}</p>
      </form>
    </main>
  );
}

export default UploadNote;
