'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useMutation } from '@apollo/client';
import { getStoredUser } from '@/lib/auth';
import { TEACHER_QUERY, ENROLL_MUTATION } from '@/lib/graphql/operations';

type Step = 'form' | 'processing' | 'done';

interface SavedCard {
  id: string;
  type: 'international' | 'mongolian';
  brand: string;
  last4: string;
  expiry: string;
  isDefault: boolean;
  bankColor?: string;
}

function CardChip({ card }: { card: SavedCard }) {
  if (card.type === 'mongolian') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: 44, height: 28, borderRadius: 6, background: card.bankColor ?? '#9AAAC5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <span style={{ color: 'white', fontWeight: 800, fontSize: 9 }}>{card.brand.slice(0, 2)}</span>
        </div>
        <div>
          <p style={{ fontWeight: 600, color: 'var(--c-text)', fontSize: 14, margin: 0 }}>{card.brand}</p>
          <p style={{ color: 'var(--c-text-dim)', fontSize: 12, margin: '2px 0 0' }}>•••• {card.last4} · Дуусах: {card.expiry}</p>
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <div style={{ width: 44, height: 28, borderRadius: 6, background: card.brand === 'visa' ? 'rgba(99,102,241,0.2)' : 'rgba(251,191,36,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        {card.brand === 'visa' ? (
          <span style={{ fontWeight: 900, fontSize: 13, color: '#818cf8', letterSpacing: '-0.5px', fontStyle: 'italic' }}>VISA</span>
        ) : (
          <span style={{ display: 'flex' }}>
            <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#EB001B', display: 'inline-block' }} />
            <span style={{ width: 14, height: 14, borderRadius: '50%', background: '#F79E1B', display: 'inline-block', marginLeft: -7 }} />
          </span>
        )}
      </div>
      <div>
        <p style={{ fontWeight: 600, color: 'var(--c-text)', fontSize: 14, margin: 0 }}>•••• •••• •••• {card.last4}</p>
        <p style={{ color: 'var(--c-text-dim)', fontSize: 12, margin: '2px 0 0' }}>Дуусах: {card.expiry}</p>
      </div>
    </div>
  );
}

function PaymentContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const teacherId    = searchParams.get('teacherId') ?? '';
  const user         = getStoredUser();
  const studentId    = user?.id ?? '';

  const [step, setStep]               = useState<Step>('form');
  const [showConfirm, setShowConfirm] = useState(false);
  const [defaultCard, setDefaultCard] = useState<SavedCard | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const stored = localStorage.getItem('default_card');
    if (stored) {
      try { setDefaultCard(JSON.parse(stored)); } catch {}
    }
  }, []);

  const { data, loading } = useQuery(TEACHER_QUERY, {
    variables: { id: teacherId },
    skip: !teacherId,
  });
  const teacher = data?.teacher;

  const [enroll] = useMutation(ENROLL_MUTATION);

  async function confirmAndPay() {
    if (!studentId || !teacherId) return;
    setShowConfirm(false);
    setStep('processing');
    await new Promise(r => setTimeout(r, 1800));
    await enroll({ variables: { studentId, teacherId } });
    setStep('done');
    await new Promise(r => setTimeout(r, 1200));
    router.push('/home');
  }

  if (loading || !teacher) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--c-bg)' }}>
        <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid rgba(99,102,241,0.2)', borderTopColor: '#6366F1', animation: 'spin 0.8s linear infinite' }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  if (step === 'processing' || step === 'done') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--c-bg)' }}>
        <div style={{ background: 'var(--c-card)', borderRadius: 24, padding: 48, textAlign: 'center', boxShadow: '0 8px 40px rgba(0,0,0,0.4)', maxWidth: 360, width: '90%', border: '1px solid var(--c-border)' }}>
          {step === 'processing' ? (
            <>
              <div style={{ width: 60, height: 60, borderRadius: '50%', border: '4px solid rgba(99,102,241,0.2)', borderTopColor: '#6366F1', animation: 'spin 0.8s linear infinite', margin: '0 auto 20px' }} />
              <p style={{ fontWeight: 700, fontSize: 17, color: 'var(--c-text)', margin: '0 0 8px' }}>Төлбөр боловсруулж байна...</p>
              <p style={{ color: 'var(--c-text-dim)', fontSize: 14 }}>Түр хүлээнэ үү</p>
            </>
          ) : (
            <>
              <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(52,211,153,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px', fontSize: 28, color: '#34d399', border: '1px solid rgba(52,211,153,0.2)' }}>✓</div>
              <p style={{ fontWeight: 700, fontSize: 17, color: 'var(--c-text)', margin: '0 0 8px' }}>Төлбөр амжилттай!</p>
              <p style={{ color: 'var(--c-text-dim)', fontSize: 14 }}>Захиалга руу шилжүүлж байна...</p>
            </>
          )}
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const storedPrice = typeof window !== 'undefined' ? localStorage.getItem(`teacher_price_${teacherId}`) : null;
  const price = Number(storedPrice || 19900);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--c-bg)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px', fontFamily: "'Nunito Sans', system-ui, sans-serif" }}>

      {/* Confirm modal */}
      {showConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}>
          <div style={{ background: 'var(--c-surface)', borderRadius: 20, padding: 32, maxWidth: 380, width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.5)', border: '1px solid var(--c-border)' }}>
            <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 24 }}>⚠️</div>
            <p style={{ fontWeight: 800, fontSize: 17, color: 'var(--c-text)', textAlign: 'center', margin: '0 0 10px' }}>Төлбөр баталгаажуулах</p>
            <p style={{ fontSize: 14, color: 'var(--c-text-2)', textAlign: 'center', lineHeight: 1.6, margin: '0 0 4px' }}>
              Та <strong style={{ color: 'var(--c-text)' }}>{teacher.name}</strong> багшид
            </p>
            <p style={{ fontSize: 22, fontWeight: 900, color: '#818cf8', textAlign: 'center', margin: '0 0 14px' }}>
              {price.toLocaleString()}₮
            </p>
            {defaultCard && (
              <div style={{ padding: '12px 14px', borderRadius: 12, background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)', marginBottom: 14 }}>
                <CardChip card={defaultCard} />
              </div>
            )}
            <p style={{ fontSize: 13, color: 'var(--c-text-dim)', textAlign: 'center', margin: '0 0 24px' }}>
              картаар төлбөр хийх гэж байна. Баталгаажуулна уу.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setShowConfirm(false)} style={{ flex: 1, padding: 12, borderRadius: 12, border: '1px solid var(--c-border-strong)', background: 'transparent', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: 'var(--c-text-2)' }}>
                Буцах
              </button>
              <button onClick={confirmAndPay} style={{ flex: 1, padding: 12, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg,#6366F1,#2D8CFF)', cursor: 'pointer', fontWeight: 700, fontSize: 14, color: 'white' }}>
                Тийм, төлөх
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={{ width: '100%', maxWidth: 840, display: 'grid', gridTemplateColumns: '1fr 340px', gap: 24, alignItems: 'start' }}>

        {/* Left: Payment form */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <button onClick={() => router.back()} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--c-text-muted)', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, padding: 0, width: 'fit-content' }}>
            ← Буцах
          </button>

          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--c-text)', margin: '0 0 4px' }}>Захиалга баталгаажуулах</h1>
            <p style={{ color: 'var(--c-text-muted)', fontSize: 14, margin: 0 }}>{teacher.name} багшийн хичээлүүдэд нэвтрэх</p>
          </div>

          {/* Saved card */}
          <div style={{ background: 'var(--c-card)', borderRadius: 16, padding: 20, border: '1px solid var(--c-border)' }}>
            <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 15, marginBottom: 14 }}>Төлбөрийн карт</p>
            {defaultCard ? (
              <>
                <div style={{ padding: 14, borderRadius: 12, background: 'rgba(99,102,241,0.1)', border: '1.5px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <CardChip card={defaultCard} />
                  <span style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8', borderRadius: 20, padding: '2px 10px', fontSize: 11, fontWeight: 700, flexShrink: 0, marginLeft: 10 }}>Үндсэн</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--c-text-dim)', margin: '10px 0 0', textAlign: 'center' }}>
                  Картаа өөрчлөхийн тулд{' '}
                  <a href="/student/settings" style={{ color: '#818cf8', fontWeight: 600, textDecoration: 'none' }}>Төлбөрийн тохиргоо</a>
                  -нд орно уу
                </p>
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <p style={{ color: 'var(--c-text-dim)', fontSize: 14, margin: '0 0 14px' }}>Хадгалагдсан карт байхгүй байна</p>
                <button onClick={() => router.push('/student/settings')} style={{ padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', background: 'linear-gradient(135deg,#6366F1,#2D8CFF)', color: 'white', fontWeight: 700, fontSize: 14 }}>
                  + Карт нэмэх
                </button>
              </div>
            )}
          </div>

          {/* Warning banner */}
          <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 16, flexShrink: 0 }}>⚠️</span>
            <p style={{ fontSize: 13, color: 'var(--c-text-2)', margin: 0, lineHeight: 1.5 }}>
              Төлбөр хийгдсэний дараа буцаалт хийгдэхгүй. Баталгаажуулах үед дахин анхааруулга гарна.
            </p>
          </div>

          <button
            onClick={() => { if (defaultCard) setShowConfirm(true); }}
            disabled={!defaultCard}
            style={{
              width: '100%', padding: 14, borderRadius: 14, border: 'none',
              cursor: !defaultCard ? 'not-allowed' : 'pointer',
              background: !defaultCard ? 'var(--c-chip)' : 'linear-gradient(135deg,#6366F1,#2D8CFF)',
              color: !defaultCard ? 'var(--c-text-dim)' : 'white',
              fontWeight: 700, fontSize: 16,
              boxShadow: !defaultCard ? 'none' : '0 4px 16px rgba(99,102,241,0.35)',
            }}>
            {price.toLocaleString()}₮ төлж захиалах
          </button>

          <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--c-text-dim)', margin: 0 }}>
            🔒 Таны мэдээлэл аюулгүй шифрлэгдэн дамжигдана
          </p>
        </div>

        {/* Right: Order summary */}
        <div style={{ position: 'sticky', top: 24 }}>
          <div style={{ background: 'var(--c-card)', borderRadius: 20, padding: 24, border: '1px solid var(--c-border)' }}>
            <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 15, marginBottom: 16 }}>Захиалгын дэлгэрэнгүй</p>

            <div style={{ display: 'flex', gap: 12, marginBottom: 20, padding: 14, background: 'var(--c-subtle)', borderRadius: 14, border: '1px solid var(--c-divider)' }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: teacher.color ?? '#6366F1', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {teacher.profileImage ? (
                  <img src={teacher.profileImage} alt="" style={{ width: '100%', height: '100%', borderRadius: 12, objectFit: 'cover' }} />
                ) : (
                  <span style={{ color: 'white', fontWeight: 700, fontSize: 18 }}>{(teacher.name ?? 'Б')[0]}</span>
                )}
              </div>
              <div style={{ flex: 1, overflow: 'hidden' }}>
                <p style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 14, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{teacher.name}</p>
                <p style={{ color: 'var(--c-text-dim)', fontSize: 12, margin: '2px 0 0' }}>{teacher.subject}</p>
                <p style={{ color: '#F59E0B', fontSize: 12, margin: '4px 0 0', fontWeight: 600 }}>★ {teacher.avgRating?.toFixed(1) ?? '—'} · {teacher.subscriberCount ?? 0} дагагч</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 14, borderBottom: '1px solid var(--c-border)', marginBottom: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--c-text-2)', fontSize: 14 }}>Сарын захиалга</span>
                <span style={{ fontWeight: 600, color: 'var(--c-text)', fontSize: 14 }}>{price.toLocaleString()}₮</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--c-text-2)', fontSize: 14 }}>НӨАТ (0%)</span>
                <span style={{ fontWeight: 600, color: 'var(--c-text)', fontSize: 14 }}>0₮</span>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ fontWeight: 700, color: 'var(--c-text)', fontSize: 15 }}>Нийт дүн</span>
              <span style={{ fontWeight: 900, color: '#818cf8', fontSize: 18 }}>{price.toLocaleString()}₮</span>
            </div>

            <div style={{ padding: 12, background: 'rgba(52,211,153,0.08)', borderRadius: 10, border: '1px solid rgba(52,211,153,0.15)' }}>
              <p style={{ fontSize: 12, color: '#34d399', margin: 0, lineHeight: 1.6 }}>
                ✓ Бүх хичээлүүдэд нэвтрэх<br />
                ✓ AI чат ашиглах<br />
                ✓ Нийгэмлэгт оролцох<br />
                ✓ Хүссэн үедээ цуцлах боломжтой
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense>
      <PaymentContent />
    </Suspense>
  );
}
