"use client"

import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export function DashboardHeader() {
  const { user, logout } = useAuth()

  return (
    <header className="border-b border-border bg-card">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">SlotSwapper</h1>
          <p className="text-sm text-muted-foreground">Welcome, {user?.name}</p>
        </div>
        <nav className="flex items-center gap-4">
          <Link href="/marketplace">
            <Button variant="outline">Marketplace</Button>
          </Link>
          <Link href="/requests">
            <Button variant="outline">Requests</Button>
          </Link>
          <Button variant="destructive" onClick={logout}>
            Logout
          </Button>
        </nav>
      </div>
    </header>
  )
}
