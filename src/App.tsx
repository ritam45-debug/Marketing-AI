import React from 'react';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { ConsultantDrawer } from './components/ConsultantDrawer';
import { Footer } from './components/Footer';
import { TopNav } from './components/TopNav';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { CommandCenterPage } from './pages/CommandCenterPage';
import { FiveLayerEnginePage } from './pages/FiveLayerEnginePage';
import { PlatformOverviewPage } from './pages/PlatformOverviewPage';
import { ResearchLaunchPage } from './pages/ResearchLaunchPage';
import { ResponseSimulatorPage } from './pages/ResponseSimulatorPage';
import { StudioApprovalsPage } from './pages/StudioApprovalsPage';

const MarkeGuardShell: React.FC = () => {
  const { activePage } = useWorkspace();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopNav />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        {activePage === 'overview' && <PlatformOverviewPage />}
        {activePage === 'command' && <CommandCenterPage />}
        {activePage === 'engine' && <FiveLayerEnginePage />}
        {activePage === 'simulator' && <ResponseSimulatorPage />}
        {activePage === 'research' && <ResearchLaunchPage />}
        {activePage === 'studio' && <StudioApprovalsPage />}
      </main>

      <Footer />
      <ApiSettingsModal />
      <ConsultantDrawer />
    </div>
  );
};

export default function App() {
  return (
    <WorkspaceProvider>
      <MarkeGuardShell />
    </WorkspaceProvider>
  );
}
