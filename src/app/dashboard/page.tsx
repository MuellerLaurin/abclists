import { supabaseServer } from "@/lib/supabaseServer"
import Link from "next/link"

interface AbcList {
    id: string
    abclist_id: string
    version_number: number
    title: string
    description: string
    created_at: string
}

export default async function DashboardPage() {
    const supabase = supabaseServer()

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        return <div>Not authenticated</div>
    }

    // Alle latest_abclists des Users abrufen
    const { data: lists, error } = await supabase
        .from("latest_abclists")
        .select("*")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })

    if (error) {
        return <div>Error fetching lists: {error.message}</div>
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl mb-4">Deine ABC-Listen</h1>
            {lists && lists.length > 0 ? (
                <ul className="space-y-2">
                    {lists.map((list: AbcList) => (
                        <li
                            key={list.id}
                            className="border p-4 rounded hover:bg-gray-100 transition"
                        >
                            <h2 className="text-lg font-semibold">{list.title}</h2>
                            <p className="text-gray-600">{list.description}</p>
                            <Link
                                href={`/dashboard/lists/${list.abclist_id}`}
                                className="text-blue-600 mt-2 inline-block"
                            >
                                Details anzeigen
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>Du hast noch keine ABC-Listen.</p>
            )}
        </div>
    )
}
