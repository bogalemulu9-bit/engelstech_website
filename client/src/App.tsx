import { lazy, Suspense } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { SiteLayout } from './components/Layout';
import Home from './pages/Home';
import {
  AboutPage, ArticlePage, CareersPage, ContactPage, InnovationPage, InsightsPage, LegalPage, NotFoundPage,
  PaymentCompletePage, PortfolioPage, ProductDetailPage, ProductsPage, ProjectDetailPage, ServicesPage,
} from './pages/Pages';

// The Command Center is loaded only when staff open /admin, so visitors download less.
const Admin = lazy(() => import('./admin/AdminApp'));

const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/products', element: <ProductsPage /> },
      { path: '/products/:slug', element: <ProductDetailPage /> },
      { path: '/services', element: <ServicesPage /> },
      { path: '/portfolio', element: <PortfolioPage /> },
      { path: '/portfolio/:slug', element: <ProjectDetailPage /> },
      { path: '/innovation', element: <InnovationPage /> },
      { path: '/insights', element: <InsightsPage /> },
      { path: '/insights/:slug', element: <ArticlePage /> },
      { path: '/about', element: <AboutPage /> },
      { path: '/careers', element: <CareersPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/privacy', element: <LegalPage kind="privacy" /> },
      { path: '/terms', element: <LegalPage kind="terms" /> },
      { path: '/payment/complete', element: <PaymentCompletePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin/*',
    element: (
      <Suspense fallback={<p style={{ padding: 40 }}>Loading Command Center…</p>}>
        <Admin />
      </Suspense>
    ),
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
