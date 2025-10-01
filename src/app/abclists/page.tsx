// src/app/abclists/page.tsx
import Link from "next/link"
import { listsRepository } from "@/features/abclists/listsRepository"
import { supabaseServer } from "@/lib/supabaseServer"

export default async function ListsPage() {
    const supabase = supabaseServer()
    const repo = listsRepository(supabase)
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        return <div>Not authenticated</div>
    }

    const { data: lists, error } = await listsRepository(supabase).getLatestListsForUser(session.user.id)

    if (error) {
        return <div>Error fetching lists: {error.message}</div>
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl mb-4">Deine ABC-Listen</h1>
            {lists && lists.length > 0 ? (
                <ul className="space-y-2">
                    {lists.map((list) => (
                        <li
                            key={list.id}
                            className="border p-4 rounded hover:bg-gray-100 transition"
                        >
                            <h2 className="text-lg font-semibold">{list.title}</h2>
                            <p className="text-gray-600">{list.description}</p>
                            <Link
                                href={`/abclists/${list.abclist_id}`}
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
