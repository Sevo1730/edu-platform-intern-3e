/* eslint-disable @typescript-eslint/ban-ts-comment, @typescript-eslint/no-explicit-any */
// @ts-nocheck

export function Hero({ onAskAgent, onMBTI, agentName, isSignedIn }: any) {
  const ctaLocked = !isSignedIn;

  const getCardProps = (enabledStyles: any) => ({
    textAlign: 'left',
    padding: '24px 22px',
    fontFamily: 'inherit',
    transition: 'transform .3s, box-shadow .3s, border-color .3s, opacity .2s',
    position: 'relative',
    overflow: 'hidden',
    cursor: ctaLocked ? 'not-allowed' : 'pointer',
    opacity: ctaLocked ? 0.78 : 1,
    ...enabledStyles,
  });

  return (
    <main
      style={{
        maxWidth: 720,
        margin: '0 auto',
        padding: '120px 40px 80px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 5,
      }}
    >
      <div
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          marginBottom: 28,
        }}
      >
        <span style={{ width: 30, height: 1, background: 'var(--line)' }} />
        <span className="eyebrow">Personalized math, by personality</span>
        <span style={{ width: 30, height: 1, background: 'var(--line)' }} />
      </div>

      <h1
        className="display"
        style={{
          fontSize: 'clamp(48px, 6vw, 76px)',
          lineHeight: 1.02,
          margin: '0 0 8px',
          fontWeight: 400,
        }}
      >
        Grow the way
        <br />
        <em className="display-italic" style={{ fontWeight: 400 }}>
          you learn.
        </em>
      </h1>

      <p
        style={{
          fontSize: 17,
          lineHeight: 1.55,
          color: 'var(--ink-soft)',
          maxWidth: 480,
          margin: '24px auto 44px',
        }}
      >
        Nurtura pairs your MBTI with a tutor who teaches math the way your mind
        already moves. Each problem you solve grows your tree. Each tree tells
        the story of how you learn.
      </p>

      {isSignedIn ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            margin: '0 0 28px',
          }}
        >
          {/* <Link
            href="/dashboard"
            className="btn-leaf"
            style={{
              minWidth: 220,
              textDecoration: 'none',
              textAlign: 'center',
            }}
          >
            Continue to dashboard →
          </Link> */}
        </div>
      ) : null}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 16,
          maxWidth: 580,
          margin: '0 auto',
        }}
      >
        <button
          aria-disabled={ctaLocked}
          onClick={onMBTI}
          style={getCardProps({
            background: 'var(--cream)',
            border: '1px solid var(--line)',
            borderRadius: '16px 36px 16px 36px',
            color: 'var(--ink)',
          })}
          onMouseEnter={(event) => {
            if (ctaLocked) return;
            event.currentTarget.style.transform =
              'translateY(-3px) rotate(-.4deg)';
            event.currentTarget.style.boxShadow = 'var(--shadow-leaf)';
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.transform = '';
            event.currentTarget.style.boxShadow = '';
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -10,
              right: -10,
              width: 60,
              height: 60,
              opacity: 0.2,
              background:
                'radial-gradient(circle, var(--sky-deep), transparent 70%)',
              borderRadius: '50%',
            }}
          />
          <div className="eyebrow" style={{ marginBottom: 12 }}>
            step 01
          </div>
          <div
            className="display"
            style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}
          >
            Discover your <em className="display-italic">MBTI</em>
          </div>
          <div
            style={{ fontSize: 13, color: 'var(--ink-soft)', lineHeight: 1.45 }}
          >
            We&apos;ll show you how each of the 16 types learns — and which
            tutor matches you.
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: 12,
              color: ctaLocked ? 'var(--ink-faint)' : 'var(--sage-deep)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {ctaLocked ? 'Log in to unlock' : 'Open profile'}{' '}
            <span style={{ fontSize: 14 }}>→</span>
          </div>
        </button>

        <button
          onClick={onAskAgent}
          aria-disabled={ctaLocked}
          style={getCardProps({
            background: 'var(--bark)',
            color: 'var(--cream)',
            border: 'none',
            borderRadius: '36px 16px 36px 16px',
          })}
          onMouseEnter={(event) => {
            if (ctaLocked) return;
            event.currentTarget.style.transform =
              'translateY(-3px) rotate(.4deg)';
            event.currentTarget.style.boxShadow = 'var(--shadow-leaf)';
          }}
          onMouseLeave={(event) => {
            event.currentTarget.style.transform = '';
            event.currentTarget.style.boxShadow = '';
          }}
        >
          <div
            style={{
              position: 'absolute',
              bottom: -20,
              right: -20,
              width: 80,
              height: 80,
              opacity: 0.25,
              background:
                'radial-gradient(circle, var(--sage-leaf), transparent 70%)',
              borderRadius: '50%',
            }}
          />
          <div
            className="eyebrow"
            style={{ marginBottom: 12, color: 'var(--on-bark-faint)' }}
          >
            step 02
          </div>
          <div
            className="display"
            style={{ fontSize: 22, fontWeight: 500, marginBottom: 6 }}
          >
            Ask <em className="display-italic">{agentName || 'your agent'}</em>
          </div>
          <div
            style={{
              fontSize: 13,
              color: 'var(--on-bark-soft)',
              lineHeight: 1.45,
            }}
          >
            Paste a problem. Watch it solved as a thinking map, branch by
            branch.
          </div>
          <div
            style={{
              marginTop: 16,
              fontSize: 12,
              color: ctaLocked ? 'var(--on-bark-faint)' : 'var(--sage-leaf)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {ctaLocked ? 'Log in to unlock' : 'Open workspace'}{' '}
            <span style={{ fontSize: 14 }}>→</span>
          </div>
        </button>
      </div>

      <div
        style={{
          marginTop: 60,
          display: 'flex',
          justifyContent: 'center',
          gap: 28,
          fontSize: 12,
          color: 'var(--ink-faint)',
        }}
      >
        <span>
          <span className="mono" style={{ color: 'var(--sage-deep)' }}>
            247
          </span>{' '}
          problems nurtured today
        </span>
        <span style={{ width: 1, background: 'var(--line)' }} />
        <span>
          <span className="mono" style={{ color: 'var(--sage-deep)' }}>
            16
          </span>{' '}
          tutor personalities
        </span>
        <span style={{ width: 1, background: 'var(--line)' }} />
        <span>
          <span className="mono" style={{ color: 'var(--sage-deep)' }}>
            4
          </span>{' '}
          seasons of growth
        </span>
      </div>
    </main>
  );
}
