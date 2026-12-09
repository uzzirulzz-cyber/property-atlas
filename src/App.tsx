import { Suspense, lazy } from 'react';
import { HashRouter, Route, Routes } from 'react-router';
import { EstateProvider } from '@/store/EstateStore';
import { AuthProvider } from '@/context/AuthContext';
import Home from '@/pages/Home';
import Listings from '@/pages/Listings';
import PropertyDetail from '@/pages/PropertyDetail';
import Advisors from '@/pages/Advisors';
import SignIn from '@/pages/SignIn';
import SignUp from '@/pages/SignUp';
import ListProperty from '@/pages/ListProperty';
import MyListings from '@/pages/MyListings';
import MortgageCalculator from '@/pages/MortgageCalculator';
import MarketNews from '@/pages/MarketNews';

// Admin suite is its own chunk: regular visitors (the vast majority of
// traffic) never download it, and the demo-data charting libs it pulls in
// stay out of the public storefront bundle.
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const ListingsAdmin = lazy(() => import('@/pages/admin/ListingsAdmin'));
const LeadsAdmin = lazy(() => import('@/pages/admin/LeadsAdmin'));
const Analytics = lazy(() => import('@/pages/admin/Analytics'));

function AdminFallback() {
  return <div className="flex min-h-screen items-center justify-center bg-[#0a111b] text-sm text-white/50">Loading…</div>;
}

export default function App() {
  return (
    <AuthProvider>
      <EstateProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/listing/:id" element={<PropertyDetail />} />
            <Route path="/advisors" element={<Advisors />} />
            <Route path="/mortgage-calculator" element={<MortgageCalculator />} />
            <Route path="/market-news" element={<MarketNews />} />
            <Route path="/list-property" element={<ListProperty />} />
            <Route path="/my-listings" element={<MyListings />} />
            <Route path="/sign-in" element={<SignIn />} />
            <Route path="/sign-up" element={<SignUp />} />
            <Route
              path="/admin"
              element={<Suspense fallback={<AdminFallback />}><AdminLayout /></Suspense>}
            >
              <Route index element={<Suspense fallback={<AdminFallback />}><Dashboard /></Suspense>} />
              <Route path="listings" element={<Suspense fallback={<AdminFallback />}><ListingsAdmin /></Suspense>} />
              <Route path="leads" element={<Suspense fallback={<AdminFallback />}><LeadsAdmin /></Suspense>} />
              <Route path="analytics" element={<Suspense fallback={<AdminFallback />}><Analytics /></Suspense>} />
            </Route>
            <Route path="*" element={<Home />} />
          </Routes>
        </HashRouter>
      </EstateProvider>
    </AuthProvider>
  );
}
