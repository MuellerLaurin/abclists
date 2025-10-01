// src/features/auth/authRepository.ts
"use client"

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"
import type { User } from "@supabase/supabase-js"

export interface AuthResponse {
    user?: User | null
    session?: any
    error?: Error | null
}

export const authRepository = () => {
    const supabase = createClientComponentClient()

    return {
        async login(email: string, password: string): Promise<AuthResponse> {
            const { data, error } = await supabase.auth.signInWithPassword({ email, password })
            return { ...data, error }
        },

        async signup(email: string, password: string): Promise<AuthResponse> {
            const { data, error } = await supabase.auth.signUp({ email, password })
            return { ...data, error }
        },

        async logout() {
            const { error } = await supabase.auth.signOut()
            return { error }
        },

        getClient() {
            return supabase
        },
    }
}
