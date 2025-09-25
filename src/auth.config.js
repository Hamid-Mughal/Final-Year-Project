const publicRoutes = ["/auth/login", "/auth/signup", "/auth/forgot-password", "/auth/reset-password","/auth/check-email", "/", "/about", "/features", "/faqs",]
const authRoutes = ["/auth/login", "/auth/signup", "/auth/forgot-password", "/auth/reset-password","/auth/check-email"]
const roleBasedRoutes = [
    { path: "/dashboard/organizations/profile", roles: ["ORGANIZATION_OWNER"] },
    { path: "/dashboard/organizations", roles: ["ADMIN"] },
    { path: "/dashboard/organizations/create", roles: ["ADMIN"] },
    { path: "/dashboard/admin/profile", roles: ["ADMIN"] },
    { path: "/dashboard/users", roles: ["ADMIN"] },
    { path: "/dashboard/users/create", roles: ["ADMIN"] },
];

export default {
    pages: {
        signIn: "/auth/login"
    },
    callbacks: {
        // This JWT callback runs on the Edge. It ensures the token passed from the
        // cookie is preserved for the session callback.
        jwt({ token, user }) {
            if (user) { // This only runs on initial sign-in
                token.id = user.id;
                token.role = user.role;
                token.organizationId = user.organizationId ?? null;
                token.name = user.name;
            }
            return token;
        },

        // This `session` callback runs on the Edge.
        // It takes the token (from the jwt callback above) and shapes the
        // session object that the `authorized` callback receives.
        session({ session, token }) {
            if (session.user && token.id) {
                session.user.id = token.id;
                session.user.name = token.name;
                // Add your custom properties from the token to the session.user
                session.user.role = token.role;
                session.user.organizationId = token.organizationId;
                session.user.tempFileKey = token.tempFileKey || null; // Ensure it's there

            }
            return session;
        },
        authorized({ request, auth }) {
            const isLoggedIn = !!auth?.user;
            const { pathname } = request.nextUrl;

            
            // This will now work correctly.
            const userRole = auth?.user?.role
            
            // Allow access to public routes for all users
            if (publicRoutes.includes(pathname)) {
                // If user is logged in and trying to access auth pages, redirect to home
                if (isLoggedIn && authRoutes.includes(pathname)) {
                    return Response.redirect(new URL('/', request.nextUrl));
                }
                return true;
            }


            // Check for role-restricted routes
            const matchedRoute = roleBasedRoutes.find(route =>
                pathname === route.path || pathname.startsWith(route.path)
            );

            if (matchedRoute) {
                if (matchedRoute.roles.includes(userRole)) {
                    return true;
                } else {
                    // Unauthorized profile access
                    return Response.redirect(new URL("/dashboard", request.nextUrl));
                }
            }

            if (pathname.startsWith("/dashboard")) {
                // Allow general dashboard access
                if (userRole === "ADMIN" || userRole === "ORGANIZATION_OWNER") {
                    return true;
                } else {
                    return Response.redirect(new URL('/', request.nextUrl));
                }

            }


            // For protected routes, require authentication
            return isLoggedIn;
        },
    },
    providers: [],
} 