import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../auth';

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
}

const PARTICIPANT_LINKS: NavItem[] = [
  { to: '/', label: 'Village', end: true },
  { to: '/pass', label: 'My Pass' },
  { to: '/quests', label: 'Quests' },
  { to: '/network', label: 'Network' },
  { to: '/scan', label: 'QR Scan' },
  { to: '/leaderboard', label: 'Rankings' },
  { to: '/repository', label: 'Repo' },
  { to: '/event', label: 'Event' },
  { to: '/campus-map', label: 'Map' },
  { to: '/operations', label: 'Help' },
];

const VOLUNTEER_LINKS: NavItem[] = [
  { to: '/', label: 'Desk', end: true },
  { to: '/volunteer/quests', label: 'Quest Review' },
  { to: '/staff/resources', label: 'Resources' },
  { to: '/operations', label: 'Help Desk' },
];

const ADMIN_LINKS: NavItem[] = [
  { to: '/', label: 'Console', end: true },
  { to: '/admin/overview', label: 'Overview' },
  { to: '/admin/participants', label: 'Roster' },
  { to: '/volunteer/quests', label: 'Quests' },
  { to: '/admin/nfc', label: 'NFC' },
  { to: '/admin/staff', label: 'Staff' },
  { to: '/staff/resources', label: 'Resources' },
  { to: '/admin/repositories', label: 'Repos' },
  { to: '/operations', label: 'Help' },
];

export const ChristmasNavbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const links =
    user.role === 'admin'
      ? ADMIN_LINKS
      : user.role === 'volunteer'
        ? VOLUNTEER_LINKS
        : PARTICIPANT_LINKS;

  const firstName = user.name?.trim().split(/\s+/)[0] || 'Player';

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#091e16]/95 backdrop-blur-md shadow-[0_6px_24px_rgba(0,0,0,0.45)]">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 md:px-6">
        {/* Brand */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 text-[#fffdf8] transition-opacity hover:opacity-90"
        >
          <img
            src="/assets/christmas/ChristmasWreath.svg"
            alt=""
            className="h-9 w-9 drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
          />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5 font-pixel text-[11px] tracking-wider text-[#fde68a]">
              CODERED&apos;26
            </div>
            <div className="font-sans text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a7f3d0]">
              {user.role === 'participant' ? 'Winter Portal' : `${user.role} Portal`}
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Portal navigation"
          className="hidden flex-1 items-center justify-center gap-1 overflow-x-auto px-2 lg:flex"
        >
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-2.5 py-1.5 font-sans text-xs font-semibold tracking-wide transition-all ${
                  isActive
                    ? 'border border-[#f59e0b]/60 bg-[#b91c1c] text-[#fffdf8] shadow-[0_2px_0_#7f1d1d]'
                    : 'text-[#d1fae5]/85 hover:bg-[#133829] hover:text-[#fffdf8]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-2">
          {user.role === 'participant' ? (
            <Link
              to="/profile"
              className="hidden items-center gap-2 rounded-full border border-[#f59e0b]/40 bg-[#123326] px-3 py-1.5 text-xs font-semibold text-[#fef3c7] transition-colors hover:border-[#f59e0b] hover:bg-[#174231] sm:flex"
              title="Edit player profile"
            >
              <img src="/assets/christmas/SantaHat.svg" alt="" className="h-4 w-4" />
              <span>{user.username ? `@${user.username}` : firstName}</span>
            </Link>
          ) : (
            <span className="hidden items-center gap-1.5 rounded-full border border-[#f59e0b]/40 bg-[#123326] px-3 py-1.5 text-xs font-semibold text-[#fef3c7] sm:flex">
              <img src="/assets/christmas/SantaHat.svg" alt="" className="h-4 w-4" />
              <span>{firstName}</span>
            </span>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#dc2626]/50 bg-[#7f1d1d]/60 px-2.5 py-1.5 font-pixel text-[9px] uppercase tracking-wider text-[#fee2e2] transition-colors hover:bg-[#b91c1c] hover:text-white"
            title="Log out"
          >
            <LogOut size={13} />
            <span className="hidden sm:inline">Log out</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#15803d]/60 bg-[#123326] text-[#d1fae5] lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#15803d]/40 bg-[#081a13] px-4 py-3 lg:hidden"
        >
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-center font-sans text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#b91c1c] text-white'
                      : 'bg-[#102d22] text-[#d1fae5] hover:bg-[#163d2e]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {user.role === 'participant' && (
              <NavLink
                to="/profile"
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-center font-sans text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#b91c1c] text-white'
                      : 'bg-[#102d22] text-[#fde68a] hover:bg-[#163d2e]'
                  }`
                }
              >
                Profile
              </NavLink>
            )}
          </div>
        </nav>
      )}

      <div className="xmas-snow-stripe" />
    </header>
  );
};
