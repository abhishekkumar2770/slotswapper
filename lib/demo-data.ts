import { db } from "./db"

export function generateDemoData() {
  // Check if demo data already exists
  if (typeof window !== "undefined" && localStorage.getItem("slotswapper_demo_generated")) {
    return
  }

  // Create demo users
  const user1 = db.createUser("alice@example.com", "password123", "Alice Johnson")
  const user2 = db.createUser("bob@example.com", "password123", "Bob Smith")
  const user3 = db.createUser("charlie@example.com", "password123", "Charlie Brown")

  // Create demo events for user1
  const now = new Date()
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000)
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)

  // Alice's events
  db.createEvent(
    user1.id,
    "Team Standup",
    new Date(tomorrow.setHours(9, 0, 0, 0)).toISOString(),
    new Date(tomorrow.setHours(9, 30, 0, 0)).toISOString(),
  )

  db.createEvent(
    user1.id,
    "Project Review",
    new Date(tomorrow.setHours(14, 0, 0, 0)).toISOString(),
    new Date(tomorrow.setHours(15, 0, 0, 0)).toISOString(),
  )

  // Bob's events (some swappable)
  const bobEvent1 = db.createEvent(
    user2.id,
    "Client Call",
    new Date(tomorrow.setHours(10, 0, 0, 0)).toISOString(),
    new Date(tomorrow.setHours(11, 0, 0, 0)).toISOString(),
  )
  db.updateEvent(bobEvent1.id, { status: "SWAPPABLE" })

  const bobEvent2 = db.createEvent(
    user2.id,
    "Design Workshop",
    new Date(nextWeek.setHours(13, 0, 0, 0)).toISOString(),
    new Date(nextWeek.setHours(14, 30, 0, 0)).toISOString(),
  )
  db.updateEvent(bobEvent2.id, { status: "SWAPPABLE" })

  // Charlie's events
  const charlieEvent1 = db.createEvent(
    user3.id,
    "1:1 Meeting",
    new Date(tomorrow.setHours(11, 0, 0, 0)).toISOString(),
    new Date(tomorrow.setHours(11, 30, 0, 0)).toISOString(),
  )
  db.updateEvent(charlieEvent1.id, { status: "SWAPPABLE" })

  if (typeof window !== "undefined") {
    localStorage.setItem("slotswapper_demo_generated", "true")
  }
}
