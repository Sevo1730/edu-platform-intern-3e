import type { ClerkLikeError } from './auth-modal-types'

export function formatClerkError(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const clerkError = error as ClerkLikeError

    if (Array.isArray(clerkError.errors) && clerkError.errors[0]) {
      return clerkError.errors[0].longMessage || clerkError.errors[0].message || fallback
    }

    if (clerkError.longMessage || clerkError.message) {
      return clerkError.longMessage || clerkError.message || fallback
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
