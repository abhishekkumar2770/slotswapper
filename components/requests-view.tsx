"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { db, type SwapRequest, type Event, type User } from "@/lib/db"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

interface RequestsViewProps {
  userId: string
}

interface SwapRequestWithDetails extends SwapRequest {
  requester: User
  requesterEvent: Event
  targetEvent: Event
}

export function RequestsView({ userId }: RequestsViewProps) {
  const [incomingRequests, setIncomingRequests] = useState<SwapRequestWithDetails[]>([])
  const [outgoingRequests, setOutgoingRequests] = useState<SwapRequestWithDetails[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadRequests()
  }, [userId])

  const loadRequests = () => {
    const allRequests = db.getSwapRequestsByUserId(userId)

    const incoming = allRequests
      .filter((r) => r.targetUserId === userId)
      .map((r) => ({
        ...r,
        requester: db.getUserById(r.requesterId)!,
        requesterEvent: db.getEventById(r.requesterEventId)!,
        targetEvent: db.getEventById(r.targetEventId)!,
      }))

    const outgoing = allRequests
      .filter((r) => r.requesterId === userId)
      .map((r) => ({
        ...r,
        requester: db.getUserById(r.requesterId)!,
        requesterEvent: db.getEventById(r.requesterEventId)!,
        targetEvent: db.getEventById(r.targetEventId)!,
      }))

    setIncomingRequests(incoming)
    setOutgoingRequests(outgoing)
  }

  const handleAcceptSwap = async (request: SwapRequestWithDetails) => {
    setLoading(true)

    try {
      // Validate both events still exist and are in SWAP_PENDING status
      const requesterEvent = db.getEventById(request.requesterEventId)
      const targetEvent = db.getEventById(request.targetEventId)

      if (!requesterEvent || !targetEvent) {
        alert("One of the events no longer exists")
        setLoading(false)
        return
      }

      if (requesterEvent.status !== "SWAP_PENDING" || targetEvent.status !== "SWAP_PENDING") {
        alert("One of the events is no longer available for swapping")
        setLoading(false)
        return
      }

      // Atomically swap ownership
      db.updateEvent(requesterEvent.id, { userId: targetEvent.userId, status: "BUSY" })
      db.updateEvent(targetEvent.id, { userId: requesterEvent.userId, status: "BUSY" })

      // Mark swap request as completed
      db.updateSwapRequest(request.id, { status: "COMPLETED" })

      loadRequests()
    } catch (err) {
      alert("Failed to complete swap")
    } finally {
      setLoading(false)
    }
  }

  const handleRejectSwap = async (request: SwapRequestWithDetails) => {
    setLoading(true)

    try {
      // Reset events back to SWAPPABLE status
      const requesterEvent = db.getEventById(request.requesterEventId)
      const targetEvent = db.getEventById(request.targetEventId)

      if (requesterEvent) {
        db.updateEvent(requesterEvent.id, { status: "SWAPPABLE" })
      }
      if (targetEvent) {
        db.updateEvent(targetEvent.id, { status: "SWAPPABLE" })
      }

      // Mark swap request as rejected
      db.updateSwapRequest(request.id, { status: "REJECTED" })

      loadRequests()
    } catch (err) {
      alert("Failed to reject swap")
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-600 text-white"
      case "ACCEPTED":
        return "bg-green-600 text-white"
      case "REJECTED":
        return "bg-destructive text-destructive-foreground"
      case "COMPLETED":
        return "bg-blue-600 text-white"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2">Swap Requests</h1>
        <p className="text-muted-foreground">Manage your incoming and outgoing swap requests</p>
      </div>

      <Tabs defaultValue="incoming" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="incoming">
            Incoming ({incomingRequests.filter((r) => r.status === "PENDING").length})
          </TabsTrigger>
          <TabsTrigger value="outgoing">
            Outgoing ({outgoingRequests.filter((r) => r.status === "PENDING").length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="incoming" className="space-y-4">
          {incomingRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <p className="text-center text-muted-foreground">No incoming swap requests</p>
              </CardContent>
            </Card>
          ) : (
            incomingRequests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{request.requester.name} wants to swap</CardTitle>
                      <CardDescription>
                        Request created {new Date(request.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </div>
                    <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-2">They're offering</p>
                      <div className="border border-border rounded-lg p-3 bg-muted/50">
                        <p className="font-medium">{request.requesterEvent.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(request.requesterEvent.startTime).toLocaleString()} -{" "}
                          {new Date(request.requesterEvent.endTime).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-2">You're offering</p>
                      <div className="border border-border rounded-lg p-3 bg-muted/50">
                        <p className="font-medium">{request.targetEvent.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(request.targetEvent.startTime).toLocaleString()} -{" "}
                          {new Date(request.targetEvent.endTime).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {request.status === "PENDING" && (
                    <div className="flex gap-3 justify-end pt-4">
                      <Button variant="outline" onClick={() => handleRejectSwap(request)} disabled={loading}>
                        Reject
                      </Button>
                      <Button onClick={() => handleAcceptSwap(request)} disabled={loading}>
                        {loading ? "Processing..." : "Accept Swap"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="outgoing" className="space-y-4">
          {outgoingRequests.length === 0 ? (
            <Card>
              <CardContent className="py-12">
                <p className="text-center text-muted-foreground">No outgoing swap requests</p>
              </CardContent>
            </Card>
          ) : (
            outgoingRequests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>Swap request to {request.targetEvent.title}</CardTitle>
                      <CardDescription>Sent {new Date(request.createdAt).toLocaleDateString()}</CardDescription>
                    </div>
                    <Badge className={getStatusColor(request.status)}>{request.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-2">You're offering</p>
                      <div className="border border-border rounded-lg p-3 bg-muted/50">
                        <p className="font-medium">{request.requesterEvent.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(request.requesterEvent.startTime).toLocaleString()} -{" "}
                          {new Date(request.requesterEvent.endTime).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-muted-foreground mb-2">You're requesting</p>
                      <div className="border border-border rounded-lg p-3 bg-muted/50">
                        <p className="font-medium">{request.targetEvent.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(request.targetEvent.startTime).toLocaleString()} -{" "}
                          {new Date(request.targetEvent.endTime).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground">
                    {request.status === "PENDING" && "Waiting for response..."}
                    {request.status === "COMPLETED" && "Swap completed successfully!"}
                    {request.status === "REJECTED" && "Request was rejected"}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
