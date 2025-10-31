"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { db, type Event, type User } from "@/lib/db"
import { SwapRequestModal } from "@/components/swap-request-modal"

interface MarketplaceViewProps {
  userId: string
}

export function MarketplaceView({ userId }: MarketplaceViewProps) {
  const [swappableEvents, setSwappableEvents] = useState<(Event & { owner: User })[]>([])
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    const allSwappable = db.getAllSwappableEvents()
    const filtered = allSwappable
      .filter((e) => e.userId !== userId)
      .map((e) => {
        const owner = db.getUserById(e.userId)
        return { ...e, owner: owner! }
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())

    setSwappableEvents(filtered)
  }, [userId])

  const handleInitiateSwap = (event: Event) => {
    setSelectedEvent(event)
    setShowModal(true)
  }

  const handleSwapCompleted = () => {
    setShowModal(false)
    setSelectedEvent(null)
    // Refresh the marketplace
    const allSwappable = db.getAllSwappableEvents()
    const filtered = allSwappable
      .filter((e) => e.userId !== userId)
      .map((e) => {
        const owner = db.getUserById(e.userId)
        return { ...e, owner: owner! }
      })
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())

    setSwappableEvents(filtered)
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Marketplace</h1>
        <p className="text-muted-foreground">Browse available time slots to swap with other users</p>
      </div>

      {swappableEvents.length === 0 ? (
        <Card>
          <CardContent className="py-12">
            <p className="text-center text-muted-foreground">No swappable events available right now</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {swappableEvents.map((event) => (
            <Card key={event.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <CardTitle className="text-lg">{event.title}</CardTitle>
                <CardDescription>by {event.owner.name}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Start Time</p>
                  <p className="font-medium">{new Date(event.startTime).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">End Time</p>
                  <p className="font-medium">{new Date(event.endTime).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Duration</p>
                  <p className="font-medium">
                    {Math.round(
                      (new Date(event.endTime).getTime() - new Date(event.startTime).getTime()) / (1000 * 60),
                    )}{" "}
                    minutes
                  </p>
                </div>
                <Button className="w-full" onClick={() => handleInitiateSwap(event)}>
                  Initiate Swap
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {selectedEvent && (
        <SwapRequestModal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          targetEvent={selectedEvent}
          targetUserId={selectedEvent.userId}
          requesterId={userId}
          onSwapCompleted={handleSwapCompleted}
        />
      )}
    </div>
  )
}
