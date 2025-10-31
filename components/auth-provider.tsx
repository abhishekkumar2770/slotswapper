"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getTokenFromStorage, verifyToken, clearTokenFromStorage } from "@/lib/auth"
import { db, type User } from "@/lib/db"

interface AuthContextType {
  user: User | null
  loading: boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const checkAuthState = () => {
    const token = getTokenFromStorage()
    if (token) {
      const decoded = verifyToken(token)
      if (decoded) {
        const userData = db.getUserById(decoded.userId)
        if (userData) {
          setUser(userData)
        } else {
          clearTokenFromStorage()
          setUser(null)
          router.push("/login")
        }
      } else {
        clearTokenFromStorage()
        setUser(null)
        router.push("/login")
      }
    } else {
      setUser(null)
    }
  }

  // Check auth state on mount
  useEffect(() => {
    checkAuthState()
    setLoading(false)
  }, [router])

  useEffect(() => {
    const handleStorageChange = () => {
      checkAuthState()
    }

    window.addEventListener("storage", handleStorageChange)

    // Also listen for custom event from login page
    window.addEventListener("authStateChanged", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
      window.removeEventListener("authStateChanged", handleStorageChange)
    }
  }, [])

  const logout = () => {
    clearTokenFromStorage()
    setUser(null)
    router.push("/login")
  }

  return <AuthContext.Provider value={{ user, loading, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within AuthProvider")
  }
  return context
}
