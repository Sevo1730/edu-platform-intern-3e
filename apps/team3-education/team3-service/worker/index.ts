import handler from 'vinext/server/app-router-entry';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

const worker = {
  async fetch(request: Request): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    const response = await handler.fetch(request);
    const newResponse = new Response(response.body, response);
    Object.entries(corsHeaders).forEach(([k, v]) =>
      newResponse.headers.set(k, v),
    );

    return newResponse;
  },
};

export default worker;
