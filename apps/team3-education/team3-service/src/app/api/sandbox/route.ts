import { NextRequest } from 'next/server';

export const GET = async (req: NextRequest) => {
  const endpoint = `${req.nextUrl.protocol}//${req.nextUrl.host}/api/graphql`;
  return new Response(
    `<!DOCTYPE html>
<html>
<head><title>GraphQL Sandbox</title></head>
<body style="margin:0">
<div style="width:100%;height:100vh" id="sandbox"></div>
<script src="https://embeddable-sandbox.cdn.apollographql.com/_latest/embeddable-sandbox.umd.production.min.js"></script>
<script>
  new window.EmbeddedSandbox({
    target: '#sandbox',
    initialEndpoint: '${endpoint}',
  });
</script>
</body>
</html>`,
    { headers: { 'Content-Type': 'text/html' } },
  );
};
