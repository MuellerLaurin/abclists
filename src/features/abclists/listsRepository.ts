// src/features/abclists/listsRepository.ts
import type { SupabaseClient } from "@supabase/supabase-js"

export interface AbcList {
    id: string
    abclist_id: string
    version_number: number
    title: string
    description: string
    created_at: string
}

export const listsRepository = (supabase: SupabaseClient) => {
    return {
        async getLatestListsForUser(userId: string) {
            const { data, error } = await supabase
                .from("latest_abclists")
                .select("*")
                .eq("user_id", userId)
                .order("created_at", { ascending: false })
            return { data: data as AbcList[] | null, error: error ? new Error(error.message) : null }
        },

        async getListVersions(listId: string) {
            const { data, error } = await supabase
                .from("abclist_versions")
                .select("*")
                .eq("abclist_id", listId)
                .order("version_number", { ascending: true })
            return { data, error }
        },

        async getListWords(versionId: string) {
            const { data, error } = await supabase
                .from("abclist_words")
                .select("*")
                .eq("version_id", versionId)
                .order("letter", { ascending: true })
            return { data, error }
        },
    }
}
