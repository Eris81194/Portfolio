import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

const PUBLIC_NAV_LINKS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Projects', to: '/work', end: false },
  { label: 'Publications', to: '/publications', end: false },
  { label: 'About', to: '/about', end: false },
];

export function Header() {
  const { profile, isAdmin } = usePortfolio();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navLinks = isAdmin
    ? [...PUBLIC_NAV_LINKS, { label: 'Dashboard', to: '/dashboard', end: false }]
    : PUBLIC_NAV_LINKS;

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/95 border-b border-hairline">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="font-display text-[17px] font-semibold tracking-tight text-ink whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-sm"
        >
          {profile.name}
        </Link>

        {/* Zone 2: Navigation links aligned to the right */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 ml-auto text-sm font-medium text-ink-muted"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-full after:origin-left after:transition-transform after:duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas rounded-sm ${
                  isActive
                    ? 'text-ink after:scale-x-100 after:bg-cobalt'
                    : 'hover:text-ink after:scale-x-0 after:bg-ink hover:after:scale-x-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Mobile menu button aligned to the right on small screens */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden ml-auto w-9 h-9 inline-flex items-center justify-center rounded-lg border border-hairline text-ink hover:border-hairline-strong transition-colors cursor-pointer shrink-0"
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Menu className="w-4 h-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation sheet */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-hairline bg-surface px-6 py-4 flex flex-col gap-1"
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `py-2.5 text-[15px] font-medium border-b border-hairline last:border-b-0 ${
                  isActive ? 'text-cobalt' : 'text-ink-muted'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
