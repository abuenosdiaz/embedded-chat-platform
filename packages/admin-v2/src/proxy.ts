import withAuth from 'next-auth/middleware';

export default withAuth;

// Protects the admin UI only. Deliberately excludes:
// - /api/widgets/[id] (GET)      -> public widget config, fetched by widget-loader.js
// - /api/widgets/[id]/chat       -> public chat proxy, called from third-party pages
// - /widget-loader.js, /test-embed.html -> static public assets
export const config = {
  matcher: ['/health', '/widgets', '/widgets/:path*', '/langflow', '/litellm', '/langfuse']
};
