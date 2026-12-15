
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../home/Navbar";
import LeftSidebar from "../home/LeftSidebar";

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const handleSidebarToggle = () => {
    if (window.innerWidth >= 1024) {
      setSidebarOpen((prev) => !prev);
    } else {
      setMobileSidebarOpen((prev) => !prev);
    }
  };

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">

      <Navbar
        onSidebarToggle={handleSidebarToggle}
        sidebarOpen={sidebarOpen}
      />

      {/* Desktop Sidebar */}
      {sidebarOpen && (
        <aside className="fixed bottom-0 left-0 top-[73px] z-40 hidden w-[260px] overflow-y-auto border-r border-slate-200 bg-white p-4 lg:block">
          <LeftSidebar />
        </aside>
      )}

      {/* Mobile Sidebar */}
      {mobileSidebarOpen && (
        <div
          onClick={closeMobileSidebar}
          className="fixed inset-0 top-[73px] z-[60] bg-black/40 lg:hidden"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="h-full w-[280px] max-w-[85vw] overflow-y-auto border-r border-slate-200 bg-white p-4 shadow-xl"
          >
            <LeftSidebar />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div
        className={`px-4 py-6 transition-[margin] duration-300 sm:px-6 ${
          sidebarOpen ? "lg:ml-[260px]" : "lg:ml-0"
        }`}
      >
        <Outlet />
      </div>

    </div>
  );
}
