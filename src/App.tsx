import React from 'react';
import { ApiSettingsModal } from './components/ApiSettingsModal';
import { ConsultantDrawer } from './components/ConsultantDrawer';
import { Footer } from './components/Footer';
import { TopNav } from './components/TopNav';
import { WorkspaceProvider, useWorkspace } from './context/WorkspaceContext';
import { CampaignConsultPage } from './pages/CampaignConsultPage';
import { CaseDeckPage } from './pages/CaseDeckPage';
import { CommandCenterPage } from './pages/CommandCenterPage';
import { CompanyDeepDivePage } from './pages/CompanyDeepDivePage';
import { ForecastingPage } from './pages/ForecastingPage';
import { MarketSharePlcPricingPage } from './pages/MarketSharePlcPricingPage';
import { MarketSizingPage } from './pages/MarketSizingPage';
import { MarketingNewsPage } from './pages/MarketingNewsPage';
import { SeoGrowthPage } from './pages/SeoGrowthPage';
import { SocialTrendsPage } from './pages/SocialTrendsPage';

const MarkeGuardShell: React.FC = () => {
  const { activePage } = useWorkspace();

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200"
      style={{ backgroundColor: 'var(--mg-bg)', color: 'var(--mg-text)' }}
    >
      <TopNav />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
        {activePage === 'command' && <CommandCenterPage />}
        {activePage === 'company' && <CompanyDeepDivePage />}
        {activePage === 'sizing' && <MarketSizingPage />}
        {activePage === 'pricing-plc' && <MarketSharePlcPricingPage />}
        {activePage === 'campaigns' && <CampaignConsultPage />}
        {activePage === 'seo' && <SeoGrowthPage />}
        {activePage === 'trends' && <SocialTrendsPage />}
        {activePage === 'case-deck' && <CaseDeckPage />}
        {activePage === 'forecasting' && <ForecastingPage />}
        {activePage === 'news' && <MarketingNewsPage />}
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
