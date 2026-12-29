import { useEffect, useState } from 'react';
import { ArrowUp, Check, Copy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePortfolio } from '../context/PortfolioContext';

interface FooterProps {
  onOpenContact: () => void;
}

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

export function Footer({ onOpenContact }: FooterProps) {
  const { profile, isAdmin } = usePortfolio();
  const [copied, setCopied] = useState(false);
  const [localTime, setLocalTime] = useState<string>(() => getTaipeiTime());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setLocalTime(getTaipeiTime());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <footer className="w-full bg-canvas border-t border-hairline">
      <div className="mx-auto max-w-[1200px] px-6 md:px-10 pt-16 pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-14 border-b border-hairline items-end">
          <div className="lg:col-span-8 space-y-4">
            <p className="text-[13px] font-medium text-ink-subtle">Collaborations &amp; Roles</p>
            <h2
              className="font-display font-semibold tracking-[-0.03em] text-ink leading-[1.08]"
              style={{ fontSize: 'clamp(1.85rem, 3.2vw, 2.85rem)' }}
            >
              Open to Unity builds, lab research, and technical art internships.
            </h2>
          </div>

          <div className="lg:col-span-4 flex flex-wrap lg:justify-end items-center gap-3">
            <button
              type="button"
              onClick={onOpenContact}
              className="px-5 py-3 text-sm font-medium text-white bg-cobalt rounded-lg hover:bg-cobalt-hover transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              Send a Message
            </button>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-ink bg-surface border border-hairline rounded-lg hover:border-hairline-strong transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-cobalt" aria-hidden="true" />
                  <span>Email Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[13px] text-ink-subtle">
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
