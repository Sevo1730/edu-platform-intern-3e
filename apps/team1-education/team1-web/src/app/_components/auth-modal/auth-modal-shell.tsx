import type { ReactNode } from 'react'
import type { AuthMode } from './auth-modal-types'
import { SeedlingIcon } from './auth-modal-icons'

type AuthModalShellProps = {
  mode: AuthMode
  title: string
  titleAccent: string
  subtitle: string
  children: ReactNode
  onClose: () => void | Promise<void>
}

export function AuthModalShell({
  mode,
  title,
  titleAccent,
  subtitle,
  children,
  onClose,
}: AuthModalShellProps) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.35)',
        padding: '16px',
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          void onClose()
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'sign-in' ? 'Sign in modal' : 'Sign up modal'}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '340px',
          borderRadius: '20px',
          background: 'var(--auth-modal-bg)',
          padding: '40px 32px 32px',
          textAlign: 'center',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.18)',
          border: '1px solid var(--auth-border)',
        }}
      >
        <button
          type="button"
          aria-label="Close auth modal"
          onClick={() => {
            void onClose()
          }}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            width: '36px',
            height: '36px',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '8px',
            border: 'none',
            background: 'transparent',
            color: 'var(--auth-muted)',
            fontSize: '20px',
            lineHeight: 1,
            cursor: 'pointer',
          }}
        >
          ×
        </button>

        <div
          style={{
            marginBottom: '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            textAlign: 'center',
          }}
        >
          <SeedlingIcon />
          <h2
            style={{
              margin: '8px 0 0',
              fontSize: '22px',
              fontWeight: 400,
              color: 'var(--auth-text)',
              fontFamily: 'Georgia, serif',
            }}
          >
            {title} <em style={{ color: 'var(--auth-accent)' }}>{titleAccent}</em>
          </h2>
          <p style={{ margin: 0, fontSize: '14px', color: 'var(--auth-muted)' }}>{subtitle}</p>
        </div>

        {children}
      </section>
    </div>
  )
}
