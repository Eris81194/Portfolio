import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

function getTaipeiTime(): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Taipei',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '12:00';
  }
}

export function Footer() {
  const { profile, isAdmin } = usePortfolio();
  const [localTime, setLocalTime] = useState<string>(() => getTaipeiTime());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(getTaipeiTime());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <footer className="w-full bg-canvas border-t border-hairline">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-ink-subtle">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 tabular-nums">
            <span>© 2026 {profile.name}</span>
            <span aria-hidden="true">·</span>
            <span>Taipei, {localTime}</span>
            <span aria-hidden="true">·</span>
            <Link to="/work" className="hover:text-ink transition-colors">
              Projects
            </Link>
            <Link to="/publications" className="hover:text-ink transition-colors">
              Publications
            </Link>
            <Link to="/about" className="hover:text-ink transition-colors">
              About
            </Link>
            {isAdmin && (
              <Link to="/dashboard" className="hover:text-ink transition-colors">
                Dashboard
              </Link>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-6">
            {profile.socials.map((social) => (
              <a
                key={`${social.label}-${social.href}`}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
              >
                {social.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1 font-medium text-ink hover:text-cobalt transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
