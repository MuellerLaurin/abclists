"use client"

import { useState } from "react"
import { authRepository } from "@/features/auth/authRepository"

export default function LoginPage() {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [message, setMessage] = useState("")

    const auth = authRepository()

    const handleLogin = async () => {
        setMessage("")
        const { session, error } = await auth.login(email, password)

        if (error) {
            setMessage(error.message)
        } else if (session) {
            // SSR-kompatibler Redirect: Middleware erkennt Session
            window.location.href = "/dashboard"
        } else {
            setMessage("Login erfolgreich, aber Session konnte nicht gesetzt werden.")
        }
    }

    const handleSignup = async () => {
        setMessage("")
        const { error } = await auth.signup(email, password)

        if (error) {
            setMessage(error.message)
        } else {
            setMessage("Account erstellt! Du kannst dich jetzt einloggen.")
        }
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <h1 className="text-2xl mb-4">Login</h1>

            <input
                type="email"
                placeholder="Email"
                className="border p-2 rounded mb-2 w-64"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

            <input
                type="password"
                placeholder="Password"
                className="border p-2 rounded mb-4 w-64"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <div className="flex space-x-2">
                <button
                    onClick={handleLogin}
                    className="bg-blue-600 text-white px-4 py-2 rounded"
                >
                    Login
                </button>

                <button
                    onClick={handleSignup}
                    className="bg-gray-600 text-white px-4 py-2 rounded"
                >
                    Sign Up
                </button>
            </div>

            {message && <p className="mt-4 text-gray-600">{message}</p>}
        </div>
    )
}
