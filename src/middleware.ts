import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  // console.log('🔍 Middleware called for:', request);
  const authToken = request.cookies.get('auth-tokens')?.value;
  const { pathname } = request.nextUrl;
  
  console.log('🛡️ Middleware:', { 
    path: pathname, 
    authenticated: !!authToken,
    timestamp: new Date().toISOString()
  });
  
  // Define route categories
  const isAuthPage =
    pathname.startsWith('/login') ||
    pathname.startsWith('/signup') ||
    pathname.startsWith('/confirm-signup');
  const isPublicRoute = isAuthPage;
  const isProtectedRoute = !isPublicRoute;
  
  // Authentication Flow Logic
  
  // Scenario 1: Authenticated user tries to access auth pages
  if (authToken && isAuthPage) {
    console.log('🔄 Authenticated user → redirect from auth page to dashboard');
    return NextResponse.redirect(new URL('/', request.url));
  }
  
  // Scenario 2: Unauthenticated user tries to access protected routes
  if (!authToken && isProtectedRoute) {
    console.log('🔄 Unauthenticated user → redirect to login');
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  // Scenario 3: Valid access - log and allow
  if (authToken && isProtectedRoute) {
    console.log('✅ Authenticated access to protected route');
  } else if (!authToken && isAuthPage) {
    console.log('✅ Unauthenticated access to public auth page');
  }
  
  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - API routes (/api/*)
     * - Next.js internals (/_next/*)
     * - Static files and assets
     * - Favicon and manifest files
     */
    '/((?!api|_next|.*\\.).*)',
  ],
};

/*
🔧 HOW THIS MIDDLEWARE WORKS:

📍 EXECUTION ORDER:
1. User makes request (e.g., GET /)
2. Next.js middleware intercepts BEFORE page loads
3. Check auth-tokens cookie from request
4. Apply routing logic based on auth state
5. Either redirect (HTTP 307) or allow request to continue

🛡️ AUTHENTICATION LOGIC:
┌─────────────────┬──────────────┬─────────────────────┐
│ User State      │ Requested    │ Middleware Action   │
│                 │ Route        │                     │
├─────────────────┼──────────────┼─────────────────────┤
│ ❌ No Token     │ /            │ → Redirect /login   │
│ ❌ No Token     │ /login       │ ✅ Allow            │
│ ❌ No Token     │ /signup      │ ✅ Allow            │
│ ✅ Has Token    │ /            │ ✅ Allow            │
│ ✅ Has Token    │ /login       │ → Redirect /        │
│ ✅ Has Token    │ /signup      │ → Redirect /        │
└─────────────────┴──────────────┴─────────────────────┘

🚀 BENEFITS:
- Server-side protection (runs before React)
- No content flash for unauthorized users
- Immediate redirects (better UX)
- Centralized auth logic
- Automatic route protection

🔄 VS CLIENT-SIDE AUTH:
Middleware: Request → Check → Redirect/Allow → Page loads
Client-side: Page loads → React → useEffect → Redirect
*/