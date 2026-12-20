import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { VisionPage } from './pages/VisionPage';
import { CityPage } from './pages/CityPage';
import { CityAtlasPage } from './pages/CityAtlasPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { ResearchPage } from './pages/ResearchPage';
import { PartnersPage } from './pages/PartnersPage';
import { CompanyPage, LegalPage } from './pages/CompanyPage';

// Form delivery dependencies are only needed when someone starts an enquiry.
const ContactPage = lazy(() => import('./pages/ContactPage'));
const JoinPage = lazy(() => import('./pages/JoinPage'));

export function App() {
  return (
    <Suspense fallback={<div className="page-loading" role="status">Loading…</div>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="vision" element={<VisionPage />} />
          <Route path="city" element={<CityPage />} />
          <Route path="city-atlas" element={<CityAtlasPage />} />
          <Route path="applications" element={<ApplicationsPage />} />
          <Route path="space-economy" element={<Navigate to="/applications" replace />} />
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="research" element={<ResearchPage />} />
          <Route path="insights" element={<CompanyPage type="insights" />} />
          <Route path="updates" element={<CompanyPage type="updates" />} />
          <Route path="partners" element={<PartnersPage />} />
          <Route path="join" element={<JoinPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="privacy" element={<LegalPage type="privacy" />} />
          <Route path="terms" element={<LegalPage type="terms" />} />
          <Route path="*" element={<CompanyPage type="missing" />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
