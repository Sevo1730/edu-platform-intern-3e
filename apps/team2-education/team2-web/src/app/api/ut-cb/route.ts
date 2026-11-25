import { createRouteHandler } from 'uploadthing/next';
import { ourFileRouter } from '../uploadthing/core';

export const runtime = 'nodejs';

export const { POST } = createRouteHandler({ router: ourFileRouter });
