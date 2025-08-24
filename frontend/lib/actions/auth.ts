"use server"

import { signOut } from "@/auth";

export async function serverSignout() {
    await signOut({ redirectTo: "/" });
}