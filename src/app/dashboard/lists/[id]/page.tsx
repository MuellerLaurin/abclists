import { supabaseServer } from "@/lib/supabaseServer"
import AbcListDetailClient from "./AbcListDetailClient"

interface AbcVersion {
    id: string
    version_number: number
}

interface Props {
    params: { id: string }
    searchParams?: { version?: string }
}

export default async function AbcListDetailPage({ params, searchParams }: Props) {
    const supabase = supabaseServer()

    // Alle Versionen der Liste abrufen
    const { data: versions, error: versionsError } = await supabase
        .from("abclist_versions")
        .select("id, version_number")
        .eq("abclist_id", params.id)
        .order("version_number", { ascending: true });
    if (versionsError) {
        return <div>Fehler beim Laden der Versionen: {versionsError.message}</div>
    }

    if (!versions || versions.length === 0) {
        return <div>Keine Versionen für diese Liste verfügbar</div>
    }

    // Fallback: Wenn keine Version im Query, dann neueste nehmen
    const initialVersionId =
        searchParams?.version || versions[versions.length - 1].id

    return (
        <div>
            <AbcListDetailClient
                listId={params.id}
                initialVersionId={initialVersionId}
                versions={versions}
            />
        </div>
    )
}
