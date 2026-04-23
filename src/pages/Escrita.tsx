import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { API_URL, TOKEN_KEY } from '../config';

const prompts = [
  'O que eu tenho fingido que está bem?',
  'Quando foi a última vez que me escolhi?',
  'O que eu precisava ouvir hoje?',
  'Que versão minha eu deixei pra trás que sinto falta?',
  'Se o medo não existisse, o que eu faria diferente?',
  'Carta pra mim mesma de 10 anos atrás.',
  'O que me faz sentir que estou viva de verdade?',
  'Quem eu me tornei que eu não queria ser?',
  'O que eu ainda preciso me perdoar?',
  'Como seria um dia perfeito — sendo eu mesma?',
];

interface DiaryEntry {
  id: number;
  content: string;
  phase: string;
  prompt: string | null;
  is_public?: number;
  created_at: string;
  author_name?: string;
  author_avatar?: string;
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

export function Escrita() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [selectedPrompt, setSelectedPrompt] = useState('');
  const [share, setShare] = useState(false);
  const [phase, setPhase] = useState('Eternas');
  const [saved, setSaved] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [publicEntries, setPublicEntries] = useState<DiaryEntry[]>([]);
  const [myEntries, setMyEntries] = useState<DiaryEntry[]>([]);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    apiFetch('/diary/public')
      .then(data => setPublicEntries(data.entries as DiaryEntry[]))
      .catch((err) => setApiError((err as Error).message));
  }, []);

  useEffect(() => {
    if (!user) {
      setMyEntries([]);
      return;
    }
    apiFetch('/diary')
      .then(data => setMyEntries(data.entries as DiaryEntry[]))
      .catch(() => setMyEntries([]));
  }, [user]);

  const handleSave = async () => {
    if (!text.trim()) return;
    if (!user) {
      navigate('/login');
      return;
    }
    try {
      const data = await apiFetch('/diary', {
        method: 'POST',
        body: JSON.stringify({
          content: text,
          phase,
          prompt: selectedPrompt || null,
          is_public: share,
        }),
      });
      const entry = data.entry as DiaryEntry;
      setMyEntries(prev => [entry, ...prev]);
      if (share) {
        const publicEntry: DiaryEntry = {
          ...entry,
          author_name: user.name,
          author_avatar: user.avatar,
        };
        setPublicEntries(prev => [publicEntry, ...prev.slice(0, 19)]);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      setText('');
      setSelectedPrompt('');
      setApiError('');
    } catch (err) {
      setApiError((err as Error).message);
    }
  };

  const nextPrompt = () => {
    setPromptIndex(i => (i + 1) % prompts.length);
    setSelectedPrompt(prompts[(promptIndex + 1) % prompts.length]);
    setText('');
  };

  return (
    <div style={{ paddingTop: '100px' }}>
      {/* Header */}
      <section style={{ padding: 'clamp(60px, 10vw, 80px) 16px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse at 50% 0%, rgba(201,164,122,0.07) 0%, transparent 60%)',
          pointerEvents: 'none',
        }} />
        <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '16px' }}>
          ✍ Espaço de Escrita
        </p>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', color: 'var(--e-cream)', marginBottom: '20px' }}>
          O diário que <em>te ouve.</em>
        </h1>
        <p style={{
          fontFamily: 'Cormorant Garamond, serif',
          fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
          color: 'var(--e-muted)',
          maxWidth: '560px',
          margin: '0 auto',
          fontStyle: 'italic',
          lineHeight: '1.8',
        }}>
          Escrever é uma forma de entender o que você sente antes mesmo de saber o que você pensa.
        </p>
      </section>

      <section style={{ padding: '0 24px 100px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '32px',
          alignItems: 'start',
        }}>
          {/* Writing area */}
          <div style={{ gridColumn: 'span 1' }}>
            {/* Prompt of the day */}
            <div style={{
              background: 'rgba(201,164,122,0.06)',
              border: '1px solid rgba(201,164,122,0.15)',
              borderRadius: '20px',
              padding: '28px',
              marginBottom: '20px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)' }}>
                  ✦ Pergunta do dia
                </p>
                <button
                  onClick={nextPrompt}
                  style={{
                    background: 'none',
                    border: '1px solid rgba(200,164,122,0.2)',
                    borderRadius: '50px',
                    padding: '5px 12px',
                    cursor: 'pointer',
                    fontSize: '0.68rem',
                    color: 'var(--e-muted)',
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(200,164,122,0.5)')}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'rgba(200,164,122,0.2)')}
                >
                  Outra pergunta
                </button>
              </div>
              <p style={{
                fontFamily: 'Playfair Display, serif',
                fontSize: '1.2rem',
                color: 'var(--e-cream)',
                fontStyle: 'italic',
                lineHeight: '1.6',
                cursor: 'pointer',
              }}
                onClick={() => setSelectedPrompt(prompts[promptIndex])}
              >
                "{prompts[promptIndex]}"
              </p>
              <p style={{ fontSize: '0.75rem', color: 'var(--e-muted)', marginTop: '12px' }}>
                Clique para usar como ponto de partida ↑
              </p>
            </div>

            {/* Editor */}
            <div className="glass" style={{ borderRadius: '20px', padding: '28px' }}>
              {selectedPrompt && (
                <div style={{
                  borderLeft: '2px solid var(--e-gold)',
                  paddingLeft: '16px',
                  marginBottom: '20px',
                  opacity: 0.7,
                }}>
                  <p style={{ fontFamily: 'Playfair Display, serif', fontStyle: 'italic', fontSize: '0.95rem', color: 'var(--e-gold)' }}>
                    "{selectedPrompt}"
                  </p>
                </div>
              )}

              <textarea
                className="input-essence"
                placeholder="Escreva o que você está sentindo hoje. Sem censura. Sem julgamento. Este espaço é só seu."
                value={text}
                onChange={e => setText(e.target.value)}
                style={{ minHeight: '220px', fontSize: '1rem', lineHeight: '1.8', marginBottom: '20px' }}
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
                      checked={share}
                      onChange={e => setShare(e.target.checked)}
                      style={{ accentColor: 'var(--e-gold)', width: 14, height: 14 }}
                    />
                    Compartilhar anonimamente
                  </label>
                </div>
                <button
                  className="btn-essence"
                  style={{ fontSize: '0.68rem', padding: '11px 24px' }}
                  onClick={handleSave}
                >
                  {saved ? '✓ Salvo' : 'Salvar'}
                </button>
              </div>

              {text.length > 0 && (
                <p style={{ fontSize: '0.72rem', color: 'var(--e-muted)', marginTop: '12px' }}>
                  {text.length} caracteres · {text.split(' ').filter(Boolean).length} palavras
                </p>
              )}
              {apiError && (
                <p style={{ fontSize: '0.78rem', color: '#f08080', marginTop: '12px' }}>
                  {apiError}
                </p>
              )}
            </div>
          </div>

          {/* Prompts + Public entries */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            {user && (
              <div className="glass" style={{ borderRadius: '20px', padding: '28px' }}>
                <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '16px' }}>
                  Minhas entradas recentes
                </p>
                {myEntries.length === 0 ? (
                  <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)' }}>
                    Você ainda não tem entradas salvas.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {myEntries.slice(0, 3).map((entry) => (
                      <div key={entry.id} style={{ border: '1px solid rgba(200,164,122,0.12)', borderRadius: '12px', padding: '12px 14px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                          <span style={{ fontSize: '0.66rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: phaseColors[entry.phase] ?? 'var(--e-gold)' }}>
                            {entry.phase}
                          </span>
                          <span style={{ fontSize: '0.72rem', color: 'var(--e-muted)' }}>{formatRelativeTime(entry.created_at)}</span>
                        </div>
                        <p style={{ fontSize: '0.84rem', color: 'var(--e-text)', lineHeight: '1.6' }}>
                          {entry.content}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* All prompts */}
            <div className="glass" style={{ borderRadius: '20px', padding: '28px' }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '20px' }}>
                Perguntas para começar
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {prompts.slice(0, 6).map((p, i) => (
                  <button
                    key={i}
                    onClick={() => { setSelectedPrompt(p); setText(''); }}
                    style={{
                      background: selectedPrompt === p ? 'rgba(201,164,122,0.1)' : 'transparent',
                      border: `1px solid ${selectedPrompt === p ? 'rgba(201,164,122,0.3)' : 'rgba(200,164,122,0.08)'}`,
                      borderRadius: '12px',
                      padding: '12px 16px',
                      cursor: 'pointer',
                      color: selectedPrompt === p ? 'var(--e-cream)' : 'var(--e-muted)',
                      fontFamily: selectedPrompt === p ? 'Playfair Display, serif' : 'Inter, sans-serif',
                      fontStyle: selectedPrompt === p ? 'italic' : 'normal',
                      fontSize: '0.85rem',
                      textAlign: 'left',
                      lineHeight: '1.5',
                      transition: 'all 0.3s',
                    }}
                  >
                    "{p}"
                  </button>
                ))}
              </div>
            </div>

            {/* Public diary */}
            <div>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-muted)', marginBottom: '16px', padding: '0 4px' }}>
                Do diário coletivo
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {publicEntries.map((entry) => (
                  <div key={entry.id} className="glass-light" style={{ borderRadius: '16px', padding: '20px 22px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <span style={{
                        fontSize: '0.6rem',
                        letterSpacing: '0.12em',
                        textTransform: 'uppercase',
                        color: phaseColors[entry.phase] ?? '#8B7FC7',
                        background: `${phaseColors[entry.phase] ?? '#8B7FC7'}12`,
                        padding: '3px 10px',
                        borderRadius: '20px',
                        border: `1px solid ${phaseColors[entry.phase] ?? '#8B7FC7'}25`,
                      }}>
                        {entry.phase}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--e-muted)' }}>{formatRelativeTime(entry.created_at)}</span>
                    </div>
                    <p style={{
                      fontFamily: 'Cormorant Garamond, serif',
                      fontSize: '0.98rem',
                      color: 'var(--e-text)',
                      lineHeight: '1.7',
                      fontStyle: 'italic',
                    }}>
                      {entry.content}
                    </p>
                  </div>
                ))}
                {publicEntries.length === 0 && (
                  <div className="glass-light" style={{ borderRadius: '16px', padding: '20px 22px' }}>
                    <p style={{ fontSize: '0.88rem', color: 'var(--e-muted)' }}>
                      Ainda não há entradas públicas.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* CTA */}
            <div style={{
              textAlign: 'center',
              padding: '28px',
              background: 'rgba(18,13,30,0.5)',
              borderRadius: '20px',
              border: '1px solid rgba(200,164,122,0.1)',
            }}>
              <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem', fontStyle: 'italic', color: 'var(--e-cream)', marginBottom: '8px' }}>
                Quer compartilhar mais?
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--e-muted)', marginBottom: '20px' }}>
                Entre no Círculo e conecte-se com outras mulheres.
              </p>
              <Link to="/comunidade" className="btn-ghost" style={{ fontSize: '0.68rem', padding: '10px 22px' }}>
                Ir ao Círculo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
