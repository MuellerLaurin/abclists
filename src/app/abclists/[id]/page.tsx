// src/app/abclists/[id]/page.tsx
import AbcListDetailClient from "../../../features/abclists/components/AbcListDetailClient"
import { listsRepository } from "@/features/abclists/listsRepository"
import { supabaseServer } from "@/lib/supabaseServer"

interface AbcVersion {
    id: string
    version_number: number
}

interface Props {
    params: { id: string }
    searchParams?: { version?: string }
}

export default async function AbcListDetailPage({ params, searchParams }: Props) {
    // 1️⃣ Resolve async params/searchParams
    const resolvedParams = await params
    const resolvedSearchParams = searchParams ? await searchParams : {}

    const supabase = supabaseServer()
    const { data: user } = await supabase.auth.getUser()
    if (!user) return <div>Not authenticated</div>

    const repo = listsRepository(supabase)
    const { data: versions, error } = await repo.getListVersions(resolvedParams.id)
    if (error) return <div>Fehler beim Laden der Versionen: {error.message}</div>
    if (!versions || versions.length === 0) return <div>Keine Versionen verfügbar</div>

    const initialVersionId =
        resolvedSearchParams.version || versions[versions.length - 1].id

    return (
        <AbcListDetailClient
            listId={resolvedParams.id}
            initialVersionId={initialVersionId}
            versions={versions}
        />
    )
}
