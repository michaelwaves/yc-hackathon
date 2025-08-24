import { auth } from "@/auth";
import { redirect } from "next/navigation";

/**
 * Get the current authenticated user's ID
 * Throws error if user is not authenticated
 */
export async function getCurrentUserId(): Promise<string> {
    const session = await auth();
    
    if (!session?.user?.id) {
        redirect("/");
    }
    
    return session.user.id;
}

/**
 * Get the current authenticated user's session
 * Returns null if user is not authenticated
 */
export async function getCurrentSession() {
    return await auth();
}

/**
 * Require authentication and return user ID
 * Redirects to home if not authenticated
 */
export async function requireAuth(): Promise<string> {
    return await getCurrentUserId();
}

/**
 * Check if user is authenticated without redirecting
 */
export async function isAuthenticated(): Promise<boolean> {
    const session = await auth();
    return !!session?.user?.id;
}