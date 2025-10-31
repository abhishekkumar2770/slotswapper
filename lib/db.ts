// In-memory database with localStorage persistence
interface User {
  id: string
  email: string
  password: string
  name: string
  createdAt: string
}

interface Event {
  id: string
  userId: string
  title: string
  startTime: string
  endTime: string
  status: "BUSY" | "SWAPPABLE" | "SWAP_PENDING"
  createdAt: string
}

interface SwapRequest {
  id: string
  requesterId: string
  targetUserId: string
  requesterEventId: string
  targetEventId: string
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "COMPLETED"
  createdAt: string
}

class Database {
  private users: Map<string, User> = new Map()
  private events: Map<string, Event> = new Map()
  private swapRequests: Map<string, SwapRequest> = new Map()

  constructor() {
    this.loadFromStorage()
  }

  private loadFromStorage() {
    if (typeof window !== "undefined") {
      const usersData = localStorage.getItem("slotswapper_users")
      const eventsData = localStorage.getItem("slotswapper_events")
      const swapRequestsData = localStorage.getItem("slotswapper_swaps")

      if (usersData) this.users = new Map(JSON.parse(usersData))
      if (eventsData) this.events = new Map(JSON.parse(eventsData))
      if (swapRequestsData) this.swapRequests = new Map(JSON.parse(swapRequestsData))
    }
  }

  private saveToStorage() {
    if (typeof window !== "undefined") {
      localStorage.setItem("slotswapper_users", JSON.stringify(Array.from(this.users)))
      localStorage.setItem("slotswapper_events", JSON.stringify(Array.from(this.events)))
      localStorage.setItem("slotswapper_swaps", JSON.stringify(Array.from(this.swapRequests)))
    }
  }

  // User methods
  createUser(email: string, password: string, name: string): User {
    const id = Math.random().toString(36).substr(2, 9)
    const user: User = { id, email, password, name, createdAt: new Date().toISOString() }
    this.users.set(id, user)
    this.saveToStorage()
    return user
  }

  getUserByEmail(email: string): User | undefined {
    return Array.from(this.users.values()).find((u) => u.email === email)
  }

  getUserById(id: string): User | undefined {
    return this.users.get(id)
  }

  // Event methods
  createEvent(userId: string, title: string, startTime: string, endTime: string): Event {
    const id = Math.random().toString(36).substr(2, 9)
    const event: Event = {
      id,
      userId,
      title,
      startTime,
      endTime,
      status: "BUSY",
      createdAt: new Date().toISOString(),
    }
    this.events.set(id, event)
    this.saveToStorage()
    return event
  }

  getEventsByUserId(userId: string): Event[] {
    return Array.from(this.events.values()).filter((e) => e.userId === userId)
  }

  getEventById(id: string): Event | undefined {
    return this.events.get(id)
  }

  updateEvent(id: string, updates: Partial<Event>): Event | undefined {
    const event = this.events.get(id)
    if (event) {
      const updated = { ...event, ...updates }
      this.events.set(id, updated)
      this.saveToStorage()
      return updated
    }
    return undefined
  }

  // Swap request methods
  createSwapRequest(
    requesterId: string,
    targetUserId: string,
    requesterEventId: string,
    targetEventId: string,
  ): SwapRequest {
    const id = Math.random().toString(36).substr(2, 9)
    const swapRequest: SwapRequest = {
      id,
      requesterId,
      targetUserId,
      requesterEventId,
      targetEventId,
      status: "PENDING",
      createdAt: new Date().toISOString(),
    }
    this.swapRequests.set(id, swapRequest)
    this.saveToStorage()
    return swapRequest
  }

  getSwapRequestsByUserId(userId: string): SwapRequest[] {
    return Array.from(this.swapRequests.values()).filter((s) => s.targetUserId === userId || s.requesterId === userId)
  }

  getSwapRequestById(id: string): SwapRequest | undefined {
    return this.swapRequests.get(id)
  }

  updateSwapRequest(id: string, updates: Partial<SwapRequest>): SwapRequest | undefined {
    const swapRequest = this.swapRequests.get(id)
    if (swapRequest) {
      const updated = { ...swapRequest, ...updates }
      this.swapRequests.set(id, updated)
      this.saveToStorage()
      return updated
    }
    return undefined
  }

  getAllSwappableEvents(): Event[] {
    return Array.from(this.events.values()).filter((e) => e.status === "SWAPPABLE")
  }
}

export const db = new Database()
export type { User, Event, SwapRequest }
