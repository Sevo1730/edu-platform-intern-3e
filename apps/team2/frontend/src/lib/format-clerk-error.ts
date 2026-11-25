export function formatClerkError(error: unknown, fallback: string) {
  if (
    typeof error === 'object' &&
    error !== null &&
    'errors' in error &&
    Array.isArray((error as { errors?: Array<{ longMessage?: string; message?: string }> }).errors)
  ) {
    const firstError = (error as { errors: Array<{ longMessage?: string; message?: string }> }).errors[0];

    if (firstError?.longMessage) return firstError.longMessage;
    if (firstError?.message) return firstError.message;
  }

  if (error instanceof Error && error.message) return error.message;

  return fallback;
}
