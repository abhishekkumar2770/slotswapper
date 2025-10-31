import type { User } from "./db"

interface AuthToken {
  userId: string
  email: string
  iat: number
}

const SECRET = "slotswapper-secret-key"

export function createToken(user: User): string {
  const token: AuthToken = {
    userId: user.id,
    email: user.email,
    iat: Date.now(),
  }
  return btoa(JSON.stringify(token))
}

export function verifyToken(token: string): AuthToken | null {
  try {
    const decoded = JSON.parse(atob(token))
    return decoded as AuthToken
  } catch {
    return null
  }
}

export function getTokenFromStorage(): string | null {
  if (typeof window !== "undefined") {
    return localStorage.getItem("slotswapper_token")
  }
  return null
}

export function setTokenInStorage(token: string): void {
  if (typeof window !== "undefined") {
    localStorage.setItem("slotswapper_token", token)
  }
}

export function clearTokenFromStorage(): void {
  if (typeof window !== "undefined") {
    localStorage.removeItem("slotswapper_token")
  }
}
