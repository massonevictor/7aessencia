import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { API_URL, TOKEN_KEY } from '../../config';

type Tier = 'free' | 'member' | 'admin';

interface Member {
  id: number;
  name: string;
  email: string;
  tier: Tier;
  avatar: string;
  phase: number;
  joined_at: string;
  last_login: string | null;
  notes: string | null;
}

interface Stats {
  total: number;
  free: number;
  member: number;
  admin: number;
  pending_upgrades: number;
}

interface UpgradeRequest {
  id: number;
  name: string;
  email: string;
  avatar: string;
  upgrade_requested_at: string;
}

interface ContentItem {
  id: number;
  title: string;
  type: 'audio' | 'text' | 'workshop' | 'exercise' | 'video';
  phase: string;
  description: string | null;
  duration: string | null;
  url: string | null;
  is_free: number;
  is_active: number;
  sort_order: number;
}

interface PendingTestimonial {
  id: number;
  before_text: string;
  after_text: string;
  name_display: string;
  city: string | null;
  phase: string;
  is_anonymous: number;
  created_at: string;
  submitter_name: string | null;
  submitter_email: string | null;
}

async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const res = await fetch(`${API_URL}${path}`, {
    ...opts,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Erro');
  return data;
}

const TIER_COLORS: Record<Tier, string> = {
  free: 'rgba(160,136,120,0.3)',
  member: 'rgba(184,118,138,0.35)',
  admin: 'rgba(201,164,122,0.4)',
};
const TIER_TEXT: Record<Tier, string> = {
  free: 'var(--e-muted)',
  member: 'var(--e-rose-light)',
  admin: 'var(--e-gold)',
};

export function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [members, setMembers] = useState<Member[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [search, setSearch] = useState('');
  const [filterTier, setFilterTier] = useState('');
  const [editing, setEditing] = useState<Member | null>(null);
  const [creating, setCreating] = useState(false);
  const [apiError, setApiError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [upgradeRequests, setUpgradeRequests] = useState<UpgradeRequest[]>([]);
  const [contentItems, setContentItems] = useState<ContentItem[]>([]);
  const [editingContent, setEditingContent] = useState<ContentItem | null>(null);
  const [creatingContent, setCreatingContent] = useState(false);
  const [pendingTestimonials, setPendingTestimonials] = useState<PendingTestimonial[]>([]);

  const fetchMembers = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (filterTier) params.set('tier', filterTier);
    const data = await apiFetch(`/admin/members?${params}`);
    setMembers(data.members);
    setStats(data.stats);
  }, [search, filterTier]);

  const fetchUpgradeRequests = useCallback(async () => {
    const data = await apiFetch('/admin/upgrade-requests');
    setUpgradeRequests(data.requests as UpgradeRequest[]);
  }, []);

  const fetchContent = useCallback(async () => {
    const data = await apiFetch('/admin/content');
    setContentItems(data.content as ContentItem[]);
  }, []);

  const fetchPendingTestimonials = useCallback(async () => {
    const data = await apiFetch('/testimonials/pending');
    setPendingTestimonials(data.testimonials as PendingTestimonial[]);
  }, []);

  useEffect(() => { fetchMembers(); }, [fetchMembers]);
  useEffect(() => { fetchUpgradeRequests(); }, [fetchUpgradeRequests]);
  useEffect(() => { fetchContent(); }, [fetchContent]);
  useEffect(() => { fetchPendingTestimonials(); }, [fetchPendingTestimonials]);

  const flash = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  const handleTierChange = async (id: number, tier: Tier) => {
    await apiFetch(`/admin/members/${id}`, { method: 'PUT', body: JSON.stringify({ tier }) });
    flash('Tier atualizado!');
    fetchMembers();
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Excluir "${name}"? Esta ação não pode ser desfeita.`)) return;
    try {
      await apiFetch(`/admin/members/${id}`, { method: 'DELETE' });
      flash('Membro excluída.');
      fetchMembers();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const approveUpgrade = async (id: number) => {
    try {
      await apiFetch(`/admin/upgrade-requests/${id}/approve`, { method: 'PUT' });
      flash('Upgrade aprovado com sucesso.');
      fetchMembers();
      fetchUpgradeRequests();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const rejectUpgrade = async (id: number) => {
    try {
      await apiFetch(`/admin/upgrade-requests/${id}/reject`, { method: 'PUT' });
      flash('Solicitação removida.');
      fetchMembers();
      fetchUpgradeRequests();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;
    const fd = new FormData(e.currentTarget);
    const payload: Record<string, string> = {};
    ['name', 'email', 'tier', 'avatar', 'notes', 'password'].forEach(k => {
      const v = fd.get(k) as string;
      if (v) payload[k] = v;
    });
    try {
      await apiFetch(`/admin/members/${editing.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      setEditing(null);
      flash('Membro atualizada!');
      fetchMembers();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    try {
      await apiFetch('/admin/members', { method: 'POST', body: JSON.stringify(payload) });
      setCreating(false);
      flash('Membro criada!');
      fetchMembers();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const handleCreateContent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch('/admin/content', {
        method: 'POST',
        body: JSON.stringify({
          title: String(fd.get('title') || ''),
          type: String(fd.get('type') || 'audio'),
          phase: String(fd.get('phase') || 'Eternas'),
          description: String(fd.get('description') || ''),
          duration: String(fd.get('duration') || ''),
          url: String(fd.get('url') || ''),
          is_free: fd.get('is_free') === 'on',
          is_active: fd.get('is_active') === 'on',
          sort_order: Number(fd.get('sort_order') || 0),
        }),
      });
      setCreatingContent(false);
      flash('Conteúdo criado.');
      fetchContent();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const handleSaveContent = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingContent) return;
    const fd = new FormData(e.currentTarget);
    try {
      await apiFetch(`/admin/content/${editingContent.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: String(fd.get('title') || ''),
          type: String(fd.get('type') || 'audio'),
          phase: String(fd.get('phase') || 'Eternas'),
          description: String(fd.get('description') || ''),
          duration: String(fd.get('duration') || ''),
          url: String(fd.get('url') || ''),
          is_free: fd.get('is_free') === 'on',
          is_active: fd.get('is_active') === 'on',
          sort_order: Number(fd.get('sort_order') || 0),
        }),
      });
      setEditingContent(null);
      flash('Conteúdo atualizado.');
      fetchContent();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const handleDeleteContent = async (id: number, title: string) => {
    if (!confirm(`Excluir conteúdo "${title}"?`)) return;
    try {
      await apiFetch(`/admin/content/${id}`, { method: 'DELETE' });
      flash('Conteúdo excluído.');
      fetchContent();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const approveTestimonial = async (id: number) => {
    try {
      await apiFetch(`/testimonials/${id}/approve`, { method: 'PUT' });
      flash('Testemunho aprovado.');
      fetchPendingTestimonials();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const rejectTestimonial = async (id: number) => {
    try {
      await apiFetch(`/testimonials/${id}`, { method: 'DELETE' });
      flash('Testemunho removido.');
      fetchPendingTestimonials();
    } catch (e) {
      setApiError((e as Error).message);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 10,
    padding: '10px 14px',
    color: 'var(--e-cream)',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '0.65rem',
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    color: 'var(--e-gold)',
    marginBottom: 6,
  };

  return (
    <div style={{ minHeight: '100vh', padding: '0', display: 'flex', flexDirection: 'column' }}>

      {/* Top bar */}
      <div style={{
        background: 'rgba(18,13,30,0.95)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        backdropFilter: 'blur(12px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', fontStyle: 'italic' }}>
            7ª Essência
          </div>
          <div style={{ fontSize: '0.6rem', letterSpacing: '0.2em', color: 'var(--e-gold)', textTransform: 'uppercase', padding: '3px 10px', border: '1px solid rgba(201,164,122,0.3)', borderRadius: 12 }}>
            Admin
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--e-muted)' }}>{user?.avatar} {user?.name}</span>
          <button
            onClick={() => navigate('/portal')}
            style={{ fontSize: '0.78rem', color: 'var(--e-muted)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
          >
            Portal
          </button>
          <button
            onClick={() => { logout(); navigate('/'); }}
            style={{ fontSize: '0.78rem', color: 'var(--e-rose)', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            Sair
          </button>
        </div>
      </div>

      <div style={{ flex: 1, padding: '32px clamp(16px, 4vw, 48px)', maxWidth: 1200, margin: '0 auto', width: '100%' }}>

        {/* Stats */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 32 }}>
            {[
              { label: 'Total', value: stats.total, color: 'var(--e-cream)' },
              { label: 'Gratuitas', value: stats.free, color: 'var(--e-muted)' },
              { label: 'Membros', value: stats.member, color: 'var(--e-rose-light)' },
              { label: 'Admins', value: stats.admin, color: 'var(--e-gold)' },
              { label: 'Upgrades pendentes', value: stats.pending_upgrades, color: '#a0e0a0' },
            ].map(s => (
              <div key={s.label} className="glass" style={{ borderRadius: 16, padding: '20px 24px' }}>
                <div style={{ fontSize: '2rem', fontFamily: 'Playfair Display, serif', color: s.color }}>{s.value}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--e-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Toolbar */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            style={{ ...inputStyle, maxWidth: 280 }}
            placeholder="Buscar por nome ou e-mail…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select
            value={filterTier}
            onChange={e => setFilterTier(e.target.value)}
            style={{ ...inputStyle, maxWidth: 160, cursor: 'pointer' }}
          >
            <option value="">Todos os tiers</option>
            <option value="free">Gratuita</option>
            <option value="member">Membro</option>
            <option value="admin">Admin</option>
          </select>
          <button
            onClick={() => setCreating(true)}
            className="btn-essence"
            style={{ padding: '10px 20px', fontSize: '0.85rem' }}
          >
            + Nova membro
          </button>
        </div>

        {/* Feedback */}
        {successMsg && (
          <div style={{ background: 'rgba(138,200,138,0.1)', border: '1px solid rgba(138,200,138,0.3)', borderRadius: 10, padding: '10px 16px', marginBottom: 16, fontSize: '0.85rem', color: '#a0e0a0' }}>
            {successMsg}
          </div>
        )}
        {apiError && (
          <div style={{ background: 'rgba(220,80,80,0.1)', border: '1px solid rgba(220,80,80,0.3)', borderRadius: 10, padding: '10px 16px', marginBottom: 16, fontSize: '0.85rem', color: '#f08080' }}>
            {apiError} <button onClick={() => setApiError('')} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', marginLeft: 8 }}>✕</button>
          </div>
        )}

        {/* Table */}
        <div className="glass" style={{ borderRadius: 20, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                  {['Membro', 'E-mail', 'Tier', 'Fase', 'Entrou em', 'Último acesso', 'Ações'].map(col => (
                    <th key={col} style={{
                      textAlign: 'left',
                      padding: '14px 16px',
                      fontSize: '0.62rem',
                      letterSpacing: '0.15em',
                      textTransform: 'uppercase',
                      color: 'var(--e-gold)',
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                    }}>{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {members.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ padding: '40px', textAlign: 'center', color: 'var(--e-muted)', fontSize: '0.9rem' }}>
                      Nenhuma membro encontrada
                    </td>
                  </tr>
                )}
                {members.map((m, i) => (
                  <tr
                    key={m.id}
                    style={{
                      borderBottom: '1px solid rgba(255,255,255,0.04)',
                      background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
                      transition: 'background 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                    onMouseLeave={e => (e.currentTarget.style.background = i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)')}
                  >
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: '1.3rem' }}>{m.avatar}</span>
                        <span style={{ fontSize: '0.9rem', color: 'var(--e-cream)' }}>{m.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.82rem', color: 'var(--e-muted)' }}>{m.email}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <select
                        value={m.tier}
                        onChange={e => handleTierChange(m.id, e.target.value as Tier)}
                        disabled={m.tier === 'admin'}
                        style={{
                          background: TIER_COLORS[m.tier],
                          border: 'none',
                          borderRadius: 20,
                          padding: '4px 10px',
                          fontSize: '0.72rem',
                          color: TIER_TEXT[m.tier],
                          cursor: m.tier === 'admin' ? 'default' : 'pointer',
                          outline: 'none',
                        }}
                      >
                        <option value="free">Gratuita</option>
                        <option value="member">Membro</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.82rem', color: 'var(--e-muted)', textAlign: 'center' }}>{m.phase}</td>
                    <td style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--e-muted)', whiteSpace: 'nowrap' }}>
                      {m.joined_at?.split(' ')[0] ?? '—'}
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: '0.78rem', color: 'var(--e-muted)', whiteSpace: 'nowrap' }}>
                      {m.last_login?.split(' ')[0] ?? '—'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => setEditing(m)}
                          style={{ fontSize: '0.75rem', color: 'var(--e-gold)', background: 'rgba(201,164,122,0.1)', border: '1px solid rgba(201,164,122,0.2)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                        >
                          Editar
                        </button>
                        {m.tier !== 'admin' && (
                          <button
                            onClick={() => handleDelete(m.id, m.name)}
                            style={{ fontSize: '0.75rem', color: 'var(--e-rose)', background: 'rgba(184,118,138,0.1)', border: '1px solid rgba(184,118,138,0.2)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                          >
                            Excluir
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upgrade requests */}
        <div className="glass" style={{ borderRadius: 20, padding: '20px 24px', marginTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', margin: 0 }}>
              Solicitações de Upgrade
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--e-muted)' }}>{upgradeRequests.length} pendentes</span>
          </div>
          {upgradeRequests.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)' }}>Nenhuma solicitação pendente.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {upgradeRequests.map((request) => (
                <div key={request.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '12px 14px' }}>
                  <div>
                    <div style={{ fontSize: '0.88rem', color: 'var(--e-cream)' }}>{request.avatar} {request.name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--e-muted)' }}>{request.email}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span style={{ fontSize: '0.74rem', color: 'var(--e-muted)' }}>{request.upgrade_requested_at?.split(' ')[0]}</span>
                    <button
                      onClick={() => approveUpgrade(request.id)}
                      style={{ fontSize: '0.75rem', color: '#a0e0a0', background: 'rgba(138,200,138,0.1)', border: '1px solid rgba(138,200,138,0.25)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                    >
                      Aprovar
                    </button>
                    <button
                      onClick={() => rejectUpgrade(request.id)}
                      style={{ fontSize: '0.75rem', color: '#f08080', background: 'rgba(220,80,80,0.1)', border: '1px solid rgba(220,80,80,0.25)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                    >
                      Rejeitar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Testimonials moderation */}
        <div className="glass" style={{ borderRadius: 20, padding: '20px 24px', marginTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', margin: 0 }}>
              Moderação de Testemunhos
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--e-muted)' }}>{pendingTestimonials.length} pendentes</span>
          </div>
          {pendingTestimonials.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--e-muted)' }}>Nenhum testemunho pendente.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {pendingTestimonials.map((t) => (
                <div key={t.id} style={{ border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: '14px 16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--e-cream)' }}>
                        {t.is_anonymous ? 'Anônima' : t.name_display} {t.city ? `· ${t.city}` : ''} · {t.phase}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--e-muted)' }}>
                        Enviado por: {t.submitter_name ?? '—'} ({t.submitter_email ?? '—'})
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        onClick={() => approveTestimonial(t.id)}
                        style={{ fontSize: '0.75rem', color: '#a0e0a0', background: 'rgba(138,200,138,0.1)', border: '1px solid rgba(138,200,138,0.25)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                      >
                        Aprovar
                      </button>
                      <button
                        onClick={() => rejectTestimonial(t.id)}
                        style={{ fontSize: '0.75rem', color: '#f08080', background: 'rgba(220,80,80,0.1)', border: '1px solid rgba(220,80,80,0.25)', borderRadius: 8, padding: '4px 12px', cursor: 'pointer' }}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <div style={{ fontSize: '0.64rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-muted)', marginBottom: 4 }}>Antes</div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--e-muted)', lineHeight: '1.6' }}>{t.before_text}</p>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.64rem', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--e-gold)', marginBottom: 4 }}>Depois</div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--e-text)', lineHeight: '1.6' }}>{t.after_text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Content manager */}
        <div className="glass" style={{ borderRadius: 20, padding: '20px 24px', marginTop: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', color: 'var(--e-cream)', margin: 0 }}>
              Conteúdo do Portal
            </h3>
            <button
              onClick={() => setCreatingContent(true)}
              className="btn-essence"
              style={{ padding: '8px 16px', fontSize: '0.78rem' }}
            >
              + Novo conteúdo
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
                  {['Título', 'Tipo', 'Fase', 'Ordem', 'Acesso', 'Ativo', 'Ações'].map(col => (
                    <th key={col} style={{ textAlign: 'left', padding: '10px 8px', fontSize: '0.62rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--e-gold)', fontWeight: 500 }}>
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {contentItems.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '10px 8px', fontSize: '0.85rem', color: 'var(--e-cream)' }}>{item.title}</td>
                    <td style={{ padding: '10px 8px', fontSize: '0.8rem', color: 'var(--e-muted)' }}>{item.type}</td>
                    <td style={{ padding: '10px 8px', fontSize: '0.8rem', color: 'var(--e-muted)' }}>{item.phase}</td>
                    <td style={{ padding: '10px 8px', fontSize: '0.8rem', color: 'var(--e-muted)' }}>{item.sort_order}</td>
                    <td style={{ padding: '10px 8px', fontSize: '0.8rem', color: item.is_free ? 'var(--e-muted)' : 'var(--e-gold)' }}>
                      {item.is_free ? 'Grátis' : 'Membros'}
                    </td>
                    <td style={{ padding: '10px 8px', fontSize: '0.8rem', color: item.is_active ? '#a0e0a0' : '#f08080' }}>
                      {item.is_active ? 'Sim' : 'Não'}
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          onClick={() => setEditingContent(item)}
                          style={{ fontSize: '0.75rem', color: 'var(--e-gold)', background: 'rgba(201,164,122,0.1)', border: '1px solid rgba(201,164,122,0.2)', borderRadius: 8, padding: '4px 10px', cursor: 'pointer' }}
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => handleDeleteContent(item.id, item.title)}
                          style={{ fontSize: '0.75rem', color: 'var(--e-rose)', background: 'rgba(184,118,138,0.1)', border: '1px solid rgba(184,118,138,0.2)', borderRadius: 8, padding: '4px 10px', cursor: 'pointer' }}
                        >
                          Excluir
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {contentItems.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ padding: '18px 8px', fontSize: '0.85rem', color: 'var(--e-muted)' }}>
                      Nenhum conteúdo cadastrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal: Edit */}
      {editing && (
        <Modal title={`Editar: ${editing.name}`} onClose={() => setEditing(null)}>
          <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={labelStyle}>Nome</label>
              <input name="name" defaultValue={editing.name} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>E-mail</label>
              <input name="email" defaultValue={editing.email} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Tier</label>
              <select name="tier" defaultValue={editing.tier} style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="free">Gratuita</option>
                <option value="member">Membro</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Avatar (emoji)</label>
              <input name="avatar" defaultValue={editing.avatar} style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Nova senha (deixe em branco para não alterar)</label>
              <input name="password" type="password" placeholder="••••••" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Notas internas</label>
              <textarea name="notes" defaultValue={editing.notes ?? ''} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" onClick={() => setEditing(null)} className="btn-ghost" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Cancelar</button>
              <button type="submit" className="btn-essence" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Salvar</button>
            </div>
          </form>
        </Modal>
      )}

      {/* Modal: Create */}
      {creating && (
        <Modal title="Nova membro" onClose={() => setCreating(false)}>
          <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={labelStyle}>Nome *</label>
              <input name="name" required style={inputStyle} placeholder="Nome completo" />
            </div>
            <div>
              <label style={labelStyle}>E-mail *</label>
              <input name="email" type="email" required style={inputStyle} placeholder="email@dominio.com" />
            </div>
            <div>
              <label style={labelStyle}>Senha (padrão: essencia123)</label>
              <input name="password" type="password" style={inputStyle} placeholder="••••••" />
            </div>
            <div>
              <label style={labelStyle}>Tier</label>
              <select name="tier" defaultValue="free" style={{ ...inputStyle, cursor: 'pointer' }}>
                <option value="free">Gratuita</option>
                <option value="member">Membro</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Avatar (emoji)</label>
              <input name="avatar" defaultValue="🌸" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>Notas internas</label>
              <textarea name="notes" rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
              <button type="button" onClick={() => setCreating(false)} className="btn-ghost" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Cancelar</button>
              <button type="submit" className="btn-essence" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Criar</button>
            </div>
          </form>
        </Modal>
      )}

      {creatingContent && (
        <Modal title="Novo conteúdo" onClose={() => setCreatingContent(false)}>
          <form onSubmit={handleCreateContent} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Título *</label>
              <input name="title" required style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Tipo</label>
                <select name="type" defaultValue="audio" style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="audio">audio</option>
                  <option value="text">text</option>
                  <option value="workshop">workshop</option>
                  <option value="exercise">exercise</option>
                  <option value="video">video</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Fase</label>
                <select name="phase" defaultValue="Eternas" style={{ ...inputStyle, cursor: 'pointer' }}>
                  {['Eternas', 'Renascida', 'Ascendida', 'Criadora', 'Radiante'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Descrição</label>
              <textarea name="description" rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Duração</label>
                <input name="duration" placeholder="18 min" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Ordem</label>
                <input name="sort_order" type="number" defaultValue={0} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>URL (áudio/vídeo)</label>
              <input name="url" placeholder="https://..." style={inputStyle} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--e-muted)', fontSize: '0.82rem' }}>
              <input type="checkbox" name="is_free" />
              Conteúdo gratuito
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--e-muted)', fontSize: '0.82rem' }}>
              <input type="checkbox" name="is_active" defaultChecked />
              Ativo
            </label>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setCreatingContent(false)} className="btn-ghost" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Cancelar</button>
              <button type="submit" className="btn-essence" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Criar</button>
            </div>
          </form>
        </Modal>
      )}

      {editingContent && (
        <Modal title={`Editar conteúdo: ${editingContent.title}`} onClose={() => setEditingContent(null)}>
          <form onSubmit={handleSaveContent} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label style={labelStyle}>Título *</label>
              <input name="title" required defaultValue={editingContent.title} style={inputStyle} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Tipo</label>
                <select name="type" defaultValue={editingContent.type} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="audio">audio</option>
                  <option value="text">text</option>
                  <option value="workshop">workshop</option>
                  <option value="exercise">exercise</option>
                  <option value="video">video</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Fase</label>
                <select name="phase" defaultValue={editingContent.phase} style={{ ...inputStyle, cursor: 'pointer' }}>
                  {['Eternas', 'Renascida', 'Ascendida', 'Criadora', 'Radiante'].map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label style={labelStyle}>Descrição</label>
              <textarea name="description" defaultValue={editingContent.description ?? ''} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label style={labelStyle}>Duração</label>
                <input name="duration" defaultValue={editingContent.duration ?? ''} placeholder="18 min" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Ordem</label>
                <input name="sort_order" type="number" defaultValue={editingContent.sort_order} style={inputStyle} />
              </div>
            </div>
            <div>
              <label style={labelStyle}>URL (áudio/vídeo)</label>
              <input name="url" defaultValue={editingContent.url ?? ''} placeholder="https://..." style={inputStyle} />
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--e-muted)', fontSize: '0.82rem' }}>
              <input type="checkbox" name="is_free" defaultChecked={!!editingContent.is_free} />
              Conteúdo gratuito
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--e-muted)', fontSize: '0.82rem' }}>
              <input type="checkbox" name="is_active" defaultChecked={!!editingContent.is_active} />
              Ativo
            </label>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => setEditingContent(null)} className="btn-ghost" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Cancelar</button>
              <button type="submit" className="btn-essence" style={{ padding: '10px 20px', fontSize: '0.85rem' }}>Salvar</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        background: 'rgba(10,7,16,0.85)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
        backdropFilter: 'blur(6px)',
      }}
      onClick={onClose}
    >
      <div
        className="glass"
        style={{ borderRadius: 24, padding: '36px 32px', width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h3 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.3rem', color: 'var(--e-cream)' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--e-muted)', cursor: 'pointer', fontSize: '1.2rem' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}
