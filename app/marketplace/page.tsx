"use client"

import { useAuth } from "@/components/auth-provider"
import { DashboardHeader } from "@/components/dashboard-header"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { MarketplaceView } from "@/components/marketplace-view"

export default function Marketplace() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        <MarketplaceView userId={user.id} />
      </main>
    </div>
  )
}
