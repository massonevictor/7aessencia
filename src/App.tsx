import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Home } from './pages/Home';
import { Jornada } from './pages/Jornada';
import { Comunidade } from './pages/Comunidade';
import { Testemunhos } from './pages/Testemunhos';
import { Escrita } from './pages/Escrita';
import { Login } from './pages/Login';
import { Cadastro } from './pages/Cadastro';
import { Portal } from './pages/Portal';
import { Admin } from './pages/admin/Admin';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

const PORTAL_PATHS = ['/portal', '/admin'];

function Layout() {
  const { pathname } = useLocation();
  const isPortal = PORTAL_PATHS.some(p => pathname.startsWith(p));
  const isAuth = pathname === '/login' || pathname === '/cadastro';

  return (
    <>
      <ScrollToTop />
      {!isPortal && !isAuth && <Navbar />}
      <main>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Home />} />
          <Route path="/jornada" element={<Jornada />} />
          <Route path="/comunidade" element={<Comunidade />} />
          <Route path="/testemunhos" element={<Testemunhos />} />
          <Route path="/escrita" element={<Escrita />} />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />

          {/* Protected portal */}
          <Route path="/portal" element={
            <ProtectedRoute>
              <Portal />
            </ProtectedRoute>
          } />

          {/* Admin */}
          <Route path="/admin" element={
            <ProtectedRoute requiredTier="admin">
              <Admin />
            </ProtectedRoute>
          } />
        </Routes>
      </main>
      {!isPortal && !isAuth && <Footer />}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AuthProvider>
  );
}
