"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Home, Briefcase, Menu, X, Bot, Database, Server, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { serverSignout } from "@/lib/actions/auth";
import logo from "@/public/logo_square.png"
import Image from "next/image";
export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    const links = [
        { href: "/d", label: "Home", icon: <Home className="w-4 h-4 mr-2" /> },
        { href: "/d/agents", label: "Agents", icon: <Bot className="w-4 h-4 mr-2" /> },
        { href: "/d/datasets", label: "Datasets", icon: <Database className="w-4 h-4 mr-2" /> },
        { href: "/d/environments", label: "Environments", icon: <Server className="w-4 h-4 mr-2" /> },
        { href: "/d/jobs", label: "Jobs", icon: <Briefcase className="w-4 h-4 mr-2" /> },
    ];

    return (
        <nav className="bg-white border-b shadow-sm px-4 py-3 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <div className="text-xl font-semibold tracking-tight">
                    <Link href="/" className="text-gray-800 hover:text-black flex flex-row gap-2 items-center">
                        <Image src={logo} alt="Logo" width={60} height={60} />
                        Align Arena
                    </Link>
                </div>

                {/* Desktop links */}
                <div className="hidden md:flex items-center space-x-4">
                    {links.map(({ href, label, icon }) => {
                        const isActive = pathname === href;
                        return (
                            <Link
                                key={href}
                                href={href}
                                className={`flex items-center text-sm font-medium transition-colors px-2 py-1 rounded-md ${isActive
                                    ? "text-black bg-gray-100"
                                    : "text-gray-700 hover:text-black hover:bg-gray-50"
                                    }`}
                            >
                                {icon}
                                {label}
                            </Link>
                        );
                    })}

                    <form action={serverSignout}>
                        <Button
                            type="submit"
                            variant="ghost"
                            size="sm"
                            className="flex items-center text-sm font-medium text-gray-700 hover:text-black hover:bg-gray-50 px-2 py-1"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out
                        </Button>
                    </form>
                </div>

                {/* Mobile toggle */}
                <div className="md:hidden">
                    <button onClick={() => setIsOpen(!isOpen)} className="text-gray-700 hover:text-black">
                        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile links */}
            {isOpen && (
                <div className="md:hidden mt-2 space-y-2">
                    {links.map(({ href, label, icon }) => {
                        const isActive = pathname === href;
                        return (
                            <Link
                                key={href}
                                href={href}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${isActive
                                    ? "text-black bg-gray-100"
                                    : "text-gray-700 hover:text-black hover:bg-gray-50"
                                    }`}
                            >
                                {icon}
                                {label}
                            </Link>
                        );
                    })}

                    <form action={serverSignout}>
                        <Button
                            type="submit"
                            variant="ghost"
                            className="w-full justify-start px-3 py-2 text-sm font-medium text-gray-700 hover:text-black hover:bg-gray-50"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Sign Out
                        </Button>
                    </form>
                </div>
            )}
        </nav>
    );
}
