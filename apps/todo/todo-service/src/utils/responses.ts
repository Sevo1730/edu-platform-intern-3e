export const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const errorResponse = (status: number, message: string) =>
  jsonResponse({ errors: [{ message }] }, status);
