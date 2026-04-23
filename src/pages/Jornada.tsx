import { useState } from 'react';
import { Link } from 'react-router-dom';

const phases = [
  {
    name: 'Eternas',
    number: '01',
    subtitle: 'Reconheça sua dor',
    color: '#8B7FC7',
    colorLight: 'rgba(139,127,199,0.12)',
    colorBorder: 'rgba(139,127,199,0.3)',
    symbol: '✦',
    description: 'O ponto de partida é sempre a honestidade. Aqui você para de minimizar o que sente e finalmente dá nome à dor que carrega.',
    tracks: ['Eternas I', 'O Peso que Carrego', 'Ainda Aqui', 'Antes de Tudo'],
    reflection: 'O que você tem fingido que está bem?',
    exercise: 'Escreva uma carta pra versão de você que está sofrendo agora. Sem julgamento. Só acolhimento.',
    text: 'Toda jornada de cura começa quando a gente para de fugir do que dói. Não porque a dor é boa, mas porque ela tem um recado. Nesta fase, você aprende a escutar.',
    tag: 'Início',
  },
  {
    name: 'Renascida',
    number: '02',
    subtitle: 'Quebre padrões',
    color: '#C17F8A',
    colorLight: 'rgba(193,127,138,0.12)',
    colorBorder: 'rgba(193,127,138,0.3)',
    symbol: '◈',
    description: 'Agora que você nomeou a dor, começa a romper com o que te prendia. Relacionamentos, crenças, versões de você mesma que não servem mais.',
    tracks: ['Renascida', 'Despedida', 'Quebrando', 'Nova Manhã'],
    reflection: 'O que você continua carregando que não é mais seu?',
    exercise: 'Faça uma lista de 5 coisas que você ainda faz por medo de decepcionar alguém. Escolha uma pra abandonar essa semana.',
    text: 'A ruptura é assustadora porque desfaz o que era familiar. Mas o que era familiar muitas vezes também era sufocante. Renascer exige deixar o antigo morrer com dignidade.',
    tag: 'Transformação',
  },
  {
    name: 'Ascendida',
    number: '03',
    subtitle: 'Se conecte',
    color: '#7FAFB8',
    colorLight: 'rgba(127,175,184,0.12)',
    colorBorder: 'rgba(127,175,184,0.3)',
    symbol: '◇',
    description: 'Descobrir que outras mulheres sentem o que você sente é transformador. Esta fase é sobre conexão — com outras e com você mesma.',
    tracks: ['Ascendida', 'Não Estou Sozinha', 'Círculo', 'Em Comunidade'],
    reflection: 'Quando foi a última vez que você se sentiu verdadeiramente vista por alguém?',
    exercise: 'Compartilhe algo no Círculo da Essência. Não precisa ser perfeito. Só precisa ser verdadeiro.',
    text: 'A solidão é uma mentira que a dor conta. Quando você se conecta com outras mulheres que vivem o que você vive, algo se abre. A cura acontece em comunidade.',
    tag: 'Conexão',
  },
  {
    name: 'Criadora',
    number: '04',
    subtitle: 'Assuma o controle',
    color: '#C9A47A',
    colorLight: 'rgba(201,164,122,0.12)',
    colorBorder: 'rgba(201,164,122,0.3)',
    symbol: '✧',
    description: 'Você para de reagir à vida e começa a criar ela. Aqui você define o que quer, o que não aceita mais, e como quer ser tratada.',
    tracks: ['Criadora', 'Minha Escolha', 'Fronteiras', 'Eu Decido'],
    reflection: 'Se você não tivesse medo do que os outros pensam, o que você faria diferente hoje?',
    exercise: 'Defina uma fronteira que você precisa estabelecer. Escreva o que vai dizer e pratique sozinha até sentir que é verdade.',
    text: 'Assumir o controle não é ter tudo resolvido. É parar de esperar que os outros mudem para você finalmente ser feliz. É a decisão de que a sua vida começa agora.',
    tag: 'Poder',
  },
  {
    name: 'Radiante',
    number: '05',
    subtitle: 'Seja quem você é',
    color: '#E2C49E',
    colorLight: 'rgba(226,196,158,0.12)',
    colorBorder: 'rgba(226,196,158,0.3)',
    symbol: '★',
    description: 'A chegada — não como destino final, mas como forma de ser. Aqui você vive com autenticidade, sem se desculpar por existir do jeito que é.',
    tracks: ['Radiante', 'Inteira', 'Sem Desculpas', 'Essência'],
    reflection: 'Quem é a mulher que você quer ser daqui a um ano?',
    exercise: 'Escreva uma carta do futuro. Da versão sua que já passou por tudo isso e chegou do outro lado. O que ela te diz?',
    text: 'Radiante não é perfeita. É inteira. É a mulher que sabe quem é, que sente o que sente, e que escolhe si mesma todos os dias — mesmo quando é difícil.',
    tag: 'Plenitude',
  },
];

export function Jornada() {
  const [active, setActive] = useState(0);
  const phase = phases[active];

  return (
    <div style={{ paddingTop: '100px' }}>
      {/* Header */}
      <section style={{ padding: 'clamp(60px, 10vw, 80px) 16px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 0%, rgba(139,127,199,0.08) 0%, transparent 60%)',
          pointerEvents: 'none',
        }} />
        <p style={{ fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '16px' }}>
          ✧ Jornada da Essência
        </p>
        <h1 style={{ fontSize: 'clamp(2.2rem, 5vw, 4rem)', color: 'var(--e-cream)', marginBottom: '20px' }}>
          5 fases de <em>transformação</em>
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
          Cada fase foi criada para te guiar de volta pra você mesma.<br />
          No seu tempo. Do seu jeito.
        </p>
      </section>

      {/* Phase selector */}
      <section style={{ padding: '0 16px 60px', maxWidth: '1100px', margin: '0 auto' }}>
        <div className="phase-selector" style={{
          display: 'flex',
          gap: '10px',
          justifyContent: 'center',
          flexWrap: 'wrap',
          marginBottom: '40px',
        }}>
          {phases.map((p, i) => (
            <button
              key={p.name}
              onClick={() => setActive(i)}
              style={{
                background: active === i ? p.colorLight : 'transparent',
                border: `1px solid ${active === i ? p.color : 'rgba(200,164,122,0.15)'}`,
                borderRadius: '50px',
                padding: '10px 24px',
                cursor: 'pointer',
                color: active === i ? p.color : 'var(--e-muted)',
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.8rem',
                letterSpacing: '0.05em',
                transition: 'all 0.3s',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span>{p.symbol}</span>
              <span>{p.name}</span>
            </button>
          ))}
        </div>

        {/* Active phase content */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '32px',
          alignItems: 'start',
        }}>
          {/* Main info */}
          <div>
            <div style={{
              background: phase.colorLight,
              border: `1px solid ${phase.colorBorder}`,
              borderRadius: '24px',
              padding: '40px',
              marginBottom: '20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '28px' }}>
                <div style={{
                  width: 56,
                  height: 56,
                  borderRadius: '50%',
                  background: `${phase.color}20`,
                  border: `1px solid ${phase.colorBorder}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.4rem',
                  color: phase.color,
                }}>
                  {phase.symbol}
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', color: phase.color, letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Fase {phase.number} · {phase.tag}
                  </div>
                  <h2 style={{ fontSize: '2rem', color: 'var(--e-cream)', fontStyle: 'italic' }}>{phase.name}</h2>
                </div>
              </div>

              <p style={{ fontSize: '0.82rem', color: phase.color, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '16px', fontFamily: 'Inter, sans-serif' }}>
                "{phase.subtitle}"
              </p>

              <p style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '1.1rem',
                color: 'var(--e-text)',
                lineHeight: '1.9',
                fontStyle: 'italic',
                marginBottom: '20px',
              }}>
                {phase.text}
              </p>

              <p style={{ fontSize: '0.9rem', color: 'var(--e-muted)', lineHeight: '1.8' }}>
                {phase.description}
              </p>
            </div>

            {/* Tracks */}
            <div className="glass" style={{ borderRadius: '20px', padding: '28px' }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '16px' }}>
                ♫ Músicas desta fase
              </p>
              {phase.tracks.map((t, i) => (
                <div key={t} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '12px 0',
                  borderBottom: i < phase.tracks.length - 1 ? '1px solid rgba(200,164,122,0.08)' : 'none',
                }}>
                  <span style={{ color: 'var(--e-muted)', fontSize: '0.75rem', minWidth: '20px' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span style={{ color: 'var(--e-text)', fontSize: '0.9rem', flex: 1 }}>{t}</span>
                  <button style={{
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: phase.color,
                    opacity: 0.7,
                    fontSize: '0.85rem',
                    padding: '4px',
                    transition: 'opacity 0.2s',
                  }}
                    onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                    onMouseLeave={e => (e.currentTarget.style.opacity = '0.7')}
                  >
                    ▶
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Reflection & Exercise */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Reflection */}
            <div className="glass" style={{ borderRadius: '20px', padding: '32px' }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-rose-light)', marginBottom: '20px' }}>
                ◈ Reflexão
              </p>
              <p style={{
                fontFamily: 'Playfair Display, serif',
                fontSize: '1.3rem',
                color: 'var(--e-cream)',
                lineHeight: '1.6',
                fontStyle: 'italic',
                marginBottom: '24px',
              }}>
                "{phase.reflection}"
              </p>
              <Link to="/escrita" className="btn-ghost" style={{ fontSize: '0.65rem', padding: '10px 22px' }}>
                Escrever no diário
              </Link>
            </div>

            {/* Exercise */}
            <div style={{
              background: 'rgba(226,196,158,0.05)',
              border: '1px solid rgba(226,196,158,0.15)',
              borderRadius: '20px',
              padding: '32px',
            }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: '20px' }}>
                ✧ Exercício da Fase
              </p>
              <p style={{ fontSize: '0.95rem', color: 'var(--e-text)', lineHeight: '1.9' }}>
                {phase.exercise}
              </p>
            </div>

            {/* Navigate phases */}
            <div className="glass" style={{ borderRadius: '20px', padding: '28px' }}>
              <p style={{ fontSize: '0.68rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-muted)', marginBottom: '20px' }}>
                Todas as fases
              </p>
              {phases.map((p, i) => (
                <button
                  key={p.name}
                  onClick={() => setActive(i)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '10px 0',
                    borderBottom: i < phases.length - 1 ? '1px solid rgba(200,164,122,0.06)' : 'none',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ color: p.color, fontSize: '0.9rem' }}>{p.symbol}</span>
                  <span style={{
                    fontSize: '0.88rem',
                    color: active === i ? 'var(--e-cream)' : 'var(--e-muted)',
                    fontFamily: active === i ? 'Playfair Display, serif' : 'Inter, sans-serif',
                    fontStyle: active === i ? 'italic' : 'normal',
                    transition: 'all 0.3s',
                    flex: 1,
                  }}>
                    {p.name}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: p.color, opacity: 0.7 }}>{p.tag}</span>
                </button>
              ))}
            </div>

            {/* CTA */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(184,118,138,0.1), rgba(201,164,122,0.1))',
              border: '1px solid rgba(184,118,138,0.2)',
              borderRadius: '20px',
              padding: '32px',
              textAlign: 'center',
            }}>
              <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', fontStyle: 'italic', marginBottom: '8px' }}>
                Quer viver a jornada completa?
              </p>
              <p style={{ fontSize: '0.82rem', color: 'var(--e-muted)', marginBottom: '24px' }}>
                O Clube da 7ª Essência dá acesso a encontros online, conteúdos exclusivos e a comunidade profunda.
              </p>
              <Link to="/comunidade" className="btn-essence">
                Entrar no Clube
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
