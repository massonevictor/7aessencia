import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_URL, TOKEN_KEY } from '../config';

interface CommunityPost {
  id: number;
  content: string;
  author_name: string;
  author_avatar: string;
  phase: string;
  likes: number;
  liked_by_me: number;
  created_at: string;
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

function formatRelativeTime(input: string) {
  const date = new Date(input.replace(' ', 'T') + 'Z');
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'agora';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `há ${hours}h`;
  const days = Math.floor(hours / 24);
  return `há ${days} dia${days > 1 ? 's' : ''}`;
}

const phaseColors: Record<string, string> = {
  Eternas: '#8B7FC7',
  Renascida: '#C17F8A',
  Ascendida: '#7FAFB8',
  Criadora: '#C9A47A',
  Radiante: '#E2C49E',
};

const clubFeatures = [
  { icon: '◇', title: 'Comunidade profunda', desc: 'Espaço seguro para compartilhar sem julgamento' },
  { icon: '✦', title: 'Jornada completa', desc: 'Todas as fases com exercícios e reflexões guiadas' },
  { icon: '♫', title: 'Conteúdo exclusivo', desc: 'Áudios, meditações e textos liberados semanalmente' },
  { icon: '✧', title: 'Encontros online', desc: 'Rodas de conversa mensais com outras essências' },
];

export function Comunidade() {
  const { user, upgrade } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [newPost, setNewPost] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [phase, setPhase] = useState('Eternas');
  const [tab, setTab] = useState<'circulo' | 'clube'>('circulo');
  const [apiError, setApiError] = useState('');
  const [upgradeMsg, setUpgradeMsg] = useState('');
  const [requestingUpgrade, setRequestingUpgrade] = useState(false);

  useEffect(() => {
    apiFetch('/posts?limit=50')
      .then(data => setPosts(data.posts as CommunityPost[]))
      .catch((err) => setApiError((err as Error).message));
  }, []);

  const handleLike = async (id: number) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const current = posts.find(p => p.id === id);
    if (!current) return;

    setPosts(ps => ps.map(p => p.id === id
      ? { ...p, liked_by_me: p.liked_by_me ? 0 : 1, likes: p.liked_by_me ? Math.max(0, p.likes - 1) : p.likes + 1 }
      : p
    ));

    try {
      const data = await apiFetch(`/posts/${id}/like`, { method: 'POST' });
      setPosts(ps => ps.map(p => p.id === id
        ? { ...p, liked_by_me: data.liked ? 1 : 0 }
        : p
      ));
    } catch {
      setPosts(ps => ps.map(p => p.id === id ? current : p));
    }
  };

  const handlePost = async () => {
    if (!newPost.trim()) return;
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const data = await apiFetch('/posts', {
        method: 'POST',
        body: JSON.stringify({
          content: newPost,
          phase,
          is_anonymous: anonymous,
        }),
      });
      setPosts(prev => [data.post as CommunityPost, ...prev]);
      setNewPost('');
      setApiError('');
    } catch (err) {
      setApiError((err as Error).message);
    }
  };

  const handleUpgradeRequest = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setRequestingUpgrade(true);
    const result = await upgrade();
    setRequestingUpgrade(false);
    if (!result.ok) {
      setUpgradeMsg(result.error ?? 'Erro ao solicitar upgrade');
      return;
    }
    setUpgradeMsg(result.message ?? 'Solicitação enviada com sucesso');
  };

  return (
    <div style={{ paddingTop: '100px' }}>
      {/* Header */}
      <section style={{ padding: 'clamp(60px, 10vw, 80px) 16px 40px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at 50% 0%, rgba(127,175,184,0.07) 0%, transparent 60%)',
          pointerEvents: 'none',
        }} />
        <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '16px' }}>
          ◈ Círculo da Essência
        </p>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', color: 'var(--e-cream)', marginBottom: '20px' }}>
          Você não está <em>sozinha.</em>
        </h1>
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
          color: 'var(--e-muted)',
          maxWidth: '580px',
          margin: '0 auto',
          fontStyle: 'italic',
          lineHeight: '1.8',
        }}>
          Um espaço onde mulheres compartilham vitórias pequenas, desabafam e se acolhem.
        </p>
      </section>

      {/* Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', padding: '0 24px 48px' }}>
        {[
          { key: 'circulo', label: 'Círculo da Essência' },
          { key: 'clube', label: 'Clube da 7ª Essência' },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key as 'circulo' | 'clube')}
            style={{
              background: tab === t.key ? 'linear-gradient(135deg, rgba(184,118,138,0.2), rgba(201,164,122,0.2))' : 'transparent',
              border: `1px solid ${tab === t.key ? 'rgba(200,164,122,0.4)' : 'rgba(200,164,122,0.12)'}`,
              borderRadius: '50px',
              padding: '12px 28px',
              cursor: 'pointer',
              color: tab === t.key ? 'var(--e-cream)' : 'var(--e-muted)',
              fontFamily: 'Inter, sans-serif',
              fontSize: '0.82rem',
              letterSpacing: '0.05em',
              transition: 'all 0.3s',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'circulo' && (
        <section style={{ padding: '0 24px 100px', maxWidth: '780px', margin: '0 auto' }}>
          {/* New post */}
          <div className="glass" style={{ borderRadius: '20px', padding: '28px', marginBottom: '32px' }}>
            <p style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '16px' }}>
              O que você está sentindo hoje?
            </p>
            <textarea
              className="input-essence"
              placeholder="Compartilhe uma vitória pequena, um desabafo, uma reflexão… este espaço é seu."
              value={newPost}
              onChange={e => setNewPost(e.target.value)}
              style={{ marginBottom: '16px', minHeight: '100px' }}
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                <select
                  className="input-essence"
                  value={phase}
                  onChange={e => setPhase(e.target.value)}
                  style={{ width: 'auto', padding: '8px 16px', fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  {['Eternas', 'Renascida', 'Ascendida', 'Criadora', 'Radiante'].map(p => (
                    <option key={p} value={p} style={{ background: 'var(--e-deep)' }}>{p}</option>
                  ))}
                </select>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.8rem', color: 'var(--e-muted)' }}>
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={e => setAnonymous(e.target.checked)}
                    style={{ accentColor: 'var(--e-gold)', width: 14, height: 14 }}
                  />
                  Anônima
                </label>
              </div>
              <button className="btn-essence" style={{ fontSize: '0.68rem', padding: '11px 24px' }} onClick={handlePost}>
                Compartilhar
              </button>
            </div>
            {apiError && (
              <p style={{ fontSize: '0.8rem', color: '#f08080', marginTop: '10px' }}>
                {apiError}
              </p>
            )}
          </div>

          {/* Posts */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {posts.map(post => (
              <div key={post.id} className="glass-light" style={{ borderRadius: '18px', padding: '24px 28px' }}>
                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: `${phaseColors[post.phase]}15`,
                    border: `1px solid ${phaseColors[post.phase]}30`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '1rem',
                    flexShrink: 0,
                  }}>
                    {post.author_avatar}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.88rem', color: 'var(--e-cream)', fontWeight: 500 }}>{post.author_name}</span>
                      <span style={{
                        fontSize: '0.6rem',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: phaseColors[post.phase],
                        background: `${phaseColors[post.phase]}12`,
                        padding: '3px 8px',
                        borderRadius: '20px',
                        border: `1px solid ${phaseColors[post.phase]}25`,
                      }}>
                        {post.phase}
                      </span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--e-muted)', marginLeft: 'auto' }}>{formatRelativeTime(post.created_at)}</span>
                    </div>
                  </div>
                </div>

                <p style={{
                  fontSize: '0.95rem',
                  color: 'var(--e-text)',
                  lineHeight: '1.7',
                  marginBottom: '16px',
                  paddingLeft: '54px',
                }}>
                  {post.content}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', paddingLeft: '54px' }}>
                  <button
                    onClick={() => handleLike(post.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      color: post.liked_by_me ? 'var(--e-rose-light)' : 'var(--e-muted)',
                      fontSize: '0.8rem',
                      transition: 'all 0.2s',
                      padding: '4px 0',
                    }}
                  >
                    <span style={{ fontSize: '1rem' }}>{post.liked_by_me ? '♥' : '♡'}</span>
                    <span>{post.likes}</span>
                  </button>
                  <span style={{ fontSize: '0.78rem', color: 'var(--e-muted)' }}>
                    {post.liked_by_me ? 'Você acolheu isso 🤍' : 'Acolher'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === 'clube' && (
        <section style={{ padding: '0 24px 100px', maxWidth: '900px', margin: '0 auto' }}>
          {/* Clube da 7ª Essência */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(184,118,138,0.08), rgba(201,164,122,0.08))',
            border: '1px solid rgba(200,164,122,0.2)',
            borderRadius: '28px',
            padding: '56px 48px',
            textAlign: 'center',
            marginBottom: '40px',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: '24px' }}>✦</div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', color: 'var(--e-cream)', marginBottom: '16px', fontStyle: 'italic' }}>
              Clube da 7ª Essência
            </h2>
            <p style={{
              fontFamily: 'Cormorant Garamond, serif',
              fontSize: '1.2rem',
              color: 'var(--e-muted)',
              maxWidth: '500px',
              margin: '0 auto 40px',
              fontStyle: 'italic',
              lineHeight: '1.8',
            }}>
              Para mulheres prontas para ir mais fundo.<br />
              Na jornada, na conexão, em si mesmas.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '16px',
              marginBottom: '48px',
              textAlign: 'left',
            }}>
              {clubFeatures.map((f, i) => (
                <div key={i} className="glass" style={{ borderRadius: '16px', padding: '24px 20px' }}>
                  <div style={{ fontSize: '1.4rem', color: 'var(--e-gold)', marginBottom: '12px' }}>{f.icon}</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--e-cream)', marginBottom: '6px', fontFamily: 'Playfair Display, serif', fontStyle: 'italic' }}>{f.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--e-muted)', lineHeight: '1.6' }}>{f.desc}</div>
                </div>
              ))}
            </div>

            <div style={{
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '32px',
            }}>
              <div style={{
                fontFamily: 'Playfair Display, serif',
                fontSize: '3rem',
                color: 'var(--e-cream)',
                fontStyle: 'italic',
              }}>
                R$ 19,90<span style={{ fontSize: '1.2rem', color: 'var(--e-muted)' }}>/mês</span>
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--e-muted)', letterSpacing: '0.08em' }}>
                cancele quando quiser
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="btn-essence" onClick={handleUpgradeRequest} disabled={requestingUpgrade || !!user?.upgradeRequestedAt}>
                {user?.upgradeRequestedAt ? 'Solicitação pendente' : requestingUpgrade ? 'Enviando...' : 'Entrar no Clube'}
              </button>
              <Link to="/jornada" className="btn-ghost">Ver a jornada primeiro</Link>
            </div>
            {upgradeMsg && (
              <p style={{ fontSize: '0.82rem', color: 'var(--e-muted)', marginTop: '14px' }}>{upgradeMsg}</p>
            )}
          </div>

          {/* Free vs Paid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
            <div className="glass" style={{ borderRadius: '20px', padding: '32px' }}>
              <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-muted)', marginBottom: '20px' }}>
                Gratuito
              </div>
              {['Ler histórias reais', 'Ouvir músicas das fases', 'Participar do Círculo', 'Reflexões básicas', 'Diário coletivo'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--e-muted)', fontSize: '0.85rem' }}>✓</span>
                  <span style={{ fontSize: '0.88rem', color: 'var(--e-muted)' }}>{item}</span>
                </div>
              ))}
            </div>
            <div style={{
              background: 'linear-gradient(135deg, rgba(184,118,138,0.1), rgba(201,164,122,0.08))',
              border: '1px solid rgba(200,164,122,0.25)',
              borderRadius: '20px',
              padding: '32px',
            }}>
              <div style={{ fontSize: '0.7rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '20px' }}>
                Clube — R$19,90/mês
              </div>
              {['Tudo do gratuito', 'Comunidade profunda e privada', 'Jornada guiada completa', 'Áudios e meditações exclusivos', 'Textos semanais', 'Encontros online mensais', 'Suporte da comunidade'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <span style={{ color: 'var(--e-gold)', fontSize: '0.85rem' }}>✦</span>
                  <span style={{ fontSize: '0.88rem', color: 'var(--e-text)' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
