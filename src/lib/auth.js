import { getToken } from "next-auth/jwt";

export const getUserFromRequest = async (req) => {
    const token = await getToken({ req, secret: process.env.AUTH_SECRET });
    if (!token) return null;
    return {
        id: token.id,
        role: token.role,
        email: token.email,
        organizationId: token.organizationId,
    };
};
