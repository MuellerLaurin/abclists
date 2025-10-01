// src/components/layout/Menu.tsx
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Menu() {
    const pathname = usePathname()

    const menuItems = [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Lists", href: "/abclists" },
    ]

    return (
        <nav className="w-64 bg-gray-800 text-white flex flex-col p-4">
            <h1 className="text-xl font-bold mb-6">ABC Lists</h1>
            {menuItems.map((item) => (
                <Link
                    key={item.href}
                    href={item.href}
                    className={`px-3 py-2 rounded mb-2 hover:bg-gray-700 transition ${pathname.startsWith(item.href) ? "bg-gray-700" : ""
                        }`}
                >
                    {item.label}
                </Link>
            ))}
        </nav>
    )
}
