"use client"
import { supabaseBrowser } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"

export default function LogoutButton() {
    const router = useRouter()

    const handleLogout = async () => {
        await supabaseBrowser.auth.signOut()
        router.push("/login")
    }

    return (
        <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded"
        >
            Logout
        </button>
    )
}
