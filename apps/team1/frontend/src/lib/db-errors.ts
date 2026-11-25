type ErrorWithCode = {
  code?: string;
  meta?: {
    modelName?: string;
    table?: string;
    cause?: string;
  };
  cause?: unknown;
  message?: string;
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === 'object' && error !== null && 'message' in error) {
    const maybeMessage = (error as { message?: unknown }).message;
    if (typeof maybeMessage === 'string') {
      return maybeMessage;
    }
  }

  return '';
}

export function isMissingMessageReadTableError(error: unknown): boolean {
  const candidate = error as ErrorWithCode | undefined;
  const message = getErrorMessage(error);
  const causeMessage =
    candidate?.cause instanceof Error ? candidate.cause.message : '';

  const combinedMessage = `${message} ${causeMessage}`;

  return (
    candidate?.code === '42P01' ||
    candidate?.code === 'P2021' ||
    candidate?.meta?.table === 'MessageRead' ||
    candidate?.meta?.modelName === 'MessageRead' ||
    combinedMessage.includes('relation "MessageRead" does not exist') ||
    combinedMessage.includes('table "public.MessageRead" does not exist')
  );
}
