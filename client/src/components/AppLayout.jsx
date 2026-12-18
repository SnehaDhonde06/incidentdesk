import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';

export default function AppLayout() {
  const [open, setOpen] = useState(false); // sidebar drawer state (used on mobile only)

  return (
    <div className="shell">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <div className="main">
        <header className="mobilebar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <strong>IncidentDesk</strong>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}