import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/portal';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.ok) {
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'Erro ao entrar.');
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Background orbs */}
      <div style={{
        position: 'absolute', width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(184,118,138,0.1) 0%, transparent 70%)',
        top: '10%', left: '50%', transform: 'translateX(-50%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(138,127,199,0.08) 0%, transparent 70%)',
        bottom: '10%', right: '5%',
        pointerEvents: 'none',
      }} />

      <div style={{ width: '100%', maxWidth: '440px', position: 'relative' }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '2rem',
              color: 'var(--e-cream)',
              fontStyle: 'italic',
              marginBottom: '6px',
            }}>
              7ª Essência
            </div>
            <div style={{
              fontSize: '0.62rem',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: 'var(--e-gold)',
            }}>
              Portal Feminino
            </div>
          </Link>
        </div>

        {/* Card */}
        <div className="glass" style={{ borderRadius: '24px', padding: '40px' }}>
          <h2 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '1.6rem',
            color: 'var(--e-cream)',
            marginBottom: '6px',
            textAlign: 'center',
          }}>
            Bem-vinda de volta
          </h2>
          <p style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontStyle: 'italic',
            fontSize: '1rem',
            color: 'var(--e-muted)',
            textAlign: 'center',
            marginBottom: '32px',
          }}>
            O portal te aguardava.
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.68rem',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: 'var(--e-gold)',
                  marginBottom: '8px',
                }}>
                  E-mail
                </label>
                <input
                  className="input-essence"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '0.68rem',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: 'var(--e-gold)',
                  marginBottom: '8px',
                }}>
                  Senha
                </label>
                <input
                  className="input-essence"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div style={{
                background: 'rgba(184,118,138,0.1)',
                border: '1px solid rgba(184,118,138,0.3)',
                borderRadius: '10px',
                padding: '12px 16px',
                marginBottom: '20px',
                fontSize: '0.85rem',
                color: 'var(--e-rose-light)',
              }}>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn-essence"
              style={{ width: '100%', textAlign: 'center', opacity: loading ? 0.7 : 1 }}
              disabled={loading}
            >
              {loading ? 'Entrando…' : 'Entrar no Portal'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--e-muted)' }}>
              Ainda não tem conta?{' '}
            </span>
            <Link to="/cadastro" style={{
              fontSize: '0.85rem',
              color: 'var(--e-gold)',
              textDecoration: 'none',
              fontWeight: 500,
            }}>
              Cadastre-se
            </Link>
          </div>
        </div>

        {/* Admin quick access */}
        <div style={{ marginTop: '20px' }}>
          <button
            onClick={() => setShowDemo(!showDemo)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              width: '100%',
              textAlign: 'center',
              fontSize: '0.72rem',
              color: 'var(--e-muted)',
              letterSpacing: '0.05em',
              padding: '8px',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--e-cream)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--e-muted)')}
          >
            {showDemo ? '▲ Ocultar' : '▼ Acesso rápido (dev)'}
          </button>

          {showDemo && (
            <div className="glass-light" style={{ borderRadius: '16px', padding: '20px', marginTop: '8px' }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '14px' }}>
                Conta de desenvolvimento
              </p>
              <button
                onClick={() => { setEmail('admin@essencia.com'); setPassword('admin123'); }}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  width: '100%',
                  background: 'rgba(200,164,122,0.06)',
                  border: '1px solid rgba(200,164,122,0.12)',
                  borderRadius: '10px',
                  padding: '10px 14px',
                  cursor: 'pointer',
                  marginBottom: '8px',
                  transition: 'border-color 0.2s',
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(200,164,122,0.3)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(200,164,122,0.12)')}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--e-gold)' }}>👑 Administradora</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--e-muted)', fontFamily: 'monospace' }}>admin@essencia.com</span>
              </button>
              <p style={{ fontSize: '0.72rem', color: 'var(--e-muted)', marginTop: '4px', textAlign: 'center' }}>
                Senha: <span style={{ fontFamily: 'monospace', color: 'var(--e-text)' }}>admin123</span>
              </p>
            </div>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: '24px' }}>
          <Link to="/" style={{ fontSize: '0.72rem', color: 'var(--e-muted)', textDecoration: 'none', letterSpacing: '0.05em' }}>
            ← Voltar ao portal público
          </Link>
        </div>
      </div>
    </div>
  );
}
