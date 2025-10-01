// src/app/abclists/[id]/AbcListDetailClient.tsx
"use client"

import { useState, useEffect, useCallback } from "react"
import { listsRepository } from "@/features/abclists/listsRepository"
import { supabaseBrowser } from "@/lib/supabaseClient"
import type { AbcWord, AbcVersion } from "@/features/abclists/types"

interface Props {
    listId: string
    initialVersionId: string
    versions: AbcVersion[]
}

export default function AbcListDetailClient({ listId, initialVersionId, versions }: Props) {
    const [selectedVersion, setSelectedVersion] = useState(initialVersionId)
    const [words, setWords] = useState<AbcWord[]>([])


    const fetchWords = useCallback(async (versionId: string) => {
        // Get current user
        const { data: { user } } = await supabaseBrowser.auth.getUser()
        if (!user) {
            console.error("No user logged in")
            setWords([])
            return
        }

        // Pass user.id to the repository
        const { data, error } = await listsRepository(supabaseBrowser).getListWords(versionId, user.id)
        if (error) {
            console.error("Error fetching words:", error)
            setWords([])
        } else {
            setWords(data || [])
        }
    }, [])

    // Load words whenever selectedVersion changes
    useEffect(() => {
        if (selectedVersion) fetchWords(selectedVersion)
    }, [selectedVersion, fetchWords])

    // Group words by letter
    const groupedWords: Record<string, AbcWord[]> = {}
    words.forEach(w => {
        if (!groupedWords[w.letter]) groupedWords[w.letter] = []
        groupedWords[w.letter].push(w)
    })

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <h1 className="text-2xl font-bold mb-2">Liste Details</h1>

            {/* Version switcher */}
            <div className="mb-4 flex items-center gap-2">
                <span className="font-semibold">Version:</span>
                {versions.map(v => (
                    <button
                        key={v.id}
                        onClick={() => setSelectedVersion(v.id)}
                        className={`px-3 py-1 rounded border ${v.id === selectedVersion
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                            }`}
                    >
                        V{v.version_number}
                    </button>
                ))}
            </div>

            <div className="border rounded-lg shadow p-4 bg-white">
                {Object.keys(groupedWords).map(letter => (
                    <div key={letter} className="mb-4">
                        <h2 className="text-xl font-semibold mb-2">{letter}</h2>
                        <ul className="list-disc list-inside space-y-1 text-gray-900">
                            {groupedWords[letter].map(word => (
                                <li key={word.id}>
                                    <span className="font-medium">{word.word_text}</span>:{" "}
                                    {word.description}{" "}
                                    <span className="text-blue-600 text-sm">(Count: {word.count})</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    )
}
