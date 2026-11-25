import type { InputHTMLAttributes } from 'react'
import { GoogleIcon } from './auth-modal-icons'

type AuthInputProps = InputHTMLAttributes<HTMLInputElement>

type GoogleAuthButtonProps = {
  disabled: boolean
  onClick: () => void | Promise<void>
}

type ModeSwitchFooterProps = {
  label: string
  actionLabel: string
  onAction: () => void | Promise<void>
}

export function AuthInput(props: AuthInputProps) {
  return (
    <input
      {...props}
      style={{
        boxSizing: 'border-box',
        width: '100%',
        borderRadius: '10px',
        border: '1px solid var(--auth-border)',
        background: 'var(--auth-input-bg)',
        padding: '12px 14px',
        fontSize: '14px',
        color: 'var(--auth-text)',
        outline: 'none',
      }}
    />
  )
}

export function AuthErrorMessage({ message }: { message: string }) {
  return (
    <p
      aria-live="polite"
      style={{
        borderRadius: '10px',
        background: 'var(--auth-error-bg)',
        padding: '8px 12px',
        textAlign: 'left',
        fontSize: '13px',
        color: 'var(--auth-error-text)',
        margin: 0,
      }}
    >
      {message}
    </p>
  )
}

export function AuthPrimaryButton({
  label,
  disabled,
}: {
  label: string
  disabled: boolean
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      style={{
        marginTop: '4px',
        width: '100%',
        borderRadius: '12px',
        border: 'none',
        background: 'var(--auth-primary-bg)',
        padding: '14px',
        fontSize: '15px',
        color: 'var(--auth-primary-text)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.7 : 1,
      }}
    >
      {label}
    </button>
  )
}

export function AuthDivider() {
  return (
    <div
      style={{
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
      }}
    >
      <div style={{ height: '1px', flex: 1, background: 'var(--auth-border)' }} />
      <span style={{ fontSize: '12px', color: 'var(--auth-muted)' }}>or</span>
      <div style={{ height: '1px', flex: 1, background: 'var(--auth-border)' }} />
    </div>
  )
}

export function GoogleAuthButton({ disabled, onClick }: GoogleAuthButtonProps) {
  return (
    <button
      type="button"
      onClick={() => {
        void onClick()
      }}
      disabled={disabled}
      style={{
        marginBottom: '20px',
        display: 'flex',
        width: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        borderRadius: '12px',
        border: '1px solid var(--auth-border)',
        background: 'transparent',
        padding: '13px',
        fontSize: '15px',
        color: 'var(--auth-text)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.7 : 1,
      }}
    >
      <GoogleIcon />
      Continue with Google
    </button>
  )
}

export function ModeSwitchFooter({ label, actionLabel, onAction }: ModeSwitchFooterProps) {
  return (
    <p style={{ margin: 0, textAlign: 'center', fontSize: '13px', color: 'var(--auth-muted)' }}>
      {label}{' '}
      <button
        type="button"
        onClick={() => {
          void onAction()
        }}
        style={{
          border: 'none',
          background: 'transparent',
          color: 'var(--auth-accent)',
          textDecoration: 'underline',
          textUnderlineOffset: '2px',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        {actionLabel}
      </button>
    </p>
  )
}
