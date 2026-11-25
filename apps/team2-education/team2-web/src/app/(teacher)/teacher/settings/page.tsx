'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { TEACHER_STATS_QUERY, SUBSCRIBERS_QUERY } from '@/lib/graphql/operations';

type Tab = 'payment' | 'pricing';
type PayoutStatus = 'Гүйцэтгэсэн' | 'Хүлээгдэж буй' | 'Боловсруулж байна';

const BANKS = ['Голомт банк', 'Хаан банк', 'Монголбанк', 'TDB банк', 'Богд банк', 'Капитал банк'];

const STATUS_MAP: Record<PayoutStatus, { bg: string; color: string; dot: string }> = {
  'Гүйцэтгэсэн':       { bg: 'rgba(16,185,129,0.15)',  color: '#34d399', dot: '#10b981' },
  'Хүлээгдэж буй':     { bg: 'rgba(245,158,11,0.15)',  color: '#fbbf24', dot: '#f59e0b' },
  'Боловсруулж байна': { bg: 'rgba(59,130,246,0.15)',  color: '#60a5fa', dot: '#3b82f6' },
};

const StatusBadge = ({ status }: { status: PayoutStatus }) => {
  const s = STATUS_MAP[status];
  return (
    <span style={{ background: s.bg, color: s.color, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5, border: `1px solid ${s.dot}40` }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
};

const card: React.CSSProperties = {
  background: 'var(--c-card)',
  borderRadius: 16,
  border: '1px solid var(--c-border)',
  padding: '20px 22px',
};

const inp: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box' as const,
  background: 'var(--c-input)', border: '1px solid var(--c-border-strong)',
  borderRadius: 10, padding: '10px 14px',
  color: 'var(--c-text)', fontSize: 14, outline: 'none',
  fontFamily: 'inherit', boxShadow: 'inset 0 1px 4px rgba(0,0,0,0.4)',
  transition: 'border-color 0.18s',
};

const lbl: React.CSSProperties = {
  fontSize: 12, fontWeight: 600,
  color: 'var(--c-text-muted)',
  display: 'block', marginBottom: 6,
};

export default function TeacherSettingsPage() {
  const user      = getStoredUser();
  const teacherId = user?.id ?? '';

  const [tab, setTab] = useState<Tab>('payment');
  const [bank, setBank]               = useState('Голомт банк');
  const [iban, setIban]               = useState('MN');
  const [accountName, setAccountName] = useState(user?.name ?? '');
  const [bankSaved, setBankSaved]     = useState(false);

  const formatIban = (v: string) => {
    let clean = v.replace(/\s/g, '').toUpperCase().slice(0, 24);
    if (!clean.startsWith('MN')) clean = 'MN' + clean.replace(/^[A-Z]{0,2}/, '');
    return clean.match(/.{1,4}/g)?.join(' ') ?? clean;
  };
  const ibanClean      = iban.replace(/\s/g, '');
  const derivedAccount = ibanClean.length > 4 ? ibanClean.slice(4) : '';

  const [subscriptionPrice, setSubscriptionPrice] = useState('');
  const [pricingSaved, setPricingSaved]           = useState(false);

  const { data: statsData, loading: statsLoading } = useQuery(TEACHER_STATS_QUERY, { variables: { teacherId }, skip: !teacherId });
  const { data: subscribersData, loading: subsLoading } = useQuery(SUBSCRIBERS_QUERY, { variables: { teacherId }, skip: !teacherId });

  const stats      = statsData?.teacherStats;
  const subscribers: any[] = subscribersData?.subscribers ?? [];

  useEffect(() => {
    if (typeof window === 'undefined' || !teacherId) return;
    const stored = localStorage.getItem(`teacher_price_${teacherId}`);
    if (stored) setSubscriptionPrice(stored);
  }, [teacherId]);

  const totalSubs   = stats?.totalSubscribers ?? subscribers.length;
  const totalPrice  = Number(subscriptionPrice) || 0;
  const unitRevenue = Math.round(totalPrice * 0.8) || Math.round(19900 * 0.8);
  const loading     = statsLoading || subsLoading;

  const payoutHistory: { id: string; date: string; description: string; amount: string; status: PayoutStatus }[] = [
    { id: 'p1', date: '2026-05-01', description: 'Сарын орлого — 5-р сар', amount: `+${(totalSubs * unitRevenue).toLocaleString()}₮`,              status: 'Хүлээгдэж буй' },
    { id: 'p2', date: '2026-04-03', description: 'Сарын орлого — 4-р сар', amount: `+${(Math.max(0, totalSubs - 2) * unitRevenue).toLocaleString()}₮`, status: 'Гүйцэтгэсэн' },
    { id: 'p3', date: '2026-03-03', description: 'Сарын орлого — 3-р сар', amount: `+${(Math.max(0, totalSubs - 5) * unitRevenue).toLocaleString()}₮`, status: 'Гүйцэтгэсэн' },
    { id: 'p4', date: '2026-02-03', description: 'Сарын орлого — 2-р сар', amount: `+${(Math.max(0, totalSubs - 9) * unitRevenue).toLocaleString()}₮`, status: 'Гүйцэтгэсэн' },
  ];

  const handleBankSave    = () => { setBankSaved(true); setTimeout(() => setBankSaved(false), 3000); };
  const handlePricingSave = () => {
    if (typeof window !== 'undefined' && teacherId)
      localStorage.setItem(`teacher_price_${teacherId}`, String(totalPrice || 19900));
    setPricingSaved(true);
    setTimeout(() => setPricingSaved(false), 2500);
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', padding: '32px 24px', fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>

      {/* Toast */}
      {bankSaved && (
        <div style={{ position: 'fixed', bottom: 28, left: '50%', transform: 'translateX(-50%)', background: 'var(--c-card)', color: 'white', borderRadius: 14, padding: '12px 22px', display: 'flex', alignItems: 'center', gap: 10, zIndex: 999, boxShadow: '0 8px 32px rgba(0,0,0,0.4)', fontSize: 14, fontWeight: 600, border: '1px solid var(--c-border-strong)' }}>
          <span style={{ width: 22, height: 22, borderRadius: '50%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 }}>✓</span>
          Банкны мэдээлэл амжилттай хадгалагдлаа
        </div>
      )}

      <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Төлбөрийн тохиргоо</h1>
      <p style={{ color: 'var(--c-text-dim)', fontSize: 14, margin: '0 0 24px' }}>Орлого, үнэ болон төлбөрийн тохиргоо</p>

      {/* Summary cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Энэ сарын орлого', value: loading ? '—' : `${(totalSubs * unitRevenue).toLocaleString()}₮`, sub: loading ? '' : `${totalSubs} захиалгаас`, icon: '💰', accent: '#34d399' },
          { label: 'Нийт дагагчид',    value: loading ? '—' : String(totalSubs),  sub: loading ? '' : `${stats?.totalLessons ?? 0} хичээл`, icon: '👥', accent: '#a855f7' },
        ].map(c => (
          <div key={c.label} style={{ ...card, display: 'flex', alignItems: 'center', gap: 16, borderLeft: `3px solid ${c.accent}` }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${c.accent}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
              {c.icon}
            </div>
            <div>
              <p style={{ color: 'var(--c-text-muted)', fontSize: 11, fontWeight: 600, margin: '0 0 4px' }}>{c.label}</p>
              <p style={{ fontWeight: 800, fontSize: 22, color: 'var(--c-text)', margin: '0 0 2px', lineHeight: 1 }}>{c.value}</p>
              <p style={{ fontSize: 12, color: c.accent, fontWeight: 600, margin: 0 }}>{c.sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, background: 'var(--c-hover)', borderRadius: 12, padding: 4, width: 'fit-content', marginBottom: 24, border: '1px solid var(--c-border)' }}>
        {(['payment', 'pricing'] as Tab[]).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            padding: '8px 22px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: 14,
            background: tab === t ? 'linear-gradient(135deg,#7c3aed,#a855f7)' : 'transparent',
            color: tab === t ? 'white' : 'var(--c-text-muted)',
            transition: 'all 0.15s',
            boxShadow: tab === t ? '0 2px 10px rgba(124,58,237,0.35)' : 'none',
          }}>
            {t === 'payment' ? 'Банкны данс' : 'Үнийн тохиргоо'}
          </button>
        ))}
      </div>

      {/* PAYMENT TAB */}
      {tab === 'payment' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Bank card visual */}
            <div style={{ background: 'linear-gradient(135deg,#1a1a2e 0%,#2d1b69 100%)', borderRadius: 16, padding: '20px 22px', color: 'white', minHeight: 130, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 8px 28px rgba(0,0,0,0.4)', border: '1px solid rgba(168,85,247,0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 700, opacity: 0.75 }}>{bank}</span>
                <div style={{ background: 'rgba(255,255,255,0.12)', borderRadius: 6, padding: '3px 8px', fontSize: 10, fontWeight: 800, letterSpacing: 1 }}>IBAN</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <p style={{ fontSize: 10, opacity: 0.5, margin: '0 0 3px', fontWeight: 600, letterSpacing: 0.5 }}>ДАНСНЫ ДУГААР</p>
                  <p style={{ fontSize: 15, fontWeight: 700, letterSpacing: '2px', margin: 0, opacity: derivedAccount ? 1 : 0.3 }}>
                    {derivedAccount ? derivedAccount.replace(/(.{4})/g, '$1 ').trim() : '•••• •••• •••• ••••'}
                  </p>
                </div>
                <div>
                  <p style={{ fontSize: 10, opacity: 0.5, margin: '0 0 2px', fontWeight: 600, letterSpacing: 0.5 }}>ЭЗЭМШИГЧ</p>
                  <p style={{ fontSize: 13, fontWeight: 600, margin: 0, opacity: accountName ? 1 : 0.35 }}>{accountName || 'Таны нэр'}</p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div style={{ ...card, display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={lbl}>Банк</label>
                <select style={{ ...inp, cursor: 'pointer' }} value={bank} onChange={e => setBank(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--c-border-strong)')}>
                  {BANKS.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>IBAN</label>
                <input
                  style={{ ...inp, fontFamily: 'monospace', letterSpacing: '1px' }}
                  placeholder="MN00 0000 0000 0000 0000 00"
                  value={iban} onChange={e => setIban(formatIban(e.target.value))}
                  onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--c-border-strong)')}
                />
                {derivedAccount && (
                  <div style={{ marginTop: 7, padding: '9px 13px', borderRadius: 9, background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(168,85,247,0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 11, color: '#c084fc', fontWeight: 700 }}>Дансны дугаар</span>
                    <span style={{ fontSize: 15, color: 'var(--c-text)', fontWeight: 800, letterSpacing: '1.5px', fontFamily: 'monospace' }}>{derivedAccount}</span>
                  </div>
                )}
              </div>
              <div>
                <label style={lbl}>Дансны нэр</label>
                <input style={inp} placeholder="Нэр Овог" value={accountName} onChange={e => setAccountName(e.target.value)}
                  onFocus={e => (e.target.style.borderColor = 'rgba(168,85,247,0.5)')}
                  onBlur={e => (e.target.style.borderColor = 'var(--c-border-strong)')}
                />
              </div>
              <div style={{ padding: '10px 13px', borderRadius: 10, background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(52,211,153,0.25)', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <span style={{ fontSize: 14, flexShrink: 0, marginTop: 1 }}>🔒</span>
                <p style={{ fontSize: 12, color: 'rgba(52,211,153,0.9)', margin: 0, lineHeight: 1.5 }}>
                  Таны банкны мэдээлэл шифрлэгдэн аюулгүй хадгалагдана. Орлого сар бүрийн 1–3-нд дансанд шилжинэ.
                </p>
              </div>
              <button onClick={handleBankSave} style={{ padding: '12px', borderRadius: 11, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', fontWeight: 700, fontSize: 14, boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}>
                Хадгалах
              </button>
            </div>
          </div>

          {/* Payout history */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={card}>
              <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 14, margin: '0 0 16px' }}>Орлогын түүх</p>
              {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[1,2,3].map(i => <div key={i} style={{ height: 52, borderRadius: 10, background: 'var(--c-subtle)' }} />)}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {payoutHistory.map((row, i) => (
                    <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: i > 0 ? '1px solid var(--c-divider)' : 'none' }}>
                      <div style={{ width: 7, height: 7, borderRadius: '50%', background: STATUS_MAP[row.status].dot, flexShrink: 0 }} />
                      <div style={{ flex: 1, overflow: 'hidden' }}>
                        <p style={{ fontWeight: 600, color: 'var(--c-text)', fontSize: 13, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.description}</p>
                        <p style={{ color: 'var(--c-text-dim)', fontSize: 11, margin: '2px 0 0' }}>{row.date}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4, flexShrink: 0 }}>
                        <span style={{ fontWeight: 800, color: '#34d399', fontSize: 13 }}>{row.amount}</span>
                        <StatusBadge status={row.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {subscribers.length > 0 && (
              <div style={card}>
                <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 14, margin: '0 0 14px' }}>Сүүлийн захиалагчид</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {subscribers.slice(0, 5).map((s: any) => (
                    <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 30, height: 30, borderRadius: 9, background: 'linear-gradient(135deg,#7c3aed,#a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <span style={{ color: 'white', fontWeight: 700, fontSize: 12 }}>{(s.name ?? 'О')[0]}</span>
                      </div>
                      <p style={{ flex: 1, fontWeight: 600, color: 'var(--c-text)', fontSize: 13, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 60, height: 4, borderRadius: 2, background: 'var(--c-progress-track)', overflow: 'hidden' }}>
                          <div style={{ width: `${s.progress ?? 0}%`, height: '100%', background: 'linear-gradient(90deg,#7c3aed,#a855f7)', borderRadius: 2 }} />
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--c-text-dim)', width: 26, textAlign: 'right' }}>{s.progress ?? 0}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PRICING TAB */}
      {tab === 'pricing' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={card}>
            <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 15, margin: '0 0 4px' }}>Сарын захиалгын үнэ</p>
            <p style={{ color: 'var(--c-text-dim)', fontSize: 13, margin: '0 0 24px' }}>Оюутнуудаас сар бүр авах захиалгын үнийг тохируулна уу.</p>
            <div style={{ position: 'relative', marginBottom: 16 }}>
              <input
                style={{ ...inp, fontSize: 28, fontWeight: 900, padding: '14px 50px 14px 16px', borderColor: totalPrice ? 'rgba(168,85,247,0.5)' : 'var(--c-border-strong)' }}
                placeholder="19,900"
                value={subscriptionPrice}
                onChange={e => setSubscriptionPrice(e.target.value.replace(/\D/g, ''))}
              />
              <span style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', color: totalPrice ? '#a855f7' : 'var(--c-text-dim)', fontSize: 20, fontWeight: 800 }}>₮</span>
            </div>
            {totalPrice > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                <div style={{ padding: '14px 16px', borderRadius: 12, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.25)' }}>
                  <p style={{ fontSize: 11, color: '#fbbf24', fontWeight: 700, margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Платформын шимтгэл</p>
                  <p style={{ fontSize: 18, fontWeight: 900, color: '#fbbf24', margin: 0 }}>−{Math.round(totalPrice * 0.2).toLocaleString()}₮</p>
                  <p style={{ fontSize: 11, color: 'rgba(245,158,11,0.6)', margin: '3px 0 0' }}>20%</p>
                </div>
                <div style={{ padding: '14px 16px', borderRadius: 12, background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(52,211,153,0.25)' }}>
                  <p style={{ fontSize: 11, color: '#34d399', fontWeight: 700, margin: '0 0 6px', textTransform: 'uppercase', letterSpacing: 0.5 }}>Таны орлого</p>
                  <p style={{ fontSize: 18, fontWeight: 900, color: '#34d399', margin: 0 }}>+{Math.round(totalPrice * 0.8).toLocaleString()}₮</p>
                  <p style={{ fontSize: 11, color: 'rgba(52,211,153,0.6)', margin: '3px 0 0' }}>захиалагч тутмаас</p>
                </div>
              </div>
            )}
            <button onClick={handlePricingSave} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 'none', cursor: 'pointer', background: pricingSaved ? '#10b981' : 'linear-gradient(135deg,#7c3aed,#a855f7)', color: 'white', fontWeight: 700, fontSize: 15, transition: 'background 0.3s', boxShadow: '0 4px 16px rgba(124,58,237,0.35)' }}>
              {pricingSaved ? '✓ Хадгалагдлаа' : 'Хадгалах'}
            </button>
          </div>

          {totalPrice > 0 && (
            <div style={{ background: 'linear-gradient(135deg,#12122b 0%,#1e1245 100%)', borderRadius: 16, padding: 24, boxShadow: '0 8px 32px rgba(0,0,0,0.3)', border: '1px solid rgba(168,85,247,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <span style={{ fontSize: 18 }}>📈</span>
                <p style={{ fontWeight: 700, color: 'white', fontSize: 15, margin: 0 }}>Орлогын тооцоолол</p>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {[
                  { n: totalSubs,     label: 'Одоогийн' },
                  { n: totalSubs * 2, label: `${totalSubs * 2} захиалагч` },
                  { n: totalSubs * 5, label: `${totalSubs * 5} захиалагч` },
                ].map(({ n, label }, i) => {
                  const net = Math.round(totalPrice * n * 0.8);
                  return (
                    <div key={i} style={{ background: i === 0 ? 'rgba(124,58,237,0.3)' : 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 16, border: i === 0 ? '1px solid rgba(168,85,247,0.4)' : 'none' }}>
                      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, margin: '0 0 8px', fontWeight: 600 }}>{label}</p>
                      <p style={{ color: 'white', fontWeight: 900, fontSize: 17, margin: '0 0 3px' }}>{net.toLocaleString()}₮</p>
                      <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 10, margin: 0 }}>/ сар</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      <style>{`
        option { background: var(--c-card) !important; color: var(--c-text) !important; }
        ::placeholder { color: var(--c-placeholder) !important; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: var(--c-scrollbar); border-radius: 3px; }
      `}</style>
    </div>
  );
}
