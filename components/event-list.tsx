"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { db, type Event } from "@/lib/db"
import { Badge } from "@/components/ui/badge"

interface EventListProps {
  userId: string
}

export function EventList({ userId }: EventListProps) {
  const [events, setEvents] = useState<Event[]>([])

  useEffect(() => {
    const userEvents = db.getEventsByUserId(userId)
    setEvents(userEvents.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()))
  }, [userId])

  const toggleSwappable = (eventId: string) => {
    const event = db.getEventById(eventId)
    if (event) {
      const newStatus = event.status === "SWAPPABLE" ? "BUSY" : "SWAPPABLE"
      db.updateEvent(eventId, { status: newStatus })
      const userEvents = db.getEventsByUserId(userId)
      setEvents(userEvents.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()))
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "BUSY":
        return "bg-muted text-muted-foreground"
      case "SWAPPABLE":
        return "bg-green-600 text-white"
      case "SWAP_PENDING":
        return "bg-yellow-600 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Events</CardTitle>
        <CardDescription>Manage your time slots and mark them as swappable</CardDescription>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">No events yet. Create one to get started!</p>
        ) : (
          <div className="space-y-3">
            {events.map((event) => (
              <div key={event.id} className="border border-border rounded-lg p-4 flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground">{event.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {new Date(event.startTime).toLocaleString()} - {new Date(event.endTime).toLocaleTimeString()}
                  </p>
                  <div className="mt-2">
                    <Badge className={getStatusColor(event.status)}>{event.status}</Badge>
                  </div>
                </div>
                <Button
                  variant={event.status === "SWAPPABLE" ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleSwappable(event.id)}
                >
                  {event.status === "SWAPPABLE" ? "Mark Busy" : "Make Swappable"}
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
