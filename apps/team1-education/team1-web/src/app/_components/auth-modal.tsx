'use client'

import { useSignIn, useSignUp } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect, useEffectEvent, useState, type FormEvent } from 'react'
import { SignInForm, SignUpForm, VerifyEmailForm } from './auth-modal/auth-modal-forms'
import { AuthModalShell } from './auth-modal/auth-modal-shell'
import type { AuthMode } from './auth-modal/auth-modal-types'
import { formatClerkError } from './auth-modal/auth-modal-utils'
import { AuthDivider, GoogleAuthButton, ModeSwitchFooter } from './auth-modal/auth-modal-ui'

type AuthModalProps = {
  mode: AuthMode
  onClose: () => void
  onSwitch: (mode: AuthMode) => void
}

export function AuthModal({ mode, onClose, onSwitch }: AuthModalProps) {
  const router = useRouter()
  const { signIn, fetchStatus: signInFetchStatus } = useSignIn()
  const { signUp, fetchStatus: signUpFetchStatus } = useSignUp()
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [verificationCode, setVerificationCode] = useState('')
  const [error, setError] = useState('')
  const [isVerificationStep, setIsVerificationStep] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  const isSignIn = mode === 'sign-in'
  const isBusy = isSubmitting || signInFetchStatus === 'fetching' || signUpFetchStatus === 'fetching'
  const redirectUrl = '/'

  const resetLocalState = () => {
    setUsername('')
    setEmail('')
    setPassword('')
    setVerificationCode('')
    setError('')
    setIsSubmitting(false)
    setIsVerificationStep(false)
  }

  const resetClerkFlows = async () => {
    await Promise.allSettled([signIn.reset(), signUp.reset()])
  }

  const navigateToApp = ({ decorateUrl }: { decorateUrl: (url: string) => string }) => {
    const nextUrl = decorateUrl(redirectUrl)
    onClose()

    if (nextUrl.startsWith('http')) {
      window.location.href = nextUrl
      return
    }

    router.replace(nextUrl)
    router.refresh()
  }

  const finalizeSignIn = async () => {
    const { error: finalizeError } = await signIn.finalize({
      navigate: navigateToApp,
    })

    if (finalizeError) {
      setError(formatClerkError(finalizeError, 'Could not finish signing in.'))
      setIsSubmitting(false)
    }
  }

  const finalizeSignUp = async () => {
    const { error: finalizeError } = await signUp.finalize({
      navigate: navigateToApp,
    })

    if (finalizeError) {
      setError(formatClerkError(finalizeError, 'Could not finish sign up.'))
      setIsSubmitting(false)
    }
  }

  async function closeModal() {
    resetLocalState()
    await resetClerkFlows()
    onClose()
  }

  async function switchMode(nextMode: AuthMode) {
    resetLocalState()
    await resetClerkFlows()
    onSwitch(nextMode)
  }

  const handleEscapeClose = useEffectEvent(() => {
    void closeModal()
  })

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleEscapeClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) {
      setError('Please enter your email.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    setIsSubmitting(true)
    setError('')

    const { error: signInError } = await signIn.password({
      identifier: email.trim(),
      password,
    })

    if (signInError) {
      setError(formatClerkError(signInError, 'Sign in failed.'))
      setIsSubmitting(false)
      return
    }

    if (signIn.status !== 'complete') {
      setError('This account needs an extra verification step that is not set up in this modal yet.')
      setIsSubmitting(false)
      return
    }

    await finalizeSignIn()
  }

  const handleSignUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!email.trim()) {
      setError('Please enter your email.')
      return
    }

    if (!username.trim()) {
      setError('Please choose a username.')
      return
    }

    if (!password) {
      setError('Please enter your password.')
      return
    }

    setIsSubmitting(true)
    setError('')

    const { error: signUpError } = await signUp.password({
      username: username.trim(),
      emailAddress: email.trim(),
      password,
      unsafeMetadata: {
        username: username.trim(),
      },
    })

    if (signUpError) {
      setError(formatClerkError(signUpError, 'Sign up failed.'))
      setIsSubmitting(false)
      return
    }

    if (signUp.status === 'complete') {
      await finalizeSignUp()
      return
    }

    const { error: sendCodeError } = await signUp.verifications.sendEmailCode()

    if (sendCodeError) {
      setError(formatClerkError(sendCodeError, 'Could not send your verification code.'))
      setIsSubmitting(false)
      return
    }

    setVerificationCode('')
    setIsVerificationStep(true)
    setIsSubmitting(false)
  }

  const handleVerifyEmail = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!verificationCode.trim()) {
      setError('Please enter the code from your email.')
      return
    }

    setIsSubmitting(true)
    setError('')

    const { error: verificationError } = await signUp.verifications.verifyEmailCode({
      code: verificationCode.trim(),
    })

    if (verificationError) {
      setError(formatClerkError(verificationError, 'That code is invalid or expired.'))
      setIsSubmitting(false)
      return
    }

    if (signUp.status !== 'complete') {
      setError('Your sign up is not complete yet.')
      setIsSubmitting(false)
      return
    }

    await finalizeSignUp()
  }

  const handleGoogleAuth = async () => {
    setIsSubmitting(true)
    setError('')

    const params = {
      strategy: 'oauth_google' as const,
      redirectUrl,
      redirectCallbackUrl: '/sso-callback',
    }

    const { error: oauthError } = isSignIn ? await signIn.sso(params) : await signUp.sso(params)

    if (oauthError) {
      setError(formatClerkError(oauthError, 'Google sign in failed.'))
      setIsSubmitting(false)
    }
  }

  const handleResendCode = async () => {
    setIsSubmitting(true)
    setError('')

    const { error: resendError } = await signUp.verifications.sendEmailCode()

    if (resendError) {
      setError(formatClerkError(resendError, 'Could not resend the code.'))
      setIsSubmitting(false)
      return
    }

    setIsSubmitting(false)
  }

  const title = isSignIn ? 'Welcome' : isVerificationStep ? 'Check your' : 'Plant your'
  const titleAccent = isSignIn ? 'back' : isVerificationStep ? 'email' : 'seed'
  const subtitle = isSignIn
    ? 'Your garden is waiting.'
    : isVerificationStep
      ? `We sent a code to ${email || 'your email'}.`
      : 'Start growing your learning garden.'

  return (
    <AuthModalShell
      mode={mode}
      title={title}
      titleAccent={titleAccent}
      subtitle={subtitle}
      onClose={closeModal}
    >
      {isSignIn ? (
        <SignInForm
          email={email}
          password={password}
          error={error}
          isBusy={isBusy}
          onSubmit={handleSignIn}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
        />
      ) : isVerificationStep ? (
        <VerifyEmailForm
          verificationCode={verificationCode}
          error={error}
          isBusy={isBusy}
          onSubmit={handleVerifyEmail}
          onCodeChange={setVerificationCode}
          onResend={handleResendCode}
        />
      ) : (
        <SignUpForm
          username={username}
          email={email}
          password={password}
          error={error}
          isBusy={isBusy}
          onSubmit={handleSignUp}
          onUsernameChange={setUsername}
          onEmailChange={setEmail}
          onPasswordChange={setPassword}
        />
      )}

      {!isVerificationStep ? (
        <>
          <div id="clerk-captcha" />
          <AuthDivider />
          <GoogleAuthButton disabled={isBusy} onClick={handleGoogleAuth} />
        </>
      ) : null}

      <ModeSwitchFooter
        label={isSignIn ? 'New here?' : 'Already planted?'}
        actionLabel={isSignIn ? 'Plant your seed' : 'Welcome back'}
        onAction={() => switchMode(isSignIn ? 'sign-up' : 'sign-in')}
      />
    </AuthModalShell>
  )
}
