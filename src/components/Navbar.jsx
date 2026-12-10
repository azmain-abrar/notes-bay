import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  BookOpen,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Upload,
  X,
} from "lucide-react";
import { logoutUser } from "../firebase/auth";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "Explore Notes", path: "/explore", icon: BookOpen },
  { name: "Upload Notes", path: "/upload", icon: Upload },
  { name: "My Uploads", path: "/my-uploads", icon: FolderOpen },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await logoutUser();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-4 top-4 z-40 rounded-xl bg-[#071a33] p-3 text-[#dceaff] shadow-lg lg:hidden"
        aria-label="Open navigation menu"
      >
        <Menu size={21} />
      </button>

      {mobileOpen && (
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-[#031126]/85 lg:hidden"
          aria-label="Close navigation overlay"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-[#071a33] transition-transform duration-300 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="flex items-center gap-3 px-6 py-7">
          <div className="rounded-xl bg-[#24558a] p-2.5 text-[#dceaff]">
            <GraduationCap size={26} />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#dceaff]">NotesBay</h1>
            <p className="text-xs text-[#7899bf]">Your Learning Space</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="ml-auto text-[#7899bf] lg:hidden"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-4">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#91afd2]">
            Menu
          </p>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                      isActive
                        ? "bg-[#24558a] text-[#dceaff] shadow-lg shadow-indigo-950/30"
                        : "text-[#7899bf] hover:bg-[#0d2542] hover:text-[#dceaff]"
                    }`
                  }
                >
                  <Icon size={19} />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto px-4 pb-6">
          <div className="mb-4 rounded-xl border border-[#294b70] bg-[#0d2542] p-4">
            <p className="text-sm font-semibold text-[#dceaff]">Study smarter!</p>
            <p className="mt-1 text-xs leading-5 text-[#7899bf]">
              Share knowledge and learn together.
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#7899bf] transition hover:bg-[#542f46] hover:text-[#bddaff] disabled:opacity-50"
          >
            <LogOut size={19} />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </div>
      </aside>
    </>
  );
}
