import { useEffect, useMemo, useRef, useState } from 'react';
import { API_URL, TOKEN_KEY } from '../config';

interface AudioTrack {
  id: number;
  title: string;
  phase: string;
  description: string | null;
  duration: string | null;
  url: string | null;
}

function formatTime(totalSeconds: number) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return '0:00';
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

export function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const track = tracks[current];
  const playable = !!track?.url;

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    fetch(`${API_URL}/content?type=audio`, {
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? 'Erro ao carregar áudios');
        return data.content as AudioTrack[];
      })
      .then((content) => {
        setTracks(content);
        setError(content.length ? '' : 'Nenhum áudio disponível no momento.');
      })
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !track?.url) return undefined;

    audio.src = track.url;
    audio.load();
    setProgress(0);
    setDuration(0);

    if (isPlaying) {
      void audio.play().catch(() => setIsPlaying(false));
    }

    return undefined;
  }, [current, track?.url, isPlaying]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    const onTimeUpdate = () => setProgress(audio.currentTime);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      if (!tracks.length) return;
      setCurrent((c) => (c + 1) % tracks.length);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
    };
  }, [tracks.length]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!isPlaying) {
      audio.pause();
      return;
    }
    void audio.play().catch(() => setIsPlaying(false));
  }, [isPlaying]);

  const progressPct = useMemo(() => {
    if (!duration) return 0;
    return Math.min(100, (progress / duration) * 100);
  }, [progress, duration]);

  const nextTrack = () => {
    if (!tracks.length) return;
    setCurrent((c) => (c + 1) % tracks.length);
  };

  const prevTrack = () => {
    if (!tracks.length) return;
    setCurrent((c) => (c - 1 + tracks.length) % tracks.length);
  };

  const togglePlay = () => {
    if (!playable) return;
    setIsPlaying((v) => !v);
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const next = (value / 100) * duration;
    audio.currentTime = next;
    setProgress(next);
  };

  if (loading) {
    return (
      <div className="glass" style={{ borderRadius: '20px', padding: '32px 36px' }}>
        <p style={{ color: 'var(--e-muted)', fontSize: '0.88rem' }}>Carregando áudios...</p>
      </div>
    );
  }

  return (
    <div style={{
      background: 'rgba(18, 13, 30, 0.7)',
      backdropFilter: 'blur(30px)',
      border: '1px solid rgba(200, 164, 122, 0.15)',
      borderRadius: '20px',
      padding: '32px 36px',
      maxWidth: '520px',
      width: '100%',
    }}>
      <audio ref={audioRef} preload="metadata" />

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '24px' }}>
        <div style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #2a1f3d, #0f0a18)',
          border: '1px solid rgba(200, 164, 122, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          animation: isPlaying ? 'spin-slow 8s linear infinite' : 'none',
        }}>
          <div style={{ width: 12, height: 12, borderRadius: '50%', background: 'var(--e-gold)', opacity: 0.8 }} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: '1.2rem',
            color: 'var(--e-cream)',
            marginBottom: '4px',
            fontStyle: 'italic',
          }}>
            {track?.title ?? 'Sem áudio disponível'}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--e-muted)', letterSpacing: '0.05em' }}>
            {track ? `${track.phase}${track.description ? ` · ${track.description}` : ''}` : 'Cadastre áudios no painel admin'}
          </div>
          <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
            {tracks.map((_, i) => (
              <div
                key={i}
                style={{
                  width: i === current ? 20 : 6,
                  height: 6,
                  borderRadius: '3px',
                  background: i === current ? 'var(--e-gold)' : 'rgba(200, 164, 122, 0.2)',
                  transition: 'all 0.3s',
                  cursor: 'pointer',
                }}
                onClick={() => setCurrent(i)}
              />
            ))}
          </div>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <input
          type="range"
          min={0}
          max={100}
          value={progressPct}
          onChange={(e) => seek(Number(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--e-gold)', cursor: playable ? 'pointer' : 'not-allowed' }}
          disabled={!playable}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px' }}>
          <span style={{ fontSize: '0.72rem', color: 'var(--e-muted)' }}>{formatTime(progress)}</span>
          <span style={{ fontSize: '0.72rem', color: 'var(--e-muted)' }}>
            {duration ? formatTime(duration) : (track?.duration || '—')}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '24px' }}>
        <button
          onClick={prevTrack}
          style={{ background: 'none', border: 'none', cursor: tracks.length ? 'pointer' : 'not-allowed', color: 'var(--e-muted)', fontSize: '1.1rem', padding: '4px' }}
          disabled={!tracks.length}
        >
          ◀◀
        </button>

        <button
          onClick={togglePlay}
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: playable ? 'linear-gradient(135deg, var(--e-rose), var(--e-gold))' : 'rgba(200,164,122,0.2)',
            border: 'none',
            cursor: playable ? 'pointer' : 'not-allowed',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1rem',
            color: 'var(--e-dark)',
          }}
          disabled={!playable}
        >
          {isPlaying ? '⏸' : '▶'}
        </button>

        <button
          onClick={nextTrack}
          style={{ background: 'none', border: 'none', cursor: tracks.length ? 'pointer' : 'not-allowed', color: 'var(--e-muted)', fontSize: '1.1rem', padding: '4px' }}
          disabled={!tracks.length}
        >
          ▶▶
        </button>
      </div>

      {error && <p style={{ marginTop: '14px', fontSize: '0.78rem', color: 'var(--e-muted)' }}>{error}</p>}
      {track && !track.url && <p style={{ marginTop: '14px', fontSize: '0.78rem', color: 'var(--e-muted)' }}>Este áudio ainda não possui URL cadastrada.</p>}
    </div>
  );
}
