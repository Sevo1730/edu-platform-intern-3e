const endpoint =
  process.env.TEAM1_SERVICE_GRAPHQL_URL ||
  process.env.NEXT_PUBLIC_TEAM1_SERVICE_GRAPHQL_URL ||
  'http://127.0.0.1:3010/api/graphql';

export async function POST(request: Request) {
  try {
    const body = await request.text();

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body,
    });

    const responseText = await response.text();
    const contentType = response.headers.get('Content-Type') || '';

    if (!contentType.includes('json')) {
      const preview = responseText.replace(/\s+/g, ' ').slice(0, 120);

      return Response.json(
        {
          errors: [
            {
              message: `team1-service at ${endpoint} did not return JSON. Make sure team1-education-service is running on port 3010 and that no other app is already using that port. Response preview: ${preview}`,
            },
          ],
        },
        { status: 502 },
      );
    }

    return new Response(responseText, {
      status: response.status,
      headers: {
        'Content-Type': contentType || 'application/json',
      },
    });
  } catch {
    return Response.json(
      {
        errors: [
          {
            message:
              'Could not reach team1 education service. Make sure it is running on port 3010.',
          },
        ],
      },
      { status: 502 },
    );
  }
}
