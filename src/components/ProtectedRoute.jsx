import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b203b]">
        <div className="rounded-2xl bg-[#102744] px-6 py-5 text-sm font-medium text-[#aec7e5] shadow-sm">
          Loading NotesBay...
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
}
