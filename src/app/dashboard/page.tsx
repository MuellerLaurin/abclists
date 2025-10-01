import { supabaseServer } from "@/lib/supabaseServer"

export default async function DashboardPage() {
    const supabase = supabaseServer()
    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
        return <div>Not authenticated</div>
    }

    return (
        <div className="p-6">
            <h1 className="text-2xl">Welcome {session.user.email}</h1>
            <p>You are logged in with SSR-authenticated Supabase session.</p>
        </div>
    )
}
