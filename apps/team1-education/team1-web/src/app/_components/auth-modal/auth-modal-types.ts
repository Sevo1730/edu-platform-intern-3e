export type AuthMode = 'sign-in' | 'sign-up'

export type ClerkLikeError = {
  longMessage?: string
  message?: string
  errors?: Array<{
    longMessage?: string
    message?: string
  }>
}
