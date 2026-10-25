import React, { useEffect, useState } from 'react';
import { StudioProvider, useStudio } from './context/StudioContext';
import { LandingPage } from './components/LandingPage';
import { StudioDashboard } from './components/StudioDashboard';
import { ClientPortal } from './components/ClientPortal';
import { PublicEnquiryForm } from './components/PublicEnquiryForm';
import { CheckCircle2, X } from 'lucide-react';

type AppRoute =
  | { view: 'landing' }
  | { view: 'app'; tab?: string }
  | { view: 'portal'; projectId?: string }
  | { view: 'enquiry' };

const AppContent: React.FC = () => {
  const { toastMessage, clearToast } = useStudio();
  const [route, setRoute] = useState<AppRoute>(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash.startsWith('/app')) {
      const tab = hash.split('/')[2] || 'overview';
      return { view: 'app', tab };
    }
    if (hash.startsWith('/portal')) {
      const projectId = hash.split('/')[2] || 'proj-201';
      return { view: 'portal', projectId };
    }
    if (hash.startsWith('/enquiry')) {
      return { view: 'enquiry' };
    }
    return { view: 'landing' };
  });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route.view]);

  const openApp = (initialTab = 'overview') => {
    window.location.hash = `/app/${initialTab}`;
    setRoute({ view: 'app', tab: initialTab });
  };

  const openPortal = (projectId = 'proj-201') => {
    window.location.hash = `/portal/${projectId}`;
    setRoute({ view: 'portal', projectId });
  };

  const openEnquiry = () => {
    window.location.hash = '/enquiry';
    setRoute({ view: 'enquiry' });
  };

  const openLanding = () => {
    window.location.hash = '';
    setRoute({ view: 'landing' });
  };

  return (
    <>
      {route.view === 'landing' && (
        <LandingPage
          onOpenApp={openApp}
          onOpenPortal={openPortal}
          onOpenEnquiryForm={openEnquiry}
        />
      )}

      {route.view === 'app' && (
        <StudioDashboard
          initialTab={route.tab}
          onBackToLanding={openLanding}
          onOpenPortal={openPortal}
          onOpenEnquiryForm={openEnquiry}
        />
      )}

      {route.view === 'portal' && (
        <ClientPortal
          initialProjectId={route.projectId}
          onBackToApp={() => openApp('projects')}
          onBackToLanding={openLanding}
        />
      )}

      {route.view === 'enquiry' && (
        <PublicEnquiryForm
          onBackToLanding={openLanding}
          onOpenAppLeads={() => openApp('leads')}
        />
      )}

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-5 right-5 z-50 max-w-md bg-[#161822] border border-emerald-400/40 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs sm:text-sm font-medium">{toastMessage}</span>
          <button
            onClick={clearToast}
            className="text-zinc-400 hover:text-white ml-2 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
};

export function App() {
  return (
    <StudioProvider>
      <AppContent />
    </StudioProvider>
  );
}

export default App;
