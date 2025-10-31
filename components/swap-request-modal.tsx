"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { db, type Event } from "@/lib/db"

interface SwapRequestModalProps {
  isOpen: boolean
  onClose: () => void
  targetEvent: Event
  targetUserId: string
  requesterId: string
  onSwapCompleted: () => void
}

export function SwapRequestModal({
  isOpen,
  onClose,
  targetEvent,
  targetUserId,
  requesterId,
  onSwapCompleted,
}: SwapRequestModalProps) {
  const [requesterEvents, setRequesterEvents] = useState<Event[]>([])
  const [selectedEventId, setSelectedEventId] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (isOpen) {
      const events = db.getEventsByUserId(requesterId).filter((e) => e.status !== "SWAP_PENDING")
      setRequesterEvents(events)
      setSelectedEventId("")
      setError("")
    }
  }, [isOpen, requesterId])

  const handleSubmitSwapRequest = async () => {
    if (!selectedEventId) {
      setError("Please select an event to swap")
      return
    }

    setLoading(true)
    setError("")

    try {
      // Create swap request
      const swapRequest = db.createSwapRequest(requesterId, targetUserId, selectedEventId, targetEvent.id)

      // Mark both events as SWAP_PENDING
      db.updateEvent(selectedEventId, { status: "SWAP_PENDING" })
      db.updateEvent(targetEvent.id, { status: "SWAP_PENDING" })

      onSwapCompleted()
    } catch (err) {
      setError("Failed to create swap request")
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Initiate Swap Request</CardTitle>
          <CardDescription>Select one of your events to swap with the target event</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3">Target Event (What you're getting)</h3>
            <div className="border border-border rounded-lg p-4 bg-muted/50">
              <p className="font-medium">{targetEvent.title}</p>
              <p className="text-sm text-muted-foreground">
                {new Date(targetEvent.startTime).toLocaleString()} -{" "}
                {new Date(targetEvent.endTime).toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div>
            <h3 className="font-semibold mb-3">Your Events (Select one to swap)</h3>
            {requesterEvents.length === 0 ? (
              <p className="text-muted-foreground text-sm">You have no events available to swap</p>
            ) : (
              <div className="space-y-2">
                {requesterEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedEventId === event.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                    onClick={() => setSelectedEventId(event.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium">{event.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(event.startTime).toLocaleString()} - {new Date(event.endTime).toLocaleTimeString()}
                        </p>
                      </div>
                      <input
                        type="radio"
                        name="event-select"
                        checked={selectedEventId === event.id}
                        onChange={() => setSelectedEventId(event.id)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {error && <div className="text-sm text-destructive">{error}</div>}

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button onClick={handleSubmitSwapRequest} disabled={loading || !selectedEventId}>
              {loading ? "Creating Request..." : "Send Swap Request"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
