import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const links = [
  { to: '/', label: 'Portal' },
  { to: '/jornada', label: 'Jornada' },
  { to: '/comunidade', label: 'Círculo' },
  { to: '/testemunhos', label: 'Histórias' },
  { to: '/escrita', label: 'Espaço' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        transition: 'all 0.4s ease',
        background: scrolled ? 'rgba(10, 7, 16, 0.92)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(200, 164, 122, 0.1)' : 'none',
        padding: scrolled ? '16px 40px' : '28px 40px',
      }}
    >
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none' }}>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
            <span style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '1.4rem',
              color: 'var(--e-cream)',
              fontStyle: 'italic',
              letterSpacing: '0.02em',
            }}>7ª Essência</span>
            <span style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.58rem',
              color: 'var(--e-gold)',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              marginTop: '2px',
            }}>Portal Feminino</span>
          </div>
        </Link>

        {/* Desktop links */}
        <div style={{ display: 'flex', gap: '36px', alignItems: 'center' }} className="desktop-nav">
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.72rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                color: location.pathname === l.to ? 'var(--e-gold)' : 'var(--e-muted)',
                transition: 'color 0.3s',
                fontWeight: '400',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--e-cream)')}
              onMouseLeave={e => (e.currentTarget.style.color = location.pathname === l.to ? 'var(--e-gold)' : 'var(--e-muted)')}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Link to="/portal" style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                textDecoration: 'none',
                background: 'rgba(200,164,122,0.08)',
                border: '1px solid rgba(200,164,122,0.2)',
                borderRadius: '50px',
                padding: '8px 16px',
                transition: 'all 0.2s',
              }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(200,164,122,0.4)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(200,164,122,0.2)')}
              >
                <span style={{ fontSize: '0.9rem' }}>{user.avatar}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--e-cream)', letterSpacing: '0.05em' }}>{user.name}</span>
                {user.tier === 'member' && <span style={{ fontSize: '0.6rem', color: 'var(--e-gold)' }}>✦</span>}
              </Link>
              <button onClick={() => { logout(); navigate('/'); }} style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: '0.65rem', color: 'var(--e-muted)', letterSpacing: '0.08em', textTransform: 'uppercase',
                transition: 'color 0.2s',
              }}
                onMouseEnter={e => (e.currentTarget.style.color = 'var(--e-rose-light)')}
                onMouseLeave={e => (e.currentTarget.style.color = 'var(--e-muted)')}
              >
                Sair
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-essence" style={{ fontSize: '0.65rem', padding: '11px 24px' }}>
              Entrar
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '4px',
          }}
          className="mobile-menu-btn"
        >
          <div style={{ width: 22, height: 2, background: 'var(--e-cream)', marginBottom: 5, transition: 'all 0.3s', transform: menuOpen ? 'rotate(45deg) translate(5px, 5px)' : 'none' }} />
          <div style={{ width: 22, height: 2, background: 'var(--e-cream)', marginBottom: 5, opacity: menuOpen ? 0 : 1, transition: 'all 0.3s' }} />
          <div style={{ width: 22, height: 2, background: 'var(--e-cream)', transition: 'all 0.3s', transform: menuOpen ? 'rotate(-45deg) translate(5px, -5px)' : 'none' }} />
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          background: 'rgba(10, 7, 16, 0.98)',
          padding: '24px 40px 32px',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          borderTop: '1px solid rgba(200, 164, 122, 0.1)',
        }}>
          {links.map(l => (
            <Link
              key={l.to}
              to={l.to}
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.85rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                color: location.pathname === l.to ? 'var(--e-gold)' : 'var(--e-text)',
              }}
            >
              {l.label}
            </Link>
          ))}
          <Link to="/comunidade" className="btn-essence" style={{ textAlign: 'center', marginTop: '8px' }}>
            Entrar no Portal
          </Link>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
