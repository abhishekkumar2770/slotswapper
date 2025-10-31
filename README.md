# SlotSwapper

A peer-to-peer time-slot scheduling application that allows users to manage their busy schedules and swap time slots with other users.

## Project Overview

SlotSwapper is a full-stack Next.js application designed to solve the problem of scheduling conflicts. Instead of being stuck with a busy time slot, users can mark their events as "swappable" and browse other users' available slots in the marketplace. When they find a slot they like, they can initiate a swap request. The target user can then accept or reject the request, and if accepted, both events are atomically exchanged.

### Key Features

- **User Authentication**: Secure sign-up and login with JWT-based tokens
- **Event Management**: Create, view, and manage your personal events
- **Event Status Tracking**: Mark events as BUSY (personal), SWAPPABLE (available for swap), or SWAP_PENDING (swap in progress)
- **Marketplace**: Browse all swappable events from other users
- **Swap Requests**: Initiate swap requests by selecting one of your own events to exchange
- **Request Management**: Accept, reject, or view incoming and outgoing swap requests
- **Atomic Swaps**: Ensure swap operations are completed safely and transactionally
- **Demo Accounts**: Pre-loaded test accounts for easy exploration

### Design Choices

1. **In-Memory Database with localStorage**: Since no backend server was used, data is stored in-memory with localStorage persistence for the browser session.
2. **Client-Side Authentication**: JWT-based tokens (Base64 encoded) stored in localStorage for maintaining user sessions.
3. **Event Status Machine**: Events have three states (BUSY, SWAPPABLE, SWAP_PENDING) to ensure atomic swap operations.
4. **React Context API**: Used for global auth state management across the application.
5. **shadcn/ui**: Built with Tailwind CSS and shadcn components for a polished, modern UI.
6. **Next.js App Router**: Utilized for client-side routing and protected pages.

## Setup and Installation

### Prerequisites

- Node.js 18+ installed
- npm or pnpm package manager

### Installation Steps

1. **Clone or download the project**
   \`\`\`bash
   git clone <repository-url>
   cd slotswapper
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install/npm install --force

3. **Set up environment variables** (optional)
   - Create a `.env.local` file in the root directory
   - Note: This project runs entirely client-side, so environment variables are not required

4. **Run the development server**
   \`\`\`bash
   npm run dev


5. **Open in browser**
   - Navigate to `http://localhost:3000`
   - You'll be redirected to the login page

### Quick Start with Demo Accounts

The application includes three pre-loaded demo accounts for testing:

- **Alice**: email: `alice@example.com` | password: `password123`
- **Bob**: email: `bob@example.com` | password: `password123`
- **Charlie**: email: `charlie@example.com` | password: `password123`

On the login page, you can click the quick login buttons for any of these accounts.

## API Endpoints / Client-Side Functions

Since this is a client-side application, all operations are performed through client-side functions. Here's a reference:

### Authentication (`lib/auth.ts`)

| Function | Purpose |
|----------|---------|
| `createToken(user)` | Generate a JWT token for a user |
| `verifyToken(token)` | Verify and decode a JWT token |
| `getTokenFromStorage()` | Retrieve the stored auth token from localStorage |
| `setTokenInStorage(token)` | Store an auth token in localStorage |
| `clearTokenFromStorage()` | Remove the auth token from localStorage |

### Database Operations (`lib/db.ts`)

#### User Operations
| Function | Purpose |
|----------|---------|
| `db.createUser(email, password, name)` | Create a new user account |
| `db.getUserByEmail(email)` | Retrieve a user by email (used for login) |
| `db.getUserById(id)` | Retrieve a user by ID |

#### Event Operations
| Function | Purpose |
|----------|---------|
| `db.createEvent(userId, title, startTime, endTime)` | Create a new event for a user |
| `db.getEventsByUserId(userId)` | Get all events for a specific user |
| `db.getEventById(id)` | Retrieve a specific event by ID |
| `db.updateEvent(id, updates)` | Update event properties (e.g., change status) |
| `db.getAllSwappableEvents()` | Get all events marked as SWAPPABLE |

#### Swap Request Operations
| Function | Purpose |
|----------|---------|
| `db.createSwapRequest(requesterId, targetUserId, requesterEventId, targetEventId)` | Create a new swap request |
| `db.getSwapRequestsByUserId(userId)` | Get all swap requests for a user (incoming/outgoing) |
| `db.getSwapRequestById(id)` | Retrieve a specific swap request |
| `db.updateSwapRequest(id, updates)` | Update swap request status (PENDING, ACCEPTED, REJECTED, COMPLETED) |

### Data Models

\`\`\`typescript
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
\`\`\`

## Application Routes

| Route | Description |
|-------|-------------|
| `/` | Home page (redirects to dashboard if logged in, login if not) |
| `/login` | User login page with demo account buttons |
| `/signup` | User registration page |
| `/dashboard` | Main dashboard showing user's events (protected) |
| `/marketplace` | Browse swappable events from other users (protected) |
| `/requests` | Manage incoming and outgoing swap requests (protected) |

## Assumptions

1. **Single User Per Session**: Only one user can be logged in per browser session at a time
2. **No Real Backend**: All data is stored in browser localStorage and will be lost if cleared
3. **Email Uniqueness**: Email addresses are assumed to be unique during user creation
4. **Time Validation**: Users are responsible for creating valid event times (no overlap validation on client)
5. **No User Roles**: All users have the same permissions; no admin functionality
6. **Synchronous Swaps**: Swap requests are processed immediately and atomically

## Challenges and Solutions

### Challenge 1: Login Race Condition
**Problem**: Users had to double-click or refresh the page for login to work properly.

**Solution**: Fixed by adding an event listener for localStorage changes and ensuring auth context updates immediately when login occurs. Added a small delay before navigation to ensure state propagation.

### Challenge 2: In-Memory Data Persistence
**Problem**: How to persist data without a backend database?

**Solution**: Used browser localStorage to automatically save all data whenever changes occur. Data is loaded from storage on app initialization.

### Challenge 3: Atomic Swap Operations
**Problem**: Ensuring that swap operations complete successfully even if the user closes the browser mid-operation.

**Solution**: Used a status field on both events and swap requests to track operation state. Events transition through BUSY → SWAPPABLE → SWAP_PENDING → (back to status after swap completes or fails).

### Challenge 4: Real-Time State Synchronization
**Problem**: Data changes in one component don't immediately reflect in others.

**Solution**: Used React Context API with event listeners for localStorage changes, allowing all components to stay synchronized.

### Challenge 5: Protected Routes
**Problem**: Users shouldn't be able to access dashboard/marketplace/requests without authentication.

**Solution**: Implemented AuthProvider that checks for valid tokens on component mount and redirects unauthenticated users to the login page.

## Technology Stack

- **Framework**: Next.js 16 (App Router)
- **UI Library**: React 19 with shadcn/ui
- **Styling**: Tailwind CSS v4
- **State Management**: React Context API with Hooks
- **Authentication**: JWT tokens (Base64 encoded)
- **Data Storage**: Browser localStorage
- **Language**: TypeScript
- **Deployment**: Can be deployed to Vercel

## Future Enhancements

- Backend database integration (Supabase, PostgreSQL, etc.)
- Real-time notifications using WebSockets
- User profiles with availability preferences
- Calendar view for better event visualization
- Recurring events support
- Email notifications
- Admin dashboard for moderation
- Unit and integration tests

## License

This project was created as a technical challenge solution.

## Support

For issues or questions, please refer to the project files or contact the developer.
