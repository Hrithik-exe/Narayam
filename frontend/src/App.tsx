import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Layout } from './components/Layout';
import { Setup } from './pages/Setup';
import { Login } from './pages/Login';
import { Unlock } from './pages/Unlock';
import { Counter } from './pages/Counter';
import { Receipts } from './pages/Receipts';
import { Settings } from './pages/Settings';
import { Poojas } from './pages/Poojas';
import { Users } from './pages/Users';
import { Dashboard } from './pages/Dashboard';
import { Closing } from './pages/Closing';
import { PriestList } from './pages/PriestList';
import { Upcoming } from './pages/Upcoming';
import { Audit } from './pages/Audit';
import { Backup } from './pages/Backup';
import { text, type Language } from './i18n';
import './style.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function getLanguage(): Language {
  try {
    return (localStorage.getItem('language') as Language) || 'ml';
  } catch {
    return 'ml';
  }
}

function LanguageSwitcher() {
  const lang = getLanguage();
  const t = text[lang];
  const toggle = () => {
    const newLang = lang === 'ml' ? 'en' : 'ml';
    localStorage.setItem('language', newLang);
    document.documentElement.lang = newLang;
    document.title = text[newLang].appTitle;
    window.location.reload();
  };

  return (
    <button className="lang-switcher" onClick={toggle} aria-label="Switch language">
      {t.language}
    </button>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading-full">Loading...</div>;
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { role, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading-full">Loading...</div>;
  }

  return isAuthenticated && role === 'ADMIN' ? <>{children}</> : <Navigate to="/counter" replace />;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div className="loading-full">Loading...</div>;
  }

  return !isAuthenticated ? <>{children}</> : <Navigate to="/counter" replace />;
}

function AppRoutes() {
  const { isSetupNeeded } = useAuth();
  const [setupNeeded, setSetupNeeded] = useState(true);

  useEffect(() => {
    isSetupNeeded().then(setSetupNeeded);
  }, [isSetupNeeded]);

  if (setupNeeded) {
    return <Route path="/setup" element={<Setup />} />;
  }

  return (
    <>
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/unlock" element={<PublicRoute><Unlock /></PublicRoute>} />
      <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route path="/counter" element={<Counter />} />
        <Route path="/receipts" element={<Receipts />} />
        <Route path="/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
        <Route path="/poojas" element={<ProtectedRoute><Poojas /></ProtectedRoute>} />
        <Route path="/settings" element={<AdminRoute><Settings /></AdminRoute>} />
        <Route path="/users" element={<AdminRoute><Users /></AdminRoute>} />
        <Route path="/closing" element={<AdminRoute><Closing /></AdminRoute>} />
        <Route path="/priest-list" element={<ProtectedRoute><PriestList /></ProtectedRoute>} />
        <Route path="/upcoming" element={<ProtectedRoute><Upcoming /></ProtectedRoute>} />
        <Route path="/audit" element={<AdminRoute><Audit /></AdminRoute>} />
        <Route path="/backup" element={<AdminRoute><Backup /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/counter" replace />} />
      </Route>
    </>
  );
}

import { useState, useEffect } from 'react';

function App() {
  const lang = getLanguage();
  const t = text[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.appTitle;
  }, [lang]);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <div className="app">
            <LanguageSwitcher />
            <Routes>
              <Route path="/setup" element={<Setup />} />
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/unlock" element={<PublicRoute><Unlock /></PublicRoute>} />
              <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
                <Route path="/counter" element={<Counter />} />
                <Route path="/receipts" element={<Receipts />} />
                <Route path="/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
                <Route path="/poojas" element={<ProtectedRoute><Poojas /></ProtectedRoute>} />
                <Route path="/settings" element={<AdminRoute><Settings /></AdminRoute>} />
                <Route path="/users" element={<AdminRoute><Users /></AdminRoute>} />
                <Route path="/closing" element={<AdminRoute><Closing /></AdminRoute>} />
                <Route path="/priest-list" element={<ProtectedRoute><PriestList /></ProtectedRoute>} />
                <Route path="/upcoming" element={<ProtectedRoute><Upcoming /></ProtectedRoute>} />
                <Route path="/audit" element={<AdminRoute><Audit /></AdminRoute>} />
                <Route path="/backup" element={<AdminRoute><Backup /></AdminRoute>} />
                <Route path="*" element={<Navigate to="/counter" replace />} />
              </Route>
            </Routes>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;