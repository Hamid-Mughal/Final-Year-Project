import NextAuth from "next-auth"
import { prisma } from "./lib/db";
import { PrismaAdapter } from "@auth/prisma-adapter";
import authConfig from "./auth.config";

import Credentials from "next-auth/providers/credentials"
import Github from "next-auth/providers/github"




export const { handlers, signIn, signOut, auth, unstable_update } = NextAuth({
    pages: authConfig.pages,
    adapter: PrismaAdapter(prisma),
    session: {
        strategy: "jwt",
    },
    providers: [
        Github,
        Credentials({
            credentials: {
                email: { label: "Email", type: "email", placeholder: "Email" },
                password: { label: "Password", type: "password", placeholder: "Password" },
                taxId: { label: "Tax ID", type: "text", placeholder: "Tax ID" },
                accessCode: { label: "Access Code", type: "text", placeholder: "Access Code" },

            },
            async authorize(credentials) {
                try {
                    const role = credentials?.type;

                    // Basic user lookup (validation already done in handleCredentialsSignin)
                    const user = await prisma.user.findUnique({
                        where: { email: credentials.email, role: role },
                    });

                    if (!user) {
                        return null;
                    }

                    let organizationId = null;
                    if (role === "ORGANIZATION_OWNER") {
                        const organization = await prisma.organization.findUnique({
                            where: { userId: user.id },
                            select: { id: true, status: true },
                        });

                        if (!organization || organization.status !== "ACTIVE") {
                            return null;
                        }

                        organizationId = organization?.id;
                    }

                    const { password, ...userWithoutPassword } = user;
                    return {
                        ...userWithoutPassword,
                        organizationId: organizationId,
                    };

                } catch (error) {
                    console.error("Authorize callback error:", error);
                    return null;
                }
            }

        })
    ],
    callbacks: {
        authorized: authConfig.callbacks.authorized,
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.id = user.id;
                token.role = user.role;
                token.organizationId = user.organizationId ?? null;
                token.name = user.name;

                return token;

            }


            // This now handles ALL updates from `unstable_update` or client-side `update()`
            if (trigger === "update" && session) {
                // If the update payload has a "name" property, update the token's name
                if (session.name) {
                    token.name = session.name;
                }
                // If the update payload has a "tempFileKey" property, update the token's key
                if (typeof session.tempFileKey !== "undefined") {
                    token.tempFileKey = session.tempFileKey;
                }
            }


            // Now, perform the validation against the database.
            // If the token doesn't have an ID, it's invalid from a previous error.
            if (!token.id) return null;

            // Step 1: Always validate the user's status.
            const dbUser = await prisma.user.findUnique({
                where: { id: token.id },
                select: { status: true }
            });

            // Invalidate if the user is deleted, inactive.
            if (!dbUser || dbUser.status !== "ACTIVE") {
                return null;
            }

            // Step 2: Perform the additional organization validation for ORGANIZATION_OWNERs.
            if (token.role === "ORGANIZATION_OWNER") {
                if (!token.organizationId) {
                    return null; // An owner must have an org ID.
                }

                const dbOrg = await prisma.organization.findUnique({
                    where: { id: token.organizationId },
                    select: { status: true }
                });

                // Invalidate if the organization is deleted or inactive.
                if (!dbOrg || dbOrg.status !== "ACTIVE") {
                    return null;
                }
            }

            return token;

        },
        session({ session, token }) {

            // This tells the client that the session has ended.
            if (!token.id) {
                return null;
            }


            session.user.id = token.id;
            session.user.name = token.name;

            session.user.role = token.role;
            session.user.organizationId = token.organizationId;
            session.user.tempFileKey = token.tempFileKey || null; // Ensure it's there


            return session;
        }
    }
})