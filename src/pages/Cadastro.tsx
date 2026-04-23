import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Cadastro() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) { setError('As senhas não coincidem.'); return; }
    if (password.length < 6) { setError('A senha deve ter ao menos 6 caracteres.'); return; }
    setLoading(true);
    const result = await register(name, email, password);
    setLoading(false);
    if (result.ok) {
      navigate('/portal', { replace: true });
    } else {
      setError(result.error || 'Erro ao cadastrar.');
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
      <div style={{
        position: 'absolute', width: 500, height: 500,
        background: 'radial-gradient(circle, rgba(138,127,199,0.1) 0%, transparent 70%)',
        top: '10%', left: '50%', transform: 'translateX(-50%)',
        pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', width: 300, height: 300,
        background: 'radial-gradient(circle, rgba(201,164,122,0.07) 0%, transparent 70%)',
        bottom: '10%', left: '5%',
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
            <div style={{ fontSize: '0.62rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--e-gold)' }}>
              Portal Feminino
            </div>
          </Link>
        </div>

        <div className="glass" style={{ borderRadius: '24px', padding: '40px' }}>
          <h2 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '1.6rem',
            color: 'var(--e-cream)',
            marginBottom: '6px',
            textAlign: 'center',
          }}>
            Começar a jornada
          </h2>
          <p style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontStyle: 'italic',
            fontSize: '1rem',
            color: 'var(--e-muted)',
            textAlign: 'center',
            marginBottom: '32px',
          }}>
            É gratuito. Sempre vai ser.
          </p>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '8px' }}>
                  Como posso te chamar?
                </label>
                <input
                  className="input-essence"
                  type="text"
                  placeholder="Seu nome"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '8px' }}>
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
                <label style={{ display: 'block', fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '8px' }}>
                  Senha
                </label>
                <input
                  className="input-essence"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '8px' }}>
                  Confirmar senha
                </label>
                <input
                  className="input-essence"
                  type="password"
                  placeholder="••••••••"
                  value={confirm}
                  onChange={e => setConfirm(e.target.value)}
                  required
                  autoComplete="new-password"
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
              {loading ? 'Criando conta…' : 'Criar minha conta'}
            </button>
          </form>

          <p style={{ fontSize: '0.72rem', color: 'var(--e-muted)', textAlign: 'center', marginTop: '20px', lineHeight: '1.7' }}>
            Ao se cadastrar, você entra no portal gratuito. O Clube da 7ª Essência é um upgrade opcional.
          </p>

          <div style={{ textAlign: 'center', marginTop: '20px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--e-muted)' }}>Já tem conta? </span>
            <Link to="/login" style={{ fontSize: '0.85rem', color: 'var(--e-gold)', textDecoration: 'none', fontWeight: 500 }}>
              Entrar
            </Link>
          </div>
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
