import type { FormEvent } from 'react'
import { AuthErrorMessage, AuthInput, AuthPrimaryButton } from './auth-modal-ui'

const visuallyHiddenStyle = {
  position: 'absolute' as const,
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap' as const,
  border: 0,
}

const formStyle = {
  marginBottom: '16px',
  display: 'flex',
  flexDirection: 'column' as const,
  gap: '10px',
}

type FormHandler = (event: FormEvent<HTMLFormElement>) => void | Promise<void>

type SharedFormProps = {
  error: string
  isBusy: boolean
  onSubmit: FormHandler
}

type SignInFormProps = SharedFormProps & {
  email: string
  password: string
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
}

type SignUpFormProps = SharedFormProps & {
  username: string
  email: string
  password: string
  onUsernameChange: (value: string) => void
  onEmailChange: (value: string) => void
  onPasswordChange: (value: string) => void
}

type VerifyEmailFormProps = SharedFormProps & {
  verificationCode: string
  onCodeChange: (value: string) => void
  onResend: () => void | Promise<void>
}

export function SignInForm({
  email,
  password,
  error,
  isBusy,
  onSubmit,
  onEmailChange,
  onPasswordChange,
}: SignInFormProps) {
  return (
    <form onSubmit={onSubmit} style={formStyle}>
      <label style={visuallyHiddenStyle} htmlFor="sign-in-email">
        Email
      </label>
      <AuthInput
        id="sign-in-email"
        type="email"
        autoComplete="email"
        placeholder="email"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        required
      />
      <label style={visuallyHiddenStyle} htmlFor="sign-in-password">
        Password
      </label>
      <AuthInput
        id="sign-in-password"
        type="password"
        autoComplete="current-password"
        placeholder="password"
        value={password}
        onChange={(event) => onPasswordChange(event.target.value)}
        required
      />
      {error ? <AuthErrorMessage message={error} /> : null}
      <AuthPrimaryButton label={isBusy ? 'Signing in...' : 'Continue'} disabled={isBusy} />
    </form>
  )
}

export function SignUpForm({
  username,
  email,
  password,
  error,
  isBusy,
  onSubmit,
  onUsernameChange,
  onEmailChange,
  onPasswordChange,
}: SignUpFormProps) {
  return (
    <form onSubmit={onSubmit} style={formStyle}>
      <label style={visuallyHiddenStyle} htmlFor="sign-up-username">
        Username
      </label>
      <AuthInput
        id="sign-up-username"
        type="text"
        autoComplete="username"
        placeholder="username"
        value={username}
        onChange={(event) => onUsernameChange(event.target.value)}
        required
      />
      <label style={visuallyHiddenStyle} htmlFor="sign-up-email">
        Email
      </label>
      <AuthInput
        id="sign-up-email"
        type="email"
        autoComplete="email"
        placeholder="email"
        value={email}
        onChange={(event) => onEmailChange(event.target.value)}
        required
      />
      <label style={visuallyHiddenStyle} htmlFor="sign-up-password">
        Password
      </label>
      <AuthInput
        id="sign-up-password"
        type="password"
        autoComplete="new-password"
        placeholder="password"
        value={password}
        onChange={(event) => onPasswordChange(event.target.value)}
        required
      />
      {error ? <AuthErrorMessage message={error} /> : null}
      <AuthPrimaryButton label={isBusy ? 'Creating...' : 'Continue'} disabled={isBusy} />
    </form>
  )
}

export function VerifyEmailForm({
  verificationCode,
  error,
  isBusy,
  onSubmit,
  onCodeChange,
  onResend,
}: VerifyEmailFormProps) {
  return (
    <form onSubmit={onSubmit} style={formStyle}>
      <label style={visuallyHiddenStyle} htmlFor="sign-up-code">
        Email verification code
      </label>
      <AuthInput
        id="sign-up-code"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="email code"
        value={verificationCode}
        onChange={(event) => onCodeChange(event.target.value)}
        required
      />
      {error ? <AuthErrorMessage message={error} /> : null}
      <AuthPrimaryButton label={isBusy ? 'Verifying...' : 'Verify email'} disabled={isBusy} />
      <button
        type="button"
        onClick={() => {
          void onResend()
        }}
        disabled={isBusy}
        style={{
          border: 'none',
          background: 'transparent',
          padding: 0,
          fontSize: '13px',
          color: 'var(--auth-accent)',
          textDecoration: 'underline',
          textUnderlineOffset: '4px',
          cursor: isBusy ? 'not-allowed' : 'pointer',
          opacity: isBusy ? 0.6 : 1,
        }}
      >
        Resend code
      </button>
    </form>
  )
}
