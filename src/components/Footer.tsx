import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer style={{
      background: 'var(--e-deep)',
      borderTop: '1px solid rgba(200, 164, 122, 0.1)',
      padding: '60px 40px 40px',
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '48px',
          marginBottom: '56px',
        }}>
          {/* Brand */}
          <div>
            <div style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '1.6rem',
              color: 'var(--e-cream)',
              fontStyle: 'italic',
              marginBottom: '8px',
            }}>
              7ª Essência
            </div>
            <p style={{
              fontSize: '0.85rem',
              color: 'var(--e-muted)',
              lineHeight: '1.8',
              maxWidth: '260px',
            }}>
              O lugar onde mulheres lembram quem elas são.
            </p>
            <div style={{ marginTop: '24px', display: 'flex', gap: '16px' }}>
              {['✦', '◇', '✧'].map((s, i) => (
                <span key={i} style={{ color: 'var(--e-gold)', opacity: 0.5, fontSize: '0.8rem' }}>{s}</span>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '20px', fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
              Portal
            </h4>
            {[
              { to: '/', label: 'Início' },
              { to: '/jornada', label: 'Jornada da Essência' },
              { to: '/comunidade', label: 'Círculo da Essência' },
              { to: '/testemunhos', label: 'Histórias Reais' },
            ].map(l => (
              <Link key={l.to} to={l.to} style={{
                display: 'block',
                marginBottom: '12px',
                textDecoration: 'none',
                fontSize: '0.88rem',
                color: 'var(--e-muted)',
                transition: 'color 0.3s',
              }}
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--e-cream)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--e-muted)')}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Club */}
          <div>
            <h4 style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '20px', fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
              Clube da 7ª Essência
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)', lineHeight: '1.8', marginBottom: '20px' }}>
              Acesso completo à jornada, encontros online e comunidade profunda.
            </p>
            <Link to="/comunidade" className="btn-ghost" style={{ fontSize: '0.65rem', padding: '11px 24px' }}>
              Saiba mais
            </Link>
          </div>

          {/* Newsletter */}
          <div>
            <h4 style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '20px', fontFamily: 'Inter, sans-serif', fontWeight: 500 }}>
              Receba mensagens
            </h4>
            <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)', marginBottom: '16px' }}>
              Palavras que chegam quando você mais precisa.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <input
                type="email"
                placeholder="seu@email.com"
                className="input-essence"
                style={{ borderRadius: '50px', padding: '11px 20px', fontSize: '0.82rem', flex: 1, minWidth: '160px' }}
              />
              <button className="btn-essence" style={{ fontSize: '0.65rem', padding: '11px 20px', whiteSpace: 'nowrap' }}>
                Entrar
              </button>
            </div>
          </div>
        </div>

        <div className="divider" style={{ marginBottom: '28px' }} />

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--e-muted)' }}>
            © 2025 7ª Essência · Todos os direitos reservados
          </span>
          <span style={{
            fontFamily: 'Playfair Display, serif',
            fontStyle: 'italic',
            fontSize: '0.82rem',
            color: 'var(--e-gold)',
            opacity: 0.7,
          }}>
            "Você não está sozinha."
          </span>
        </div>
      </div>
    </footer>
  );
}
