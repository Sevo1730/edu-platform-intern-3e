'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { SUBSCRIBED_TEACHERS_QUERY } from '@/lib/graphql/operations';

type CardType = 'international' | 'mongolian';
type ModalStep = 'form' | 'connecting' | 'success';

interface SavedCard {
  id: string;
  type: CardType;
  brand: string;
  last4: string;
  expiry: string;
  isDefault: boolean;
  bankColor?: string;
}

const MONGOLIAN_BANKS = [
  { name: 'Голомт банк',    color: '#1A5EA8', short: 'ГБ' },
  { name: 'Хаан банк',      color: '#D4003B', short: 'ХБ' },
  { name: 'TDB банк',       color: '#00529B', short: 'TDB' },
  { name: 'Богд банк',      color: '#006341', short: 'ББ' },
  { name: 'Капитал банк',   color: '#E65C00', short: 'КБ' },
  { name: 'Хас банк',       color: '#0066CC', short: 'ХС' },
  { name: 'Интерданс банк', color: '#8B008B', short: 'ИБ' },
];

const INITIAL_CARDS: SavedCard[] = [
  { id: '1', type: 'international', brand: 'visa', last4: '4242', expiry: '12/27', isDefault: true },
];

const CONNECTING_STEPS = [
  'Картын мэдээлэл шалгаж байна...',
  'Банктай холбогдож байна...',
  'Баталгаажуулж байна...',
];

function CardPreview({ card }: { card: SavedCard | undefined }) {
  if (!card) {
    return (
      <div style={{ background: 'linear-gradient(135deg,#1a1a2e 0%,#0f0f1e 100%)', borderRadius: 16, padding: '24px', aspectRatio: '1.6/1', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 8, border: '1.5px dashed rgba(255,255,255,0.12)' }}>
        <span style={{ fontSize: 28, opacity: 0.4 }}>💳</span>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 13, fontWeight: 600, margin: 0 }}>Карт байхгүй</p>
      </div>
    );
  }

  const isMn = card.type === 'mongolian';
  const bank = isMn ? MONGOLIAN_BANKS.find(b => b.name === card.brand) : null;
  const bgGrad = isMn
    ? `linear-gradient(135deg,${bank?.color ?? '#1A5EA8'} 0%,${bank?.color ?? '#1A5EA8'}99 100%)`
    : 'linear-gradient(135deg,#1a1a2e 0%,#2D3561 100%)';

  return (
    <div style={{ background: bgGrad, borderRadius: 16, padding: '22px 24px', aspectRatio: '1.6/1', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 12px 32px rgba(0,0,0,0.4)', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -28, top: -28, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
      <div style={{ position: 'absolute', right: 24, bottom: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
        <div style={{ width: 36, height: 28, borderRadius: 5, background: 'rgba(255,255,255,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 20, height: 16, borderRadius: 3, background: 'linear-gradient(135deg,#FFD700,#FFA500)', border: '1px solid rgba(255,255,255,0.3)' }} />
        </div>
        {isMn ? (
          <span style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 900, fontSize: 13, letterSpacing: 1 }}>{bank?.short}</span>
        ) : (
          <span style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 900, fontSize: 14, fontStyle: 'italic', letterSpacing: '-0.5px' }}>VISA</span>
        )}
      </div>

      <div style={{ position: 'relative' }}>
        <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: 600, letterSpacing: 2, margin: '0 0 6px', textTransform: 'uppercase' }}>
          {isMn ? card.brand : 'Card number'}
        </p>
        <p style={{ color: 'white', fontSize: 16, fontWeight: 700, letterSpacing: '3px', fontFamily: 'monospace', margin: '0 0 12px' }}>
          •••• •••• •••• {card.last4}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 9, letterSpacing: 1, margin: '0 0 3px', textTransform: 'uppercase' }}>Expires</p>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, fontWeight: 700, fontFamily: 'monospace', margin: 0 }}>{card.expiry}</p>
          </div>
          <span style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 20, padding: '3px 10px', color: 'rgba(255,255,255,0.85)', fontSize: 11, fontWeight: 700 }}>Үндсэн</span>
        </div>
      </div>
    </div>
  );
}

function CardLogo({ card }: { card: SavedCard }) {
  if (card.type === 'mongolian') {
    const bank = MONGOLIAN_BANKS.find(b => b.name === card.brand);
    return (
      <div style={{ width: 44, height: 28, borderRadius: 6, background: bank?.color ?? '#9AAAC5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <span style={{ color: 'white', fontWeight: 800, fontSize: 9 }}>{bank?.short ?? 'МН'}</span>
      </div>
    );
  }
  return (
    <div style={{ width: 44, height: 28, borderRadius: 6, background: 'rgba(99,102,241,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <span style={{ fontWeight: 900, fontSize: 13, color: '#818cf8', letterSpacing: '-0.5px', fontStyle: 'italic' }}>VISA</span>
    </div>
  );
}

const darkInput: React.CSSProperties = {
  width: '100%', padding: '10px 12px', borderRadius: 10,
  border: '1px solid var(--c-border-strong)',
  fontSize: 14, outline: 'none',
  background: 'var(--c-input)', color: 'var(--c-text)',
  boxSizing: 'border-box',
  fontFamily: "'Nunito Sans', system-ui, sans-serif",
};

function AddCardModal({ onClose, onAdd }: { onClose: () => void; onAdd: (card: SavedCard) => void }) {
  const [step, setStep]     = useState<ModalStep>('form');
  const [cardType, setCardType] = useState<CardType>('international');
  const [connectIdx, setConnectIdx] = useState(0);

  const [num, setNum]   = useState('');
  const [exp, setExp]   = useState('');
  const [cvc, setCvc]   = useState('');
  const [name, setName] = useState('');

  const [bank, setBank]     = useState(MONGOLIAN_BANKS[0].name);
  const [mnNum, setMnNum]   = useState('');
  const [mnExp, setMnExp]   = useState('');
  const [mnCvc, setMnCvc]   = useState('');
  const [mnName, setMnName] = useState('');

  const formatNum = (v: string) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExp = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d;
  };

  const isExpired = (expStr: string): boolean => {
    if (expStr.length !== 5) return false;
    const [mm, yy] = expStr.split('/');
    const year = 2000 + parseInt(yy, 10);
    const month = parseInt(mm, 10);
    const now = new Date();
    return new Date(year, month - 1, 1) < new Date(now.getFullYear(), now.getMonth(), 1);
  };

  const expExpired   = exp.length === 5 && isExpired(exp);
  const mnExpExpired = mnExp.length === 5 && isExpired(mnExp);

  const isIntlValid = num.replace(/\s/g, '').length === 16 && exp.length === 5 && !expExpired && cvc.length >= 3 && name.trim().length > 0;
  const isMnValid   = mnNum.replace(/\s/g, '').length >= 13 && mnExp.length === 5 && !mnExpExpired && mnCvc.length >= 3 && mnName.trim().length > 0;
  const isFormValid = cardType === 'international' ? isIntlValid : isMnValid;

  function startConnect() {
    if (!isFormValid) return;
    setStep('connecting');
    setConnectIdx(0);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      if (i < CONNECTING_STEPS.length) {
        setConnectIdx(i);
      } else {
        clearInterval(interval);
        setStep('success');
        setTimeout(() => {
          const selectedBank = MONGOLIAN_BANKS.find(b => b.name === bank);
          const digits = (cardType === 'international' ? num : mnNum).replace(/\s/g, '');
          onAdd({
            id: Date.now().toString(),
            type: cardType,
            brand: cardType === 'international' ? (digits.startsWith('4') ? 'visa' : 'mastercard') : bank,
            last4: digits.slice(-4),
            expiry: cardType === 'international' ? exp : mnExp,
            isDefault: false,
            bankColor: cardType === 'mongolian' ? selectedBank?.color : undefined,
          });
          onClose();
        }, 1200);
      }
    }, 700);
  }

  const labelStyle: React.CSSProperties = { fontSize: 12, color: 'var(--c-text-muted)', fontWeight: 700, display: 'block', marginBottom: 6 };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}>
      <div style={{ background: 'var(--c-surface)', borderRadius: 24, padding: 32, width: 420, boxShadow: '0 24px 72px rgba(0,0,0,0.5)', maxHeight: '90vh', overflowY: 'auto', border: '1px solid var(--c-border)' }}>

        {step === 'form' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <p style={{ fontWeight: 800, fontSize: 17, color: 'var(--c-text)', margin: 0 }}>Карт нэмэх</p>
                <p style={{ color: 'var(--c-text-dim)', fontSize: 13, margin: '3px 0 0' }}>Төлбөрийн картаа холбоно уу</p>
              </div>
              <button onClick={onClose} style={{ background: 'var(--c-chip)', border: 'none', cursor: 'pointer', width: 32, height: 32, borderRadius: '50%', fontSize: 18, color: 'var(--c-text-2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
            </div>

            <div style={{ display: 'flex', background: 'var(--c-hover)', borderRadius: 12, padding: 4, marginBottom: 22 }}>
              {(['international', 'mongolian'] as CardType[]).map(t => (
                <button key={t} onClick={() => setCardType(t)} style={{
                  flex: 1, padding: 9, borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600,
                  background: cardType === t ? 'var(--c-card)' : 'transparent',
                  color: cardType === t ? 'var(--c-text)' : 'var(--c-text-muted)',
                  boxShadow: cardType === t ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
                  transition: 'all 0.15s',
                }}>
                  {t === 'international' ? '🌐 Олон улсын' : '🏦 Дотоодын карт'}
                </button>
              ))}
            </div>

            {cardType === 'international' ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div>
                  <label style={labelStyle}>Картын дугаар</label>
                  <input style={darkInput} placeholder="0000 0000 0000 0000" value={num} onChange={e => setNum(formatNum(e.target.value))} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Дуусах огноо</label>
                    <input style={{ ...darkInput, borderColor: expExpired ? '#ef4444' : 'var(--c-border-strong)' }} placeholder="MM/YY" value={exp} onChange={e => setExp(formatExp(e.target.value))} />
                    {expExpired && <p style={{ color: '#ef4444', fontSize: 11, margin: '4px 0 0' }}>Хугацаа дууссан</p>}
                  </div>
                  <div>
                    <label style={labelStyle}>CVC</label>
                    <input style={darkInput} placeholder="123" maxLength={4} value={cvc} onChange={e => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Картын эзэмшигч</label>
                  <input style={darkInput} placeholder="Нэр Овог" value={name} onChange={e => setName(e.target.value)} />
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div>
                  <label style={labelStyle}>Банк сонгох</label>
                  <div style={{ position: 'relative' }}>
                    {(() => {
                      const sel = MONGOLIAN_BANKS.find(b => b.name === bank);
                      return (
                        <>
                          <div style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', width: 28, height: 20, borderRadius: 4, background: sel?.color ?? '#9AAAC5', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 1 }}>
                            <span style={{ color: 'white', fontWeight: 800, fontSize: 8 }}>{sel?.short}</span>
                          </div>
                          <select style={{ ...darkInput, paddingLeft: 50, cursor: 'pointer', appearance: 'none' as any }} value={bank} onChange={e => setBank(e.target.value)}>
                            {MONGOLIAN_BANKS.map(b => <option key={b.name} value={b.name}>{b.name}</option>)}
                          </select>
                          <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--c-text-dim)', fontSize: 12, pointerEvents: 'none' }}>▾</span>
                        </>
                      );
                    })()}
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Картын дугаар</label>
                  <input style={darkInput} placeholder="0000 0000 0000 000" value={mnNum} onChange={e => setMnNum(formatNum(e.target.value))} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label style={labelStyle}>Дуусах огноо</label>
                    <input style={{ ...darkInput, borderColor: mnExpExpired ? '#ef4444' : 'var(--c-border-strong)' }} placeholder="MM/YY" value={mnExp} onChange={e => setMnExp(formatExp(e.target.value))} />
                    {mnExpExpired && <p style={{ color: '#ef4444', fontSize: 11, margin: '4px 0 0' }}>Хугацаа дууссан</p>}
                  </div>
                  <div>
                    <label style={labelStyle}>CVV</label>
                    <input style={darkInput} placeholder="123" maxLength={4} value={mnCvc} onChange={e => setMnCvc(e.target.value.replace(/\D/g, '').slice(0, 4))} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Картын эзэмшигч</label>
                  <input style={darkInput} placeholder="Нэр Овог" value={mnName} onChange={e => setMnName(e.target.value)} />
                </div>
              </div>
            )}

            <button onClick={startConnect} disabled={!isFormValid} style={{
              width: '100%', marginTop: 22, padding: 13, borderRadius: 12, border: 'none',
              cursor: isFormValid ? 'pointer' : 'not-allowed',
              background: isFormValid ? 'linear-gradient(135deg,#6366F1,#2D8CFF)' : 'var(--c-chip)',
              color: isFormValid ? 'white' : 'var(--c-text-dim)', fontWeight: 700, fontSize: 14,
              boxShadow: isFormValid ? '0 4px 12px rgba(99,102,241,0.35)' : 'none',
            }}>
              Карт холбох
            </button>
          </>
        )}

        {step === 'connecting' && (
          <div style={{ padding: '12px 0', textAlign: 'center' }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', border: '4px solid rgba(99,102,241,0.2)', borderTopColor: '#6366F1', margin: '0 auto 22px', animation: 'spin 0.8s linear infinite' }} />
            <p style={{ fontWeight: 800, fontSize: 17, color: 'var(--c-text)', margin: '0 0 26px' }}>Картыг холбож байна...</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {CONNECTING_STEPS.map((s, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12,
                    background: i < connectIdx ? 'rgba(52,211,153,0.15)' : i === connectIdx ? 'rgba(99,102,241,0.15)' : 'var(--c-hover)',
                    color: i < connectIdx ? '#34d399' : i === connectIdx ? '#818cf8' : 'var(--c-text-dim)',
                    border: i === connectIdx ? '2px solid rgba(99,102,241,0.4)' : 'none',
                  }}>
                    {i < connectIdx ? '✓' : i === connectIdx ? '…' : ''}
                  </div>
                  <p style={{ fontSize: 13, color: i < connectIdx ? '#34d399' : i === connectIdx ? '#818cf8' : 'var(--c-text-dim)', fontWeight: i === connectIdx ? 700 : 400, margin: 0 }}>{s}</p>
                </div>
              ))}
            </div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {step === 'success' && (
          <div style={{ padding: '20px 0', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg,#10B981,#059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px', fontSize: 28, color: 'white', boxShadow: '0 8px 24px rgba(16,185,129,0.3)' }}>✓</div>
            <p style={{ fontWeight: 800, fontSize: 18, color: 'var(--c-text)', margin: '0 0 8px' }}>Амжилттай холбогдлоо!</p>
            <p style={{ fontSize: 14, color: 'var(--c-text-dim)', margin: 0 }}>Карт хадгалагдсан картуудад нэмэгдлээ</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudentSettingsPage() {
  const user      = getStoredUser();
  const studentId = user?.id ?? '';

  const [cards, setCards]             = useState<SavedCard[]>(INITIAL_CARDS);
  const [showAddCard, setShowAddCard] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const def = INITIAL_CARDS.find(c => c.isDefault);
    if (def && !localStorage.getItem('default_card'))
      localStorage.setItem('default_card', JSON.stringify(def));
  }, []);

  const { data: subscribedData, loading } = useQuery(SUBSCRIBED_TEACHERS_QUERY, {
    variables: { studentId },
    skip: !studentId,
  });
  const subscribedTeachers: any[] = subscribedData?.subscribedTeachers ?? [];

  const billingHistory = subscribedTeachers.slice(0, 5).map((t: any, i: number) => {
    const months = ['5-р сар', '4-р сар', '3-р сар', '2-р сар', '1-р сар'];
    const dates  = ['2026-05-01', '2026-04-01', '2026-03-01', '2026-02-01', '2026-01-01'];
    return { id: t.id, date: dates[i] ?? dates[0], description: `${t.name} багшийн захиалга`, month: months[i] ?? months[0], amount: '19,900₮' };
  });

  const defaultCard = cards.find(c => c.isDefault);
  const totalSpent  = billingHistory.length * 19900;

  const setDefault = (id: string) =>
    setCards(prev => {
      const updated = prev.map(c => ({ ...c, isDefault: c.id === id }));
      const card = updated.find(c => c.isDefault);
      if (card && typeof window !== 'undefined')
        localStorage.setItem('default_card', JSON.stringify(card));
      return updated;
    });

  const removeCard = (id: string) => setCards(prev => prev.filter(c => c.id !== id));

  const stats = [
    { label: 'Холбосон карт',   value: cards.length,                    icon: '💳', color: '#818cf8', bg: 'rgba(99,102,241,0.15)' },
    { label: 'Захиалсан багш',  value: loading ? '…' : subscribedTeachers.length, icon: '👨‍🏫', color: '#34d399', bg: 'rgba(52,211,153,0.12)' },
    { label: 'Нийт зарцуулсан', value: loading ? '…' : `${totalSpent.toLocaleString()}₮`, icon: '📊', color: '#F59E0B', bg: 'rgba(245,158,11,0.12)' },
  ];

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px', fontFamily: "'Nunito Sans', system-ui, sans-serif", color: 'var(--c-text)' }}>
      {showAddCard && (
        <AddCardModal onClose={() => setShowAddCard(false)} onAdd={c => setCards(prev => [...prev, c])} />
      )}

      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg,#1a1a2e 0%,#2D3561 100%)', borderRadius: 20, padding: '28px 32px', marginBottom: 24, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: -32, top: -32, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.03)' }} />
        <div style={{ position: 'absolute', right: 60, bottom: -50, width: 200, height: 200, borderRadius: '50%', background: 'rgba(99,102,241,0.07)' }} />
        <div style={{ position: 'relative' }}>
          <h1 style={{ fontSize: 22, fontWeight: 900, color: 'white', margin: '0 0 4px' }}>Төлбөрийн тохиргоо</h1>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, margin: '0 0 22px' }}>Картаа удирдаж, төлбөрийн түүхээ харна уу</p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {stats.map(s => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 14, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, flex: '1 1 140px', border: '1px solid var(--c-border)' }}>
                <div style={{ width: 38, height: 38, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{s.icon}</div>
                <div>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 600, margin: '0 0 2px', textTransform: 'uppercase', letterSpacing: 0.5 }}>{s.label}</p>
                  <p style={{ color: 'white', fontSize: 18, fontWeight: 800, margin: 0 }}>{s.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* Left: Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Card preview */}
          <div style={{ background: 'var(--c-card)', borderRadius: 20, padding: 20, border: '1px solid var(--c-border)' }}>
            <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 14, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ width: 4, height: 16, borderRadius: 2, background: 'linear-gradient(180deg,#6366F1,#2D8CFF)', display: 'inline-block' }} />
              Үндсэн карт
            </p>
            <CardPreview card={defaultCard} />
          </div>

          {/* Saved cards list */}
          <div style={{ background: 'var(--c-card)', borderRadius: 20, padding: 20, border: '1px solid var(--c-border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 14, margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 4, height: 16, borderRadius: 2, background: 'linear-gradient(180deg,#6366F1,#2D8CFF)', display: 'inline-block' }} />
                Хадгалагдсан картууд
                <span style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', borderRadius: 20, padding: '1px 8px', fontSize: 12, fontWeight: 700 }}>{cards.length}</span>
              </p>
              <button onClick={() => setShowAddCard(true)} style={{ padding: '6px 14px', borderRadius: 10, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#6366F1,#2D8CFF)', color: 'white', fontWeight: 700, fontSize: 12, boxShadow: '0 3px 10px rgba(99,102,241,0.3)' }}>
                + Нэмэх
              </button>
            </div>

            {cards.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--c-text-dim)' }}>
                <p style={{ fontSize: 28, margin: '0 0 8px' }}>💳</p>
                <p style={{ fontSize: 14, margin: 0 }}>Карт байхгүй байна</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {cards.map(card => (
                  <div key={card.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderRadius: 14, border: `1.5px solid ${card.isDefault ? 'rgba(99,102,241,0.4)' : 'var(--c-border)'}`, background: card.isDefault ? 'rgba(99,102,241,0.1)' : 'var(--c-subtle)' }}>
                    <CardLogo card={card} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 13, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {card.type === 'mongolian' ? card.brand : '•••• ' + card.last4}
                      </p>
                      <p style={{ color: 'var(--c-text-dim)', fontSize: 11, margin: '2px 0 0' }}>
                        {card.type === 'mongolian' ? `•••• ${card.last4}` : `Дуусах: ${card.expiry}`}
                      </p>
                    </div>
                    {card.isDefault ? (
                      <span style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', borderRadius: 20, padding: '2px 9px', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>Үндсэн</span>
                    ) : (
                      <button onClick={() => setDefault(card.id)} style={{ background: 'transparent', border: '1px solid var(--c-border-strong)', borderRadius: 8, padding: '3px 9px', cursor: 'pointer', fontSize: 11, color: 'var(--c-text-2)', fontWeight: 600, flexShrink: 0 }}>
                        Үндсэн болгох
                      </button>
                    )}
                    <button onClick={() => removeCard(card.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#f87171', fontSize: 18, lineHeight: 1, flexShrink: 0, padding: '0 2px' }}>×</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Billing history */}
        <div style={{ background: 'var(--c-card)', borderRadius: 20, padding: 20, border: '1px solid var(--c-border)', display: 'flex', flexDirection: 'column' }}>
          <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 14, margin: '0 0 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 4, height: 16, borderRadius: 2, background: 'linear-gradient(180deg,#10B981,#059669)', display: 'inline-block' }} />
            Төлбөрийн түүх
          </p>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[1, 2, 3].map(i => (
                <div key={i} style={{ height: 60, borderRadius: 12, background: 'var(--c-subtle)', border: '1px solid var(--c-divider)' }} />
              ))}
            </div>
          ) : billingHistory.length === 0 ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 0', color: 'var(--c-text-dim)' }}>
              <p style={{ fontSize: 32, margin: '0 0 10px' }}>🧾</p>
              <p style={{ fontSize: 14, margin: 0, fontWeight: 600 }}>Төлбөрийн түүх байхгүй</p>
              <p style={{ fontSize: 12, margin: '4px 0 0' }}>Захиалга хийхэд энд харагдана</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
              {billingHistory.map((row, i) => (
                <div key={row.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 0', borderTop: i > 0 ? '1px solid var(--c-divider)' : 'none' }}>
                  <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--c-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>
                    🧾
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 13, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{row.description}</p>
                    <p style={{ color: 'var(--c-text-dim)', fontSize: 11, margin: '2px 0 0' }}>{row.date} · {row.month}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <p style={{ fontWeight: 800, color: 'var(--c-text)', fontSize: 14, margin: '0 0 3px' }}>{row.amount}</p>
                    <span style={{ background: 'rgba(52,211,153,0.12)', color: '#34d399', borderRadius: 20, padding: '2px 8px', fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: '#10B981' }} />
                      Амжилттай
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Security note */}
          <div style={{ marginTop: 'auto', paddingTop: 16, borderTop: '1px solid var(--c-divider)' }}>
            <div style={{ background: 'var(--c-subtle)', borderRadius: 12, padding: '12px 14px', display: 'flex', alignItems: 'flex-start', gap: 10, border: '1px solid var(--c-divider)' }}>
              <span style={{ fontSize: 15, flexShrink: 0, marginTop: 1 }}>🔒</span>
              <p style={{ color: 'var(--c-text-muted)', fontSize: 12, margin: 0, lineHeight: 1.5 }}>
                Таны картын мэдээлэл шифрлэгдэн хадгалагдана. Төлбөр сар бүрийн 1-нд автоматаар хийгдэнэ.
              </p>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        input::placeholder { color: var(--c-placeholder) !important; }
        select option { background: var(--c-card); color: var(--c-text); }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: var(--c-scrollbar); border-radius: 3px; }
      `}</style>
    </div>
  );
}
