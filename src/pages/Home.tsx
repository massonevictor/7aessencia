import { Link } from 'react-router-dom';
import { MusicPlayer } from '../components/MusicPlayer';

const phases = [
  { name: 'Eternas', subtitle: 'Reconheça sua dor', color: '#8B7FC7', symbol: '✦', desc: 'O ponto de partida. Onde a dor encontra o nome.' },
  { name: 'Renascida', subtitle: 'Quebre padrões', color: '#C17F8A', symbol: '◈', desc: 'A ruptura necessária. Quando você para de fingir.' },
  { name: 'Ascendida', subtitle: 'Se conecte', color: '#7FAFB8', symbol: '◇', desc: 'Descobrir que não está sozinha muda tudo.' },
  { name: 'Criadora', subtitle: 'Assuma o controle', color: '#C9A47A', symbol: '✧', desc: 'A sua vida começa a refletir quem você é.' },
  { name: 'Radiante', subtitle: 'Seja quem você é', color: '#E2C49E', symbol: '★', desc: 'O plenitude de ser, sem se desculpar por isso.' },
];

const testimonials = [
  {
    text: 'Eu vivia tentando agradar todo mundo, esqueci completamente de mim mesma. Quando comecei a ouvir Eternas, foi como se alguém finalmente entendesse o que eu sentia.',
    name: 'Ana Paula',
    tag: 'São Paulo',
    phase: 'Eternas',
  },
  {
    text: 'Depois que me separei, eu me sentia invisível. A jornada me devolveu a minha voz. Hoje eu me escolho todos os dias.',
    name: 'Mariana R.',
    tag: 'Rio de Janeiro',
    phase: 'Renascida',
  },
  {
    text: 'Pela primeira vez na vida eu falei não sem culpa. Parece simples, mas foi a maior conquista da minha vida.',
    name: 'Anônima',
    tag: 'Minas Gerais',
    phase: 'Radiante',
  },
];

const freeFeatures = [
  { icon: '🎵', text: '5 músicas exclusivas da Fase 1 — Eternas' },
  { icon: '📖', text: 'Acesso completo à Jornada das 5 Fases' },
  { icon: '✍️', text: 'Diário de reflexão com prompts guiados' },
  { icon: '🌸', text: 'Círculo da Essência (comunidade aberta)' },
  { icon: '📖', text: 'Testemunhos reais de transformação' },
];

const memberFeatures = [
  { icon: '🎶', text: 'Todas as 20 músicas — Fases 1 a 5' },
  { icon: '🔓', text: 'Acesso completo às Fases 3, 4 e 5' },
  { icon: '🎙️', text: 'Áudios guiados e meditações exclusivas' },
  { icon: '💜', text: 'Círculo Privado do Clube' },
  { icon: '📅', text: 'Encontros online mensais ao vivo' },
  { icon: '📚', text: 'Biblioteca de conteúdo em expansão' },
];

export function Home() {
  const orb = (w: number, h: number, color: string, top: string, left: string, opacity = 0.12) => (
    <div style={{
      position: 'absolute',
      width: w,
      height: h,
      background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
      top,
      left,
      opacity,
      pointerEvents: 'none',
      animation: 'float 8s ease-in-out infinite',
    }} />
  );

  return (
    <div style={{ overflowX: 'hidden' }}>

      {/* ── HERO ── */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'clamp(80px,12vw,120px) 24px clamp(60px,8vw,80px)',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {orb(700, 700, 'rgba(184,118,138,0.35)', '-10%', '30%')}
        {orb(500, 500, 'rgba(138,127,199,0.25)', '40%', '-10%')}
        {orb(400, 400, 'rgba(201,164,122,0.2)', '50%', '70%')}

        <div style={{ position: 'relative', maxWidth: 780 }}>
          <div style={{
            display: 'inline-block',
            fontSize: '0.65rem',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            color: 'var(--e-gold)',
            border: '1px solid rgba(201,164,122,0.3)',
            borderRadius: 20,
            padding: '6px 18px',
            marginBottom: 32,
          }}>
            Portal Feminino de Transformação
          </div>

          <h1 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(2.4rem, 7vw, 5rem)',
            lineHeight: 1.15,
            color: 'var(--e-cream)',
            marginBottom: 28,
            fontWeight: 400,
          }}>
            Você não está quebrada.
            <br />
            <span className="text-gradient">Você está em transição.</span>
          </h1>

          <p style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: 'clamp(1.1rem, 2.5vw, 1.5rem)',
            fontStyle: 'italic',
            color: 'var(--e-text)',
            lineHeight: 1.75,
            marginBottom: 48,
            maxWidth: 580,
            margin: '0 auto 48px',
          }}>
            A 7ª Essência é um portal de música, escrita e comunidade para mulheres que estão reconstruindo a si mesmas — sem pressa, sem julgamento.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
            <Link to="/cadastro" className="btn-essence" style={{
              fontSize: 'clamp(0.9rem, 2vw, 1.05rem)',
              padding: '16px 40px',
              textDecoration: 'none',
            }}>
              Começar gratuitamente
            </Link>
            <Link to="/jornada" className="btn-ghost" style={{
              fontSize: 'clamp(0.85rem, 2vw, 1rem)',
              padding: '16px 32px',
              textDecoration: 'none',
            }}>
              Conhecer a Jornada
            </Link>
          </div>

          <p style={{ fontSize: '0.75rem', color: 'var(--e-muted)', letterSpacing: '0.05em' }}>
            Sem cartão de crédito · Sem prazo · Comece agora
          </p>
        </div>

        {/* Social proof bar */}
        <div style={{
          display: 'flex',
          gap: 40,
          flexWrap: 'wrap',
          justifyContent: 'center',
          marginTop: 56,
          paddingTop: 32,
          borderTop: '1px solid rgba(255,255,255,0.06)',
          width: '100%',
          maxWidth: 500,
        }}>
          {[
            { n: '3.200+', label: 'mulheres no portal' },
            { n: '5', label: 'fases de transformação' },
            { n: '20', label: 'músicas exclusivas' },
          ].map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '1.4rem', fontFamily: 'Playfair Display, serif', color: 'var(--e-cream)' }}>{s.n}</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--e-muted)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── O QUE É ── */}
      <section style={{ padding: 'clamp(60px,8vw,100px) clamp(20px,6vw,80px)', maxWidth: 900, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: 16 }}>
            Por que a 7ª Essência existe
          </div>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'var(--e-cream)', marginBottom: 24, fontWeight: 400 }}>
            Nenhuma mulher deveria enfrentar<br />sua reconstrução sozinha
          </h2>
          <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: 'clamp(1rem, 2vw, 1.25rem)', color: 'var(--e-text)', lineHeight: 1.8, maxWidth: 660, margin: '0 auto' }}>
            Criamos um espaço onde a música encontra a escrita, onde histórias reais encontram histórias reais — e onde você encontra a si mesma de volta.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 24 }}>
          {[
            { icon: '🎵', title: 'Música', text: 'Cada fase tem trilhas compostas para acompanhar exatamente onde você está.' },
            { icon: '✍️', title: 'Escrita', text: 'Prompts que tocam fundo e um espaço seguro para colocar o que está dentro para fora.' },
            { icon: '🌸', title: 'Comunidade', text: 'Mulheres que entenderam que crescer juntas é mais poderoso do que crescer sozinhas.' },
          ].map(item => (
            <div key={item.title} className="glass card-hover" style={{ borderRadius: 20, padding: '32px 28px', textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', marginBottom: 16 }}>{item.icon}</div>
              <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', marginBottom: 12 }}>{item.title}</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--e-text)', lineHeight: 1.7 }}>{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── AS 5 FASES ── */}
      <section style={{ padding: 'clamp(60px,8vw,100px) clamp(20px,6vw,60px)', background: 'rgba(255,255,255,0.02)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: 16 }}>
              A Jornada
            </div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'var(--e-cream)', fontWeight: 400 }}>
              5 Fases. Uma transformação real.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 16 }}>
            {phases.map((p, i) => (
              <div key={p.name} className="glass card-hover" style={{
                borderRadius: 20,
                padding: '28px 20px',
                textAlign: 'center',
                borderTop: `2px solid ${p.color}40`,
              }}>
                <div style={{ fontSize: '1.6rem', color: p.color, marginBottom: 12, fontFamily: 'Playfair Display, serif' }}>{p.symbol}</div>
                <div style={{ fontSize: '0.6rem', color: 'var(--e-muted)', letterSpacing: '0.2em', textTransform: 'uppercase', marginBottom: 8 }}>Fase {i + 1}</div>
                <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem', color: 'var(--e-cream)', marginBottom: 8 }}>{p.name}</div>
                <div style={{ fontSize: '0.75rem', color: p.color, marginBottom: 12, fontStyle: 'italic' }}>{p.subtitle}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--e-muted)', lineHeight: 1.6 }}>{p.desc}</div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/jornada" style={{ fontSize: '0.85rem', color: 'var(--e-gold)', textDecoration: 'none', letterSpacing: '0.1em' }}>
              Explorar as fases em detalhes →
            </Link>
          </div>
        </div>
      </section>

      {/* ── PLAYER ── */}
      <section style={{ padding: 'clamp(60px,8vw,100px) clamp(20px,6vw,60px)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: 16 }}>
              Ouça agora
            </div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.6rem, 3.5vw, 2.4rem)', color: 'var(--e-cream)', fontWeight: 400, marginBottom: 20 }}>
              Música composta para onde você está
            </h2>
            <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: '1.1rem', color: 'var(--e-text)', lineHeight: 1.75, marginBottom: 28 }}>
              Cada trilha foi criada para uma fase específica da sua jornada — e você sabe exatamente quando chega a hora de cada uma.
            </p>
            <Link to="/cadastro" className="btn-essence" style={{ textDecoration: 'none', display: 'inline-block' }}>
              Acessar todas as músicas
            </Link>
          </div>
          <div>
            <MusicPlayer />
          </div>
        </div>
      </section>

      {/* ── TESTEMUNHOS ── */}
      <section style={{ padding: 'clamp(60px,8vw,100px) clamp(20px,6vw,60px)', background: 'rgba(255,255,255,0.02)' }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: 16 }}>
              Histórias reais
            </div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'var(--e-cream)', fontWeight: 400 }}>
              Elas já estavam onde você está.
            </h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
            {testimonials.map((t, i) => (
              <div key={i} className="glass card-hover" style={{ borderRadius: 20, padding: '32px 28px' }}>
                <div style={{ fontSize: '1.5rem', color: 'var(--e-rose)', marginBottom: 20 }}>❝</div>
                <p style={{ fontFamily: 'Cormorant Garamond, serif', fontStyle: 'italic', fontSize: '1.05rem', color: 'var(--e-text)', lineHeight: 1.8, marginBottom: 24 }}>
                  {t.text}
                </p>
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 20 }}>
                  <div style={{ fontSize: '0.9rem', color: 'var(--e-cream)', fontWeight: 500 }}>{t.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--e-muted)', marginTop: 4 }}>{t.tag} · Fase {t.phase}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: 40 }}>
            <Link to="/testemunhos" style={{ fontSize: '0.85rem', color: 'var(--e-gold)', textDecoration: 'none', letterSpacing: '0.1em' }}>
              Ler mais histórias →
            </Link>
          </div>
        </div>
      </section>

      {/* ── O QUE VOCÊ GANHA GRÁTIS ── */}
      <section style={{ padding: 'clamp(60px,8vw,100px) clamp(20px,6vw,60px)' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <div style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: 16 }}>
              Tudo grátis, para sempre
            </div>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: 'var(--e-cream)', fontWeight: 400, marginBottom: 16 }}>
              O cadastro gratuito já é muito
            </h2>
            <p style={{ fontSize: '0.95rem', color: 'var(--e-muted)', maxWidth: 500, margin: '0 auto' }}>
              Criamos o portal para que toda mulher possa começar sua jornada sem barreiras financeiras.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, alignItems: 'start' }}>
            {/* Free */}
            <div className="glass" style={{ borderRadius: 24, padding: '36px 32px' }}>
              <div style={{ fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--e-muted)', marginBottom: 12 }}>
                Gratuito · Para sempre
              </div>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--e-cream)', marginBottom: 8 }}>
                R$ 0
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)', marginBottom: 28 }}>
                Sem cartão. Sem prazo. Sem pegadinha.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 32 }}>
                {freeFeatures.map(f => (
                  <div key={f.text} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>{f.icon}</span>
                    <span style={{ fontSize: '0.88rem', color: 'var(--e-text)', lineHeight: 1.5 }}>{f.text}</span>
                  </div>
                ))}
              </div>
              <Link to="/cadastro" className="btn-essence" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
                Criar conta grátis
              </Link>
            </div>

            {/* Member */}
            <div style={{
              borderRadius: 24,
              padding: '36px 32px',
              background: 'linear-gradient(135deg, rgba(184,118,138,0.15) 0%, rgba(138,127,199,0.1) 100%)',
              border: '1px solid rgba(184,118,138,0.3)',
              position: 'relative',
              overflow: 'hidden',
            }}>
              <div style={{
                position: 'absolute', top: 16, right: 16,
                background: 'linear-gradient(135deg, var(--e-rose), var(--e-gold))',
                color: 'white', fontSize: '0.6rem', letterSpacing: '0.1em',
                textTransform: 'uppercase', borderRadius: 20, padding: '4px 12px',
              }}>
                Clube ✦
              </div>
              <div style={{ fontSize: '0.65rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--e-rose-light)', marginBottom: 12 }}>
                Clube da 7ª Essência
              </div>
              <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--e-cream)', marginBottom: 4 }}>
                R$ 19,90
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)', marginBottom: 28 }}>por mês · cancele quando quiser</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 32 }}>
                {memberFeatures.map(f => (
                  <div key={f.text} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '1rem', flexShrink: 0 }}>{f.icon}</span>
                    <span style={{ fontSize: '0.88rem', color: 'var(--e-text)', lineHeight: 1.5 }}>{f.text}</span>
                  </div>
                ))}
              </div>
              <Link to="/cadastro" className="btn-ghost" style={{ display: 'block', textAlign: 'center', textDecoration: 'none' }}>
                Começar pelo gratuito
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA FINAL ── */}
      <section style={{
        padding: 'clamp(80px,10vw,120px) clamp(20px,6vw,60px)',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {orb(600, 600, 'rgba(184,118,138,0.2)', '50%', '50%', 0.15)}
        <div style={{ position: 'relative', maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(2rem, 5vw, 3.2rem)',
            color: 'var(--e-cream)',
            fontWeight: 400,
            lineHeight: 1.2,
            marginBottom: 24,
          }}>
            O melhor momento<br />
            <span className="text-gradient">é agora.</span>
          </h2>
          <p style={{
            fontFamily: 'Cormorant Garamond, serif',
            fontStyle: 'italic',
            fontSize: 'clamp(1rem, 2.5vw, 1.3rem)',
            color: 'var(--e-text)',
            lineHeight: 1.75,
            marginBottom: 40,
          }}>
            Cada dia que passa é um dia a mais carregando o que você não precisava mais carregar ontem.
          </p>
          <Link to="/cadastro" className="btn-essence" style={{
            fontSize: 'clamp(1rem, 2vw, 1.15rem)',
            padding: '18px 48px',
            textDecoration: 'none',
            display: 'inline-block',
          }}>
            Começar gratuitamente agora
          </Link>
          <p style={{ fontSize: '0.72rem', color: 'var(--e-muted)', marginTop: 16, letterSpacing: '0.05em' }}>
            Já tem conta?{' '}
            <Link to="/login" style={{ color: 'var(--e-gold)', textDecoration: 'none' }}>Entrar no portal</Link>
          </p>
        </div>
      </section>

    </div>
  );
}
