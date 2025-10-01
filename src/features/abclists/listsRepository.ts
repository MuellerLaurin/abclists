import type { SupabaseClient } from "@supabase/supabase-js"
import type { AbcList, AbcVersion, AbcWord } from "./types"

export const listsRepository = (supabase: SupabaseClient) => ({
    async getLatestListsForUser(userId: string): Promise<{ data: AbcList[] | null; error: Error | null }> {
        const { data, error } = await supabase
            .from("latest_abclists")
            .select("*")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
        return { data: data as AbcList[] | null, error: error ? new Error(error.message) : null }
    },

    async getListVersions(listId: string): Promise<{ data: AbcVersion[] | null; error: Error | null }> {
        const { data, error } = await supabase
            .from("abclist_versions")
            .select("*")
            .eq("abclist_id", listId)
            .order("version_number", { ascending: true })
        return { data: data as AbcVersion[] | null, error: error ? new Error(error.message) : null }
    },

    async getListWords(versionId: string): Promise<{ data: AbcWord[] | null; error: Error | null }> {
        const { data, error } = await supabase
            .from("abclist_words")
            .select("*")
            .eq("version_id", versionId)
            .order("letter", { ascending: true })
        return { data: data as AbcWord[] | null, error: error ? new Error(error.message) : null }
    },
})
