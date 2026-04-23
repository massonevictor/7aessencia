import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_URL, TOKEN_KEY } from '../config';

interface Testimonial {
  id: number;
  before_text: string;
  after_text: string;
  name_display: string;
  city: string | null;
  phase: string;
  is_anonymous: number;
}

async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API_URL}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((opts.headers ?? {}) as Record<string, string>),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Erro');
  return data;
}

const phaseColors: Record<string, string> = {
  Eternas: '#8B7FC7',
  Renascida: '#C17F8A',
  Ascendida: '#7FAFB8',
  Criadora: '#C9A47A',
  Radiante: '#E2C49E',
};

const filters = ['Todas', 'Eternas', 'Renascida', 'Ascendida', 'Criadora', 'Radiante'];

export function Testemunhos() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('Todas');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ before: '', after: '', name: '', city: '', phase: 'Eternas', anonymous: false });
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    apiFetch('/testimonials')
      .then(data => setTestimonials(data.testimonials as Testimonial[]))
      .catch((err) => setApiError((err as Error).message));
  }, []);

  const filtered = filter === 'Todas' ? testimonials : testimonials.filter(t => t.phase === filter);

  const handleSubmit = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const data = await apiFetch('/testimonials', {
        method: 'POST',
        body: JSON.stringify({
          before_text: form.before,
          after_text: form.after,
          name_display: form.name,
          city: form.city || null,
          phase: form.phase,
          is_anonymous: form.anonymous,
        }),
      });
      setSuccessMsg(data.message as string);
      setApiError('');
      setForm({ before: '', after: '', name: '', city: '', phase: 'Eternas', anonymous: false });
      setShowForm(false);
    } catch (err) {
      setApiError((err as Error).message);
    }
  };

  return (
    <div style={{ paddingTop: '100px' }}>
      {/* Header */}
      <section style={{ padding: 'clamp(60px, 10vw, 80px) 16px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 0%, rgba(193,127,138,0.08) 0%, transparent 60%)',
          pointerEvents: 'none',
        }} />
        <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '16px' }}>
          🌸 Histórias Reais
        </p>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', color: 'var(--e-cream)', marginBottom: '20px' }}>
          Mulheres que se <em>encontraram</em>
        </h1>
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
          color: 'var(--e-muted)',
          maxWidth: '580px',
          margin: '0 auto 40px',
          fontStyle: 'italic',
          lineHeight: '1.8',
        }}>
          Cada história aqui é real. Cada dor, cada virada, cada vitória pequena que mudou tudo.
        </p>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-essence"
        >
          Compartilhar minha história
        </button>
      </section>

      {/* Submit form */}
      {showForm && (
        <section style={{ padding: '0 24px 60px', maxWidth: '700px', margin: '0 auto' }}>
          <div className="glass" style={{ borderRadius: '24px', padding: '40px' }}>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--e-cream)', marginBottom: '8px', fontStyle: 'italic' }}>
              Sua história importa.
            </h3>
            <p style={{ color: 'var(--e-muted)', fontSize: '0.88rem', marginBottom: '32px' }}>
              Pode ser anônima. O que importa é que seja verdadeira.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-gold)', display: 'block', marginBottom: '8px' }}>
                  Antes — Como você se sentia?
                </label>
                <textarea
                  className="input-essence"
                  placeholder="Eu vivia..."
                  value={form.before}
                  onChange={e => setForm({ ...form, before: e.target.value })}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-gold)', display: 'block', marginBottom: '8px' }}>
                  Depois — O que mudou?
                </label>
                <textarea
                  className="input-essence"
                  placeholder="Hoje eu..."
                  value={form.after}
                  onChange={e => setForm({ ...form, after: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-gold)', display: 'block', marginBottom: '8px' }}>
                    Nome (ou apelido)
                  </label>
                  <input
                    className="input-essence"
                    placeholder="Seu nome"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-gold)', display: 'block', marginBottom: '8px' }}>
                    Cidade
                  </label>
                  <input
                    className="input-essence"
                    placeholder="De onde você é"
                    value={form.city}
                    onChange={e => setForm({ ...form, city: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.72rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-gold)', display: 'block', marginBottom: '8px' }}>
                  Fase da jornada
                </label>
                <select
                  className="input-essence"
                  value={form.phase}
                  onChange={e => setForm({ ...form, phase: e.target.value })}
                  style={{ cursor: 'pointer' }}
                >
                  {['Eternas', 'Renascida', 'Ascendida', 'Criadora', 'Radiante'].map(p => (
                    <option key={p} value={p} style={{ background: 'var(--e-deep)' }}>{p}</option>
                  ))}
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.anonymous}
                  onChange={e => setForm({ ...form, anonymous: e.target.checked })}
                  style={{ accentColor: 'var(--e-gold)', width: 16, height: 16 }}
                />
                <span style={{ fontSize: '0.85rem', color: 'var(--e-muted)' }}>
                  Quero compartilhar como Anônima
                </span>
              </label>
              <button
                className="btn-essence"
                style={{ marginTop: '8px' }}
                onClick={handleSubmit}
              >
                Enviar minha história
              </button>
            </div>
          </div>
        </section>
      )}

      {(apiError || successMsg) && (
        <section style={{ padding: '0 24px 24px', maxWidth: '1100px', margin: '0 auto' }}>
          {apiError && (
            <p style={{ fontSize: '0.85rem', color: '#f08080' }}>{apiError}</p>
          )}
          {successMsg && (
            <p style={{ fontSize: '0.85rem', color: '#a0e0a0' }}>{successMsg}</p>
          )}
        </section>
      )}

      {/* Filters */}
      <section style={{ padding: '0 24px 40px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '48px' }}>
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                background: filter === f ? 'rgba(200,164,122,0.15)' : 'transparent',
                border: `1px solid ${filter === f ? 'rgba(200,164,122,0.4)' : 'rgba(200,164,122,0.12)'}`,
                borderRadius: '50px',
                padding: '8px 20px',
                cursor: 'pointer',
                color: filter === f ? 'var(--e-gold)' : 'var(--e-muted)',
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.78rem',
                letterSpacing: '0.05em',
                transition: 'all 0.3s',
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '24px',
          marginBottom: '60px',
        }}>
          {filtered.map((t) => (
            <div key={t.id} className="glass-light card-hover" style={{ borderRadius: '20px', padding: '36px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
                <div style={{
                  fontSize: '0.65rem',
                  letterSpacing: '0.15em',
                  textTransform: 'uppercase',
                  color: phaseColors[t.phase] || 'var(--e-gold)',
                  background: `${phaseColors[t.phase]}12` || 'rgba(200,164,122,0.1)',
                  border: `1px solid ${phaseColors[t.phase]}30` || 'rgba(200,164,122,0.2)',
                  padding: '5px 12px',
                  borderRadius: '50px',
                }}>
                  {t.phase}
                </div>
                <span style={{ fontSize: '1.3rem' }}>{t.is_anonymous ? '🌸' : '✨'}</span>
              </div>

              {/* Before */}
              <div style={{ marginBottom: '20px' }}>
                <p style={{
                  fontSize: '0.65rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--e-muted)',
                  marginBottom: '10px',
                }}>
                  Antes
                </p>
                <p style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '1rem',
                  color: 'var(--e-muted)',
                  lineHeight: '1.8',
                  fontStyle: 'italic',
                }}>
                  "{t.before_text}"
                </p>
              </div>

              <div style={{ width: '100%', height: 1, background: 'linear-gradient(90deg, transparent, rgba(200,164,122,0.2), transparent)', margin: '20px 0' }} />

              {/* After */}
              <div style={{ marginBottom: '24px' }}>
                <p style={{
                  fontSize: '0.65rem',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--e-gold)',
                  marginBottom: '10px',
                }}>
                  Hoje
                </p>
                <p style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: '1.05rem',
                  color: 'var(--e-text)',
                  lineHeight: '1.8',
                  fontStyle: 'italic',
                }}>
                  "{t.after_text}"
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  background: 'rgba(184,118,138,0.12)',
                  border: '1px solid rgba(184,118,138,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.9rem',
                }}>
                  {t.is_anonymous ? '🌸' : '✨'}
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--e-cream)', fontWeight: 500 }}>{t.name_display}</div>
                  {t.city && <div style={{ fontSize: '0.72rem', color: 'var(--e-muted)' }}>{t.city}</div>}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div style={{
          textAlign: 'center',
          padding: '60px 40px',
          background: 'rgba(18,13,30,0.5)',
          borderRadius: '24px',
          border: '1px solid rgba(200,164,122,0.1)',
        }}>
          <h3 style={{ fontSize: '1.8rem', color: 'var(--e-cream)', fontStyle: 'italic', marginBottom: '16px' }}>
            A sua história também importa.
          </h3>
          <p style={{ color: 'var(--e-muted)', marginBottom: '32px', maxWidth: '500px', margin: '0 auto 32px' }}>
            Talvez alguém precise ouvir exatamente o que você viveu para acreditar que é possível para ela também.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-essence" onClick={() => { setShowForm(true); window.scrollTo({ top: 400, behavior: 'smooth' }); }}>
              Compartilhar minha história
            </button>
            <Link to="/comunidade" className="btn-ghost">Entrar no Círculo</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
