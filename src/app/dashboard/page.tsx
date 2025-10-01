// src/app/dashboard/page.tsx
import { supabaseServer } from "@/lib/supabaseServer"

interface ListStats {
    id: string
    title: string
    description: string
    version_count: number
    latest_version_entries: number
}

export default async function DashboardPage() {
    const supabase = supabaseServer()

    // Get current user session
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) {
        return <div>Not authenticated</div>
    }

    // 1. Fetch all user's lists
    const { data: lists, error: listsError } = await supabase
        .from("abclists")
        .select("id, title, description")
        .eq("user_id", session.user.id)

    if (listsError) {
        return <div>Error fetching lists: {listsError.message}</div>
    }

    if (!lists || lists.length === 0) {
        return <div>You have no lists yet.</div>
    }

    // 2. For each list, fetch number of versions and number of entries in latest version
    const stats: ListStats[] = []

    for (const list of lists) {
        // Count versions
        const { data: versions, error: versionsError } = await supabase
            .from("abclist_versions")
            .select("id")
            .eq("abclist_id", list.id)

        if (versionsError) continue

        // Count entries in latest version
        const { data: latestVersion } = await supabase
            .from("abclist_versions")
            .select("id")
            .eq("abclist_id", list.id)
            .eq("is_latest", true)
            .limit(1)
            .single()

        let entryCount = 0
        if (latestVersion) {
            const { count } = await supabase
                .from("abclist_words")
                .select("*", { count: "exact", head: true })
                .eq("version_id", latestVersion.id)
            entryCount = count || 0
        }

        stats.push({
            id: list.id,
            title: list.title,
            description: list.description,
            version_count: versions?.length || 0,
            latest_version_entries: entryCount,
        })
    }

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-gray-600">You have {lists.length} list(s).</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stats.map((list) => (
                    <div key={list.id} className="border p-4 rounded shadow-sm hover:shadow-md transition">
                        <h2 className="text-lg font-semibold">{list.title}</h2>
                        <p className="text-gray-600">{list.description}</p>
                        <div className="mt-2 space-y-1 text-sm text-gray-700">
                            <p>Versions: {list.version_count}</p>
                            <p>Entries in latest version: {list.latest_version_entries}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
