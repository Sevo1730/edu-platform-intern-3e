import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

const isPublicRoute = createRouteMatcher(['/', '/login(.*)', '/signup(.*)', '/landing(.*)', '/api/uploadthing(.*)', '/api/ut-cb(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ['/((?!_next|favicon.ico|.*\\..*).*)'],
};
