import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { MusicPlayer } from '../components/MusicPlayer';
import { API_URL, TOKEN_KEY } from '../config';

type Section = 'inicio' | 'jornada' | 'circulo' | 'conteudos' | 'perfil';

const phases = [
  { name: 'Eternas', color: '#8B7FC7', symbol: '✦', tag: 'Início', free: true },
  { name: 'Renascida', color: '#C17F8A', symbol: '◈', tag: 'Transformação', free: true },
  { name: 'Ascendida', color: '#7FAFB8', symbol: '◇', tag: 'Conexão', free: false },
  { name: 'Criadora', color: '#C9A47A', symbol: '✧', tag: 'Poder', free: false },
  { name: 'Radiante', color: '#E2C49E', symbol: '★', tag: 'Plenitude', free: false },
];

interface Post {
  id: number;
  content: string;
  phase: string;
  created_at: string;
  author_name: string;
  author_avatar: string;
}

interface ContentItem {
  id: number;
  title: string;
  type: string;
  description: string | null;
  duration: string | null;
  is_free: number;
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
  Eternas: '#8B7FC7', Renascida: '#C17F8A',
  Ascendida: '#7FAFB8', Criadora: '#C9A47A', Radiante: '#E2C49E',
};

const contentTypeLabel: Record<string, string> = {
  audio: 'Áudio',
  text: 'Texto',
  workshop: 'Workshop',
  exercise: 'Exercício',
  video: 'Vídeo',
};

const contentTypeIcon: Record<string, string> = {
  audio: '🎧',
  text: '📖',
  workshop: '🎙️',
  exercise: '✍️',
  video: '🎬',
};

function LockOverlay({ onUpgrade }: { onUpgrade: () => void }) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      background: 'rgba(10,7,16,0.75)',
      backdropFilter: 'blur(6px)',
      borderRadius: 'inherit',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '12px',
      zIndex: 10,
    }}>
      <div style={{ fontSize: '1.6rem' }}>🔒</div>
      <p style={{ fontSize: '0.82rem', color: 'var(--e-muted)', textAlign: 'center', maxWidth: '200px', lineHeight: '1.6' }}>
        Exclusivo para membros do Clube da 7ª Essência
      </p>
      <button className="btn-essence" style={{ fontSize: '0.65rem', padding: '10px 20px' }} onClick={onUpgrade}>
        Fazer upgrade
      </button>
    </div>
  );
}

export function Portal() {
  const { user, logout, upgrade } = useAuth();
  const location = useLocation();
  const [section, setSection] = useState<Section>(
    (location.state as { upgrade?: boolean })?.upgrade ? 'perfil' : 'inicio'
  );
  const [showUpgradeModal, setShowUpgradeModal] = useState(
    !!(location.state as { upgrade?: boolean })?.upgrade
  );
  const [newPost, setNewPost] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [upgradeMsg, setUpgradeMsg] = useState('');
  const [isRequestingUpgrade, setIsRequestingUpgrade] = useState(false);
  const [postError, setPostError] = useState('');

  const isMember = user?.tier === 'member' || user?.tier === 'admin';
  const hasPendingUpgrade = !!user?.upgradeRequestedAt;

  useEffect(() => {
    apiFetch('/posts?limit=20')
      .then(data => setPosts(data.posts as Post[]))
      .catch(() => setPosts([]));

    apiFetch('/content')
      .then(data => setContentItems(data.content as ContentItem[]))
      .catch(() => setContentItems([]));
  }, []);

  const handlePost = async () => {
    if (!newPost.trim()) return;
    try {
      const data = await apiFetch('/posts', {
        method: 'POST',
        body: JSON.stringify({
          content: newPost,
          phase: 'Eternas',
          is_anonymous: false,
        }),
      });
      setPosts((prev) => [data.post as Post, ...prev]);
      setNewPost('');
      setPostError('');
    } catch (err) {
      setPostError((err as Error).message);
    }
  };

  const requestUpgrade = async () => {
    setIsRequestingUpgrade(true);
    const result = await upgrade();
    setIsRequestingUpgrade(false);
    if (!result.ok) {
      setUpgradeMsg(result.error ?? 'Erro ao solicitar upgrade');
      return;
    }
    setUpgradeMsg(result.message ?? 'Solicitação enviada com sucesso');
  };

  const navItems: { key: Section; label: string; icon: string }[] = [
    { key: 'inicio', label: 'Início', icon: '◇' },
    { key: 'jornada', label: 'Minha Jornada', icon: '✦' },
    { key: 'circulo', label: 'Círculo', icon: '◈' },
    { key: 'conteudos', label: 'Conteúdos', icon: '♫' },
    { key: 'perfil', label: 'Perfil', icon: '✧' },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <aside style={{
        width: '240px',
        flexShrink: 0,
        background: 'rgba(18,13,30,0.9)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(200,164,122,0.1)',
        display: 'flex',
        flexDirection: 'column',
        padding: '32px 0',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 50,
      }} className="portal-sidebar">
        {/* Logo */}
        <div style={{ padding: '0 24px 32px' }}>
          <Link to="/" style={{ textDecoration: 'none' }}>
            <div style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '1.3rem',
              color: 'var(--e-cream)',
              fontStyle: 'italic',
            }}>7ª Essência</div>
            <div style={{ fontSize: '0.58rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginTop: '2px' }}>
              Portal
            </div>
          </Link>
        </div>

        <div style={{ width: '100%', height: 1, background: 'rgba(200,164,122,0.08)', marginBottom: '24px' }} />

        {/* User card */}
        <div style={{ padding: '0 20px 24px' }}>
          <div style={{
            background: 'rgba(200,164,122,0.06)',
            border: '1px solid rgba(200,164,122,0.12)',
            borderRadius: '14px',
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: 'rgba(184,118,138,0.15)',
              border: '1px solid rgba(184,118,138,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem', flexShrink: 0,
            }}>
              {user?.avatar}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.88rem', color: 'var(--e-cream)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user?.name}
              </div>
              <div style={{
                fontSize: '0.6rem',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: isMember ? 'var(--e-gold)' : 'var(--e-muted)',
                marginTop: '2px',
              }}>
                {isMember ? '✦ Membro' : 'Gratuita'}
              </div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0 12px' }}>
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setSection(item.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                width: '100%',
                padding: '12px 16px',
                borderRadius: '12px',
                border: 'none',
                background: section === item.key ? 'rgba(200,164,122,0.1)' : 'transparent',
                cursor: 'pointer',
                color: section === item.key ? 'var(--e-cream)' : 'var(--e-muted)',
                textAlign: 'left',
                fontSize: '0.88rem',
                transition: 'all 0.2s',
                marginBottom: '4px',
              }}
              onMouseEnter={e => { if (section !== item.key) e.currentTarget.style.background = 'rgba(200,164,122,0.05)'; }}
              onMouseLeave={e => { if (section !== item.key) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{ color: section === item.key ? 'var(--e-gold)' : 'inherit', width: '16px' }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        {/* Bottom */}
        <div style={{ padding: '24px 12px 0' }}>
          {!isMember && (
            <button
              onClick={() => setShowUpgradeModal(true)}
              style={{
                display: 'block',
                width: '100%',
                background: 'linear-gradient(135deg, rgba(184,118,138,0.15), rgba(201,164,122,0.15))',
                border: '1px solid rgba(200,164,122,0.25)',
                borderRadius: '12px',
                padding: '14px 16px',
                cursor: 'pointer',
                textAlign: 'center',
                marginBottom: '12px',
              }}
            >
              <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '4px' }}>
                ✦ Clube da 7ª Essência
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--e-muted)' }}>Fazer upgrade</div>
            </button>
          )}
          {user?.tier === 'admin' && (
            <Link to="/admin" style={{
              display: 'block',
              fontSize: '0.75rem',
              color: 'var(--e-gold)',
              textDecoration: 'none',
              padding: '8px 16px',
              marginBottom: '4px',
            }}>
              👑 Área Admin
            </Link>
          )}
          <Link to="/" style={{
            display: 'block',
            fontSize: '0.75rem',
            color: 'var(--e-muted)',
            textDecoration: 'none',
            padding: '8px 16px',
            marginBottom: '8px',
          }}>
            ← Site público
          </Link>
          <button
            onClick={logout}
            style={{
              display: 'block',
              width: '100%',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.75rem',
              color: 'var(--e-muted)',
              padding: '8px 16px',
              textAlign: 'left',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--e-rose-light)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--e-muted)')}
          >
            Sair
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, marginLeft: '240px', padding: '48px 40px', maxWidth: 'calc(100vw - 240px)' }} className="portal-main">

        {/* ── INÍCIO ── */}
        {section === 'inicio' && (
          <div>
            <div style={{ marginBottom: '48px' }}>
              <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '12px' }}>
                Bem-vinda de volta
              </p>
              <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.8rem)', color: 'var(--e-cream)', marginBottom: '12px' }}>
                Olá, <em>{user?.name}</em> {user?.avatar}
              </h1>
              <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--e-muted)' }}>
                O portal te aguardava. O que você está sentindo hoje?
              </p>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px', marginBottom: '40px' }}>
              {[
                { label: 'Fase atual', value: phases[Math.min((user?.currentPhase ?? 1) - 1, 4)].name, color: 'var(--e-gold)' },
                { label: 'Membro desde', value: user?.joinedAt ?? '-', color: 'var(--e-rose-light)' },
                { label: 'Acesso', value: user?.tier === 'admin' ? 'Admin 👑' : isMember ? 'Clube ✦' : 'Gratuito', color: user?.tier === 'admin' ? 'var(--e-gold)' : isMember ? 'var(--e-gold)' : 'var(--e-muted)' },
              ].map((s, i) => (
                <div key={i} className="glass" style={{ borderRadius: '16px', padding: '20px' }}>
                  <div style={{ fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-muted)', marginBottom: '8px' }}>{s.label}</div>
                  <div style={{ fontSize: '1rem', color: s.color, fontFamily: 'Playfair Display, serif', fontStyle: 'italic' }}>{s.value}</div>
                </div>
              ))}
            </div>

            {/* Quick links */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '40px' }}>
              {[
                { icon: '✦', title: 'Continuar Jornada', desc: `Fase ${user?.currentPhase}: ${phases[Math.min((user?.currentPhase ?? 1) - 1, 4)].name}`, action: () => setSection('jornada'), color: '#8B7FC7' },
                { icon: '◈', title: 'Ver o Círculo', desc: '4 novas mensagens', action: () => setSection('circulo'), color: '#C17F8A' },
                { icon: '♫', title: 'Conteúdos', desc: isMember ? '6 exclusivos disponíveis' : 'Upgrade para acessar', action: () => setSection('conteudos'), color: '#C9A47A' },
              ].map((q, i) => (
                <button key={i} onClick={q.action} style={{
                  background: `${q.color}0d`,
                  border: `1px solid ${q.color}25`,
                  borderRadius: '18px',
                  padding: '24px',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.3s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = `${q.color}50`; e.currentTarget.style.transform = 'translateY(-3px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = `${q.color}25`; e.currentTarget.style.transform = 'none'; }}
                >
                  <div style={{ fontSize: '1.4rem', color: q.color, marginBottom: '12px' }}>{q.icon}</div>
                  <div style={{ fontSize: '0.95rem', color: 'var(--e-cream)', marginBottom: '4px', fontFamily: 'Playfair Display, serif', fontStyle: 'italic' }}>{q.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--e-muted)' }}>{q.desc}</div>
                </button>
              ))}
            </div>

            {/* Player */}
            <div style={{ marginBottom: '40px' }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-muted)', marginBottom: '16px' }}>
                ♫ Ouça agora
              </p>
              <MusicPlayer />
            </div>

            {/* Upgrade banner (free users) */}
            {!isMember && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(184,118,138,0.1), rgba(201,164,122,0.08))',
                border: '1px solid rgba(200,164,122,0.2)',
                borderRadius: '20px',
                padding: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '20px',
              }}>
                <div>
                  <div style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '8px' }}>✦ Clube da 7ª Essência</div>
                  <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', fontStyle: 'italic', marginBottom: '6px' }}>
                    Vá mais fundo na jornada.
                  </p>
                  <p style={{ fontSize: '0.82rem', color: 'var(--e-muted)' }}>
                    Acesso às fases 3, 4 e 5 · Conteúdos exclusivos · Encontros online · R$ 19,90/mês
                  </p>
                </div>
                <button className="btn-essence" onClick={() => setShowUpgradeModal(true)}>
                  Fazer upgrade
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── JORNADA ── */}
        {section === 'jornada' && (
          <div>
            <div style={{ marginBottom: '40px' }}>
              <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '12px' }}>✦ Minha Jornada</p>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: 'var(--e-cream)' }}>5 fases de <em>transformação</em></h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
              {phases.map((phase, i) => {
                const locked = !phase.free && !isMember;
                return (
                  <div key={phase.name} style={{ position: 'relative', borderRadius: '20px', overflow: 'hidden' }}>
                    <div className="glass card-hover" style={{
                      borderRadius: '20px',
                      padding: '28px 24px',
                      opacity: locked ? 0.5 : 1,
                      filter: locked ? 'grayscale(0.5)' : 'none',
                    }}>
                      <div style={{
                        width: 44, height: 44, borderRadius: '50%',
                        background: `${phase.color}18`, border: `1px solid ${phase.color}40`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px', fontSize: '1.1rem', color: phase.color,
                      }}>{phase.symbol}</div>
                      <div style={{ fontSize: '0.6rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: phase.color, textAlign: 'center', marginBottom: '8px' }}>
                        Fase {i + 1} · {phase.tag}
                      </div>
                      <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', textAlign: 'center', fontStyle: 'italic', marginBottom: '12px' }}>
                        {phase.name}
                      </h3>
                      {!locked && (
                        <div style={{
                          display: 'inline-block',
                          width: '100%',
                          height: '4px',
                          background: 'rgba(200,164,122,0.1)',
                          borderRadius: '2px',
                          marginBottom: '16px',
                          overflow: 'hidden',
                        }}>
                          <div style={{
                            width: i < (user?.currentPhase ?? 1) ? '100%' : i === (user?.currentPhase ?? 1) - 1 ? '40%' : '0%',
                            height: '100%',
                            background: phase.color,
                            borderRadius: '2px',
                            transition: 'width 1s',
                          }} />
                        </div>
                      )}
                      <Link to="/jornada" style={{ display: 'block', textAlign: 'center', fontSize: '0.72rem', color: locked ? 'transparent' : 'var(--e-muted)', textDecoration: 'none', letterSpacing: '0.08em' }}>
                        {locked ? '–' : 'Acessar fase →'}
                      </Link>
                    </div>
                    {locked && <LockOverlay onUpgrade={() => setShowUpgradeModal(true)} />}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── CÍRCULO ── */}
        {section === 'circulo' && (
          <div>
            <div style={{ marginBottom: '40px' }}>
              <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '12px' }}>◈ Círculo da Essência</p>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: 'var(--e-cream)' }}>Você não está <em>sozinha.</em></h2>
            </div>

            <div className="glass" style={{ borderRadius: '20px', padding: '28px', marginBottom: '28px' }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '14px' }}>
                O que você está sentindo hoje?
              </p>
              <textarea
                className="input-essence"
                placeholder="Compartilhe aqui. Este espaço é seguro."
                value={newPost}
                onChange={e => setNewPost(e.target.value)}
                style={{ marginBottom: '14px', minHeight: '90px' }}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn-essence" style={{ fontSize: '0.68rem', padding: '10px 22px' }} onClick={handlePost}>
                  Compartilhar
                </button>
              </div>
              {postError && (
                <p style={{ fontSize: '0.78rem', color: '#f08080', marginTop: '10px' }}>
                  {postError}
                </p>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {posts.map((post) => (
                <div key={post.id} className="glass-light" style={{ borderRadius: '16px', padding: '20px 24px' }}>
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: `${phaseColors[post.phase] ?? '#8B7FC7'}15`,
                      border: `1px solid ${phaseColors[post.phase] ?? '#8B7FC7'}30`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '0.95rem', flexShrink: 0,
                    }}>{post.author_avatar}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '0.85rem', color: 'var(--e-cream)', fontWeight: 500 }}>{post.author_name}</span>
                        <span style={{
                          fontSize: '0.58rem', letterSpacing: '0.12em', textTransform: 'uppercase',
                          color: phaseColors[post.phase] ?? '#8B7FC7', background: `${phaseColors[post.phase] ?? '#8B7FC7'}12`,
                          padding: '2px 8px', borderRadius: '20px', border: `1px solid ${phaseColors[post.phase] ?? '#8B7FC7'}25`,
                        }}>{post.phase}</span>
                        <span style={{ fontSize: '0.7rem', color: 'var(--e-muted)', marginLeft: 'auto' }}>{formatRelativeTime(post.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.92rem', color: 'var(--e-text)', lineHeight: '1.7', paddingLeft: '48px' }}>{post.content}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── CONTEÚDOS ── */}
        {section === 'conteudos' && (
          <div>
            <div style={{ marginBottom: '40px' }}>
              <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '12px' }}>♫ Conteúdos</p>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: 'var(--e-cream)' }}>Exclusivos para <em>você.</em></h2>
            </div>

            {!isMember && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(184,118,138,0.1), rgba(201,164,122,0.08))',
                border: '1px solid rgba(200,164,122,0.2)',
                borderRadius: '20px', padding: '28px', marginBottom: '32px',
                display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.65rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '8px' }}>🔒 Conteúdo exclusivo</div>
                  <p style={{ fontSize: '0.88rem', color: 'var(--e-muted)' }}>Os conteúdos abaixo são exclusivos para membros do Clube da 7ª Essência.</p>
                </div>
                <button className="btn-essence" style={{ whiteSpace: 'nowrap' }} onClick={() => setShowUpgradeModal(true)}>
                  Fazer upgrade
                </button>
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
              {contentItems.map((item) => {
                const locked = !isMember && !item.is_free;
                return (
                  <div key={item.id} style={{ position: 'relative', borderRadius: '18px', overflow: 'hidden' }}>
                    <div className="glass card-hover" style={{
                      borderRadius: '18px', padding: '24px',
                      opacity: locked ? 0.4 : 1,
                      filter: locked ? 'grayscale(0.3)' : 'none',
                    }}>
                      <div style={{ fontSize: '1.8rem', marginBottom: '14px' }}>{contentTypeIcon[item.type] ?? '✨'}</div>
                      <div style={{ fontSize: '0.6rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '8px' }}>
                        {contentTypeLabel[item.type] ?? item.type}
                      </div>
                      <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1rem', color: 'var(--e-cream)', marginBottom: '8px', fontStyle: 'italic', lineHeight: '1.4' }}>{item.title}</div>
                      {item.description && <div style={{ fontSize: '0.8rem', color: 'var(--e-muted)', marginBottom: '6px' }}>{item.description}</div>}
                      {item.duration && <div style={{ fontSize: '0.75rem', color: 'var(--e-muted)' }}>{item.duration}</div>}
                    </div>
                    {locked && <LockOverlay onUpgrade={() => setShowUpgradeModal(true)} />}
                  </div>
                );
              })}
              {contentItems.length === 0 && (
                <div className="glass" style={{ borderRadius: '18px', padding: '24px' }}>
                  <p style={{ color: 'var(--e-muted)', fontSize: '0.88rem' }}>
                    Ainda não há conteúdos publicados. A administradora pode cadastrar novos itens no painel admin.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── PERFIL ── */}
        {section === 'perfil' && (
          <div style={{ maxWidth: '600px' }}>
            <div style={{ marginBottom: '40px' }}>
              <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '12px' }}>✧ Meu Perfil</p>
              <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', color: 'var(--e-cream)' }}>Sua <em>essência.</em></h2>
            </div>

            <div className="glass" style={{ borderRadius: '24px', padding: '36px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px' }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: 'rgba(184,118,138,0.15)',
                  border: '2px solid rgba(184,118,138,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1.8rem',
                }}>
                  {user?.avatar}
                </div>
                <div>
                  <div style={{ fontSize: '1.2rem', color: 'var(--e-cream)', fontFamily: 'Playfair Display, serif', fontStyle: 'italic', marginBottom: '4px' }}>{user?.name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--e-muted)' }}>{user?.email}</div>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    background: isMember ? 'rgba(201,164,122,0.1)' : 'rgba(160,136,120,0.1)',
                    border: `1px solid ${isMember ? 'rgba(201,164,122,0.3)' : 'rgba(160,136,120,0.2)'}`,
                    borderRadius: '50px',
                    padding: '4px 12px',
                    marginTop: '8px',
                    fontSize: '0.68rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: isMember ? 'var(--e-gold)' : 'var(--e-muted)',
                  }}>
                    {isMember ? '✦ Clube da 7ª Essência' : 'Acesso gratuito'}
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { label: 'Membro desde', value: user?.joinedAt },
                  { label: 'Fase atual', value: `${user?.currentPhase} — ${phases[Math.min((user?.currentPhase ?? 1) - 1, 4)].name}` },
                ].map((row, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid rgba(200,164,122,0.08)' }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--e-muted)' }}>{row.label}</span>
                    <span style={{ fontSize: '0.85rem', color: 'var(--e-text)' }}>{row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {!isMember && (
              <div style={{
                background: 'linear-gradient(135deg, rgba(184,118,138,0.1), rgba(201,164,122,0.08))',
                border: '1px solid rgba(200,164,122,0.2)',
                borderRadius: '24px', padding: '32px', marginBottom: '24px', textAlign: 'center',
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '16px' }}>✦</div>
                <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: 'var(--e-cream)', fontStyle: 'italic', marginBottom: '8px' }}>
                  Clube da 7ª Essência
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)', lineHeight: '1.8', marginBottom: '24px' }}>
                  Acesse as fases 3, 4 e 5 da jornada, conteúdos exclusivos, encontros online e a comunidade profunda — por R$ 19,90/mês.
                </p>
                <button className="btn-essence" onClick={() => setShowUpgradeModal(true)}>
                  Fazer upgrade agora
                </button>
                {hasPendingUpgrade && (
                  <p style={{ fontSize: '0.8rem', color: 'var(--e-muted)', marginTop: '12px' }}>
                    Solicitação enviada. Aguardando confirmação manual do pagamento.
                  </p>
                )}
              </div>
            )}

            <button
              onClick={logout}
              className="btn-ghost"
              style={{ width: '100%', textAlign: 'center', borderColor: 'rgba(184,118,138,0.2)', color: 'var(--e-rose-light)' }}
            >
              Sair da conta
            </button>
          </div>
        )}
      </main>

      {/* Upgrade modal */}
      {showUpgradeModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 200,
          background: 'rgba(10,7,16,0.85)',
          backdropFilter: 'blur(12px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '24px',
        }} onClick={() => setShowUpgradeModal(false)}>
          <div className="glass" style={{
            borderRadius: '28px', padding: '48px 40px',
            maxWidth: '500px', width: '100%',
            textAlign: 'center',
          }} onClick={e => e.stopPropagation()}>
            <div style={{ fontSize: '2.5rem', marginBottom: '20px' }}>✦</div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.8rem', color: 'var(--e-cream)', fontStyle: 'italic', marginBottom: '8px' }}>
              Clube da 7ª Essência
            </h2>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--e-muted)', marginBottom: '28px' }}>
              Para quem quer ir mais fundo.
            </p>
            {[
              '✦ Jornada completa — fases 3, 4 e 5',
              '◈ Comunidade profunda e privada',
              '♫ Áudios, meditações e textos exclusivos',
              '◇ Encontros online mensais',
            ].map((f, i) => (
              <div key={i} style={{ textAlign: 'left', fontSize: '0.88rem', color: 'var(--e-text)', padding: '10px 0', borderBottom: '1px solid rgba(200,164,122,0.08)' }}>{f}</div>
            ))}
            <div style={{ margin: '28px 0 24px' }}>
              <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.8rem', color: 'var(--e-cream)', fontStyle: 'italic' }}>R$ 19,90</span>
              <span style={{ fontSize: '1rem', color: 'var(--e-muted)' }}>/mês</span>
            </div>
            <button
              className="btn-essence"
              style={{ width: '100%', textAlign: 'center', marginBottom: '12px', opacity: hasPendingUpgrade ? 0.7 : 1 }}
              onClick={requestUpgrade}
              disabled={isRequestingUpgrade || hasPendingUpgrade}
            >
              {hasPendingUpgrade ? 'Solicitação já enviada' : isRequestingUpgrade ? 'Enviando...' : 'Solicitar upgrade'}
            </button>
            {upgradeMsg && (
              <p style={{ fontSize: '0.8rem', color: 'var(--e-muted)', marginBottom: '12px' }}>{upgradeMsg}</p>
            )}
            <button onClick={() => setShowUpgradeModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.78rem', color: 'var(--e-muted)' }}>
              Talvez depois
            </button>
          </div>
        </div>
      )}

      {/* Mobile bottom nav */}
      <nav className="portal-bottom-nav" style={{
        display: 'none',
        position: 'fixed',
        bottom: 0, left: 0, right: 0,
        zIndex: 100,
        background: 'rgba(12, 9, 20, 0.97)',
        backdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(200,164,122,0.12)',
        padding: '8px 0 env(safe-area-inset-bottom, 8px)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          {navItems.map(item => (
            <button
              key={item.key}
              onClick={() => setSection(item.key)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
                background: 'none', border: 'none', cursor: 'pointer',
                padding: '8px 12px',
                color: section === item.key ? 'var(--e-gold)' : 'var(--e-muted)',
                transition: 'color 0.2s',
                flex: 1,
              }}
            >
              <span style={{ fontSize: '1.1rem', lineHeight: 1 }}>{item.icon}</span>
              <span style={{ fontSize: '0.58rem', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{item.label}</span>
            </button>
          ))}
        </div>
      </nav>

      {/* Mobile top bar */}
      <header className="portal-top-bar" style={{
        display: 'none',
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 90,
        background: 'rgba(12, 9, 20, 0.97)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(200,164,122,0.1)',
        padding: '14px 20px',
        alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem', color: 'var(--e-cream)', fontStyle: 'italic' }}>7ª Essência</span>
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {!isMember && (
            <button onClick={() => setShowUpgradeModal(true)} style={{
              background: 'rgba(200,164,122,0.1)', border: '1px solid rgba(200,164,122,0.25)',
              borderRadius: '50px', padding: '6px 12px', cursor: 'pointer',
              fontSize: '0.62rem', letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--e-gold)',
            }}>✦ Upgrade</button>
          )}
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'rgba(184,118,138,0.15)', border: '1px solid rgba(184,118,138,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem',
          }}>{user?.avatar}</div>
        </div>
      </header>

      <style>{`
        @media (max-width: 768px) {
          .portal-sidebar { display: none !important; }
          .portal-bottom-nav { display: block !important; }
          .portal-top-bar { display: flex !important; }
          .portal-main {
            margin-left: 0 !important;
            max-width: 100vw !important;
            padding: 80px 16px 100px !important;
          }
        }
      `}</style>
    </div>
  );
}
