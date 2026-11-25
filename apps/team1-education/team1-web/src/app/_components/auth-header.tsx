'use client'

import { UserButton, useAuth } from '@clerk/nextjs'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { AuthModal } from './auth-modal'

export function AuthHeader() {
  const { isSignedIn } = useAuth()
  const pathname = usePathname()
  const [activeModal, setActiveModal] = useState<'sign-in' | 'sign-up' | null>(null)

  if (pathname === '/' || pathname.startsWith('/dashboard')) {
    return null
  }

  return (
    <>
      <header
        style={{
          display: 'flex',
          height: '64px',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: '16px',
          padding: '16px',
        }}
      >
        {isSignedIn ? (
          <UserButton />
        ) : (
          <>
            <button
              type="button"
              onClick={() => setActiveModal('sign-in')}
              style={{
                borderRadius: '999px',
                border: '1px solid #d4d4d8',
                padding: '8px 16px',
                fontSize: '14px',
                fontWeight: 500,
                color: '#18181b',
                background: 'transparent',
                cursor: 'pointer',
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setActiveModal('sign-up')}
              style={{
                cursor: 'pointer',
                borderRadius: '999px',
                border: 'none',
                background: '#6c47ff',
                padding: '8px 16px',
                fontSize: '14px',
                fontWeight: 500,
                color: '#ffffff',
              }}
            >
              Sign Up
            </button>
          </>
        )}
      </header>
      {activeModal ? (
        <AuthModal
          mode={activeModal}
          onClose={() => setActiveModal(null)}
          onSwitch={(mode) => setActiveModal(mode)}
        />
      ) : null}
    </>
  )
}
