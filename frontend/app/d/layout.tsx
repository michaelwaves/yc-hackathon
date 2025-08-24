import { auth } from "@/auth";
import Navbar from "@/components/nav/Navbar";
import { SessionProvider } from "next-auth/react";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const session = await auth()
    if (!session) {
        redirect("/")
    }
    return (
        <div>
            <SessionProvider>
                <Navbar />
                {children}
            </SessionProvider>
        </div>
    );
}
