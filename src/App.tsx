import { useCallback, useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ContactDrawer, PublicationModal } from './components/Modals';
import { PortfolioProvider } from './context/PortfolioContext';
import { type PublicationItem } from './data/portfolio';
import { AboutPage } from './pages/AboutPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { PublicationsPage } from './pages/PublicationsPage';
import { WorkPage } from './pages/WorkPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function AppShell() {
  const [selectedPublication, setSelectedPublication] = useState<PublicationItem | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState('');

  const handleOpenContact = useCallback((subject = '') => {
    setContactSubject(subject);
    setContactOpen(true);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <ScrollToTop />
      <Header onOpenContact={() => handleOpenContact()} />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route
            path="/work/:projectId"
            element={<ProjectDetailPage onOpenContact={handleOpenContact} />}
          />
          <Route
            path="/publications"
            element={<PublicationsPage onSelectPublication={setSelectedPublication} />}
          />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer onOpenContact={() => handleOpenContact()} />

      <PublicationModal
        publication={selectedPublication}
        onClose={() => setSelectedPublication(null)}
      />

      <ContactDrawer
        open={contactOpen}
        defaultSubject={contactSubject}
        onClose={() => setContactOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioProvider>
        <HashRouter>
          <AppShell />
        </HashRouter>
      </PortfolioProvider>
    </ErrorBoundary>
  );
}
