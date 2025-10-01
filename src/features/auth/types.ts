// src/features/auth/types.ts
import type { User, Session } from "@supabase/supabase-js"

export interface AuthResponse {
    user?: User | null
    session?: Session | null
    error?: Error | null
}
