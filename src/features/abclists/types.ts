// src/features/abclists/types.ts
export interface AbcList {
    id: string
    abclist_id: string
    version_number: number
    title: string
    description: string
    created_at: string
}

export interface AbcVersion {
    id: string
    version_number: number
}

export interface AbcWord {
    id: string
    letter: string
    word_text: string
    description: string
    count: number
}
