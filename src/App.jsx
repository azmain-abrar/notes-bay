import { Navigate, Route, Routes } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ExploreNotes from "./pages/ExploreNotes";
import UploadNote from "./pages/UploadNote";
import MyUploads from "./pages/MyUploads";
import EditNote from "./pages/EditNote";
import Profile from "./pages/Profile";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

function PrivateLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen premium-bg lg:pl-64">
        <Navbar />
        <main className="min-h-screen px-5 pb-10 pt-20 sm:px-8 lg:px-10 lg:pt-8">
          {children}
        </main>
      </div>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />

      <Route path="/dashboard" element={<PrivateLayout><Dashboard /></PrivateLayout>} />
      <Route path="/explore" element={<PrivateLayout><ExploreNotes /></PrivateLayout>} />
      <Route path="/upload" element={<PrivateLayout><UploadNote /></PrivateLayout>} />

      {/* These pages remain available by URL, but are not shown in the sidebar. */}
      <Route path="/my-uploads" element={<PrivateLayout><MyUploads /></PrivateLayout>} />
      <Route path="/edit/:noteId" element={<PrivateLayout><EditNote /></PrivateLayout>} />
      <Route path="/profile" element={<PrivateLayout><Profile /></PrivateLayout>} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;
