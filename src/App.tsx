import { BrowserRouter, Routes, Route, useLocation, Navigate, useParams } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { Home } from './pages/Home';
import { CalculatorPage } from './pages/CalculatorPage';
import NotFound from './pages/NotFound';
import TermsOfService from './pages/legal/TermsOfService';
import PrivacyPolicy from './pages/legal/PrivacyPolicy';
import About from './pages/legal/About';
import EditorialPolicy from './pages/legal/EditorialPolicy';
import Contact from './pages/legal/Contact';
import { WidgetGenerator } from './pages/WidgetGenerator';
import { Resources } from './pages/Resources';
import { ArticleLayout } from './pages/ArticleLayout';
import { AlternativesLayout } from './pages/AlternativesLayout';
import { Directory } from './pages/Directory';
import { BrainTrainingHub } from './pages/BrainTrainingHub';
import { lazy, Suspense, useEffect } from 'react';
import { usePWAInstall } from './hooks/usePWAInstall';
import { categories } from './calculators/registry';

import ReactGA from 'react-ga4';

// Their own chunk: most visitors come for a calculator.
const DailyGamePage = lazy(() => import('./pages/games'));

// Its own chunk: it carries the definitions of every /tools/ calculator.
const ToolsPage = lazy(() => import('./pages/ToolsPage'));

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    ReactGA.send({ hitType: 'pageview', page: pathname });
  }, [pathname]);

  return null;
}




function CalculatorCategoryRedirect() {
  const { calculatorId } = useParams();
  const categoryIds = categories.map((category) => category.id as string);

  if (calculatorId) {
    const id = calculatorId.toLowerCase();

    // Category redirects
    if (categoryIds.includes(id)) {
      return <Navigate to={`/category/${id}/`} replace />;
    }

    // Specific tool redirects for legacy or mistaken URLs
    const toolRedirects: Record<string, string> = {
      'converter': 'unit-converter',
      'date-diff': 'date-calculator',
      'basic': 'basic-math',
      'emi': 'india-emi',
      'health': 'health', // Redundant but safe
    };

    if (toolRedirects[id]) {
      return <Navigate to={`/calculator/${toolRedirects[id]}/`} replace />;
    }
  }

  return <CalculatorPage />;
}

function App() {
  usePWAInstall();
  return (
    <BrowserRouter>
      <ScrollToTop />

      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="category/:categoryId" element={<Home />} />
          <Route
            path="calculator/:calculatorId/:scenarioId?"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
                <CalculatorCategoryRedirect />
              </Suspense>
            }
          />
          <Route
            path="salary/:scenarioId"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
                <CalculatorPage />
              </Suspense>
            }
          />
          <Route path="terms" element={<TermsOfService />} />
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="about" element={<About />} />
          <Route path="editorial-policy" element={<EditorialPolicy />} />
          <Route path="contact" element={<Contact />} />
          <Route path="404" element={<NotFound />} />
          <Route path="widget-generator" element={<WidgetGenerator />} />
          <Route path="resources" element={<Resources />} />
          <Route path="resources/:articleId" element={<ArticleLayout />} />
          <Route path="directory" element={<Directory />} />
          <Route path="tools" element={<Navigate to="/directory/" replace />} />
          <Route path="category/basic" element={<Navigate to="/category/math/" replace />} />
          <Route path="salary" element={<Navigate to="/calculator/india-salary/" replace />} />
          <Route
            path="brain-training/:gameId"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
                <DailyGamePage />
              </Suspense>
            }
          />
          <Route path="brain-training" element={<BrainTrainingHub />} />
          <Route path="alternatives" element={<Navigate to="/resources/" replace />} />
          <Route path="alternatives/:competitorId" element={<AlternativesLayout />} />
          <Route
            path="tools/:category/:slug"
            element={
              <Suspense fallback={<div className="p-8 text-center">Loading...</div>}>
                <ToolsPage />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
