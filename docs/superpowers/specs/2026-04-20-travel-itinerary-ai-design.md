# Travel Itinerary AI Design

Date: 2026-04-20
Status: Draft for review

## 1. Goal

Build a minimal but real web application where authenticated users can create, save, reopen, and update personalized travel itineraries with AI assistance.

The first version should prioritize end-to-end functionality over visual polish. The product should still have a clean, modern structure, but design ambition should not compromise correctness, auth, persistence, or the AI planning loop.

## 2. Product Summary

The product is a logged-in AI travel planner for regular users.

Each user can:

- Create a trip
- Chat with an AI assistant to shape the trip
- Generate a first itinerary draft
- Refine the itinerary through follow-up chat
- Save the itinerary and return later
- Create multiple trips over time

The saved trip experience must preserve both:

- A structured itinerary that the UI renders and edits
- The related chat history that explains how the trip was created and refined

## 3. Confirmed Product Decisions

### 3.1 Account Model

- Regular users only in v1
- Supabase Auth will manage sign up, sign in, sign out, and password reset
- Each user's data must be isolated with Row Level Security

### 3.2 AI Provider

- AI provider: OpenRouter
- Cost policy: free models only until further notice
- Default model strategy for v1: `openrouter/free`
- The implementation should keep the model selection abstract enough to swap to a pinned free model later without major refactoring

### 3.3 Planning UX

- Product shell: Hybrid Canvas
- Primary planning surface: Timeline Board
- Trip start flow in v1: user already knows the destination
- AI interaction pattern: guided questions first, then first draft generation, then iterative chat refinement

### 3.4 Trip Scope

- Multi-city trips supported from day one
- v1 limit: 2 to 3 cities per trip
- Data model should be expandable later to support more cities without redesigning the core schema

### 3.5 Itinerary Detail Level

Each trip should be able to include:

- Cities and date ranges
- Day-by-day activities
- Notes
- Budget guidance
- Hotel or area suggestions
- Restaurant suggestions
- Transport suggestions between cities

### 3.6 Flights

- Flights are not searched directly inside the planner in v1
- The planner should expose a `Get Flights` action
- That action opens `Scanny` in a new tab
- If possible, trip context should be passed to Scanny so the handoff feels intentional

## 4. User Experience

### 4.1 Main Flow

1. User signs up or signs in
2. User lands on a dashboard of saved trips
3. User creates a new trip
4. User enters basic trip inputs in the left panel
5. AI asks targeted follow-up questions in chat
6. AI generates a first structured itinerary draft
7. Timeline Board renders the trip in the center panel
8. User refines the trip through chat and lightweight direct edits
9. Trip changes are saved so the user can reopen the trip later

### 4.2 Workspace Layout

The core workspace should contain three areas:

- Left panel: trip setup fields and trip metadata
- Center panel: editable Timeline Board showing the itinerary
- Chat panel: AI conversation used to generate and refine the trip

The structured itinerary is the main rendered output. Chat supports it, but the center timeline is the primary product artifact.

### 4.3 Saved Trip Behavior

When a user reopens a trip, they should see:

- The latest saved structured itinerary
- The related chat history
- The ability to continue refining the same trip

## 5. Functional Requirements

### 5.1 Authentication

The app must support:

- User registration
- User login
- User logout
- Password reset
- Protected routes for trip data

### 5.2 Trip Management

The app must support:

- Create trip
- List trips for current user
- Open a trip
- Update a trip
- Persist itinerary structure and chat history together

### 5.3 AI Planning

The app must support:

- Accepting initial trip basics
- Asking targeted follow-up questions
- Generating a first itinerary draft
- Refining an existing itinerary through subsequent chat turns
- Converting AI responses into updates to the structured itinerary

### 5.4 Flight Handoff

The app must support:

- Displaying a `Get Flights` action for relevant trips
- Opening Scanny in a new tab
- Passing route or trip context when technically possible

## 6. Data Model

The exact schema can evolve during planning, but the product should be built around these core entities:

- `profiles`
- `trips`
- `trip_cities`
- `trip_days`
- `day_items`
- `chat_messages`

### 6.1 Proposed Responsibilities

- `profiles`: user profile data linked to auth users
- `trips`: one record per trip, owned by one user
- `trip_cities`: ordered cities within a trip
- `trip_days`: ordered day entries for a trip and city
- `day_items`: itinerary items such as activities, meals, hotel suggestions, transport notes, and budget notes
- `chat_messages`: saved user and assistant messages tied to a trip

### 6.2 Ownership and Security

- Every trip-linked record must be owned by a single authenticated user
- RLS must ensure users only read and write their own rows
- No authorization decisions should rely on editable user metadata

## 7. System Architecture

### 7.1 Frontend Responsibilities

- Auth screens
- Dashboard of trips
- Trip creation flow
- Hybrid Canvas workspace
- Timeline rendering
- Chat interface
- Loading, error, and empty states

### 7.2 Backend Responsibilities

- Secure trip CRUD
- Server-side AI orchestration
- Prompt assembly from trip context plus chat history
- OpenRouter calls using server-side secrets
- Persisting assistant messages and structured itinerary updates
- Generating Scanny handoff URLs or payloads

### 7.3 AI Boundary

The server should be the only layer that talks to OpenRouter. The frontend should never receive the OpenRouter key.

The AI orchestration layer should:

1. Read the current trip state
2. Read recent chat history
3. Add current user input
4. Call `openrouter/free`
5. Return assistant output
6. Persist both the message and any accepted itinerary changes

## 8. Reliability and Error Handling

The app must not be happy-path only.

Every important async action needs visible states:

- Auth loading and auth errors
- Trip creation loading and errors
- Chat request loading and errors
- Itinerary generation loading and errors
- Save/update confirmation and failure states

If an AI request fails:

- The user’s last message must remain visible
- The existing itinerary must remain intact
- The UI should offer a retry path

## 9. Testing Scope for v1

Before calling the product ready, verify these end-to-end flows:

1. Sign up, sign in, sign out, and password reset
2. Create a new trip and save it
3. Generate an itinerary from AI prompts
4. Refine the itinerary through chat
5. Reopen an existing trip later and continue editing
6. Trigger `Get Flights` and confirm the Scanny handoff opens correctly

## 10. Out of Scope for v1

These should not block the first implementation:

- Direct flight booking
- Live hotel pricing APIs
- Live restaurant or transport APIs
- Advanced admin roles
- Unlimited multi-city planning
- Heavy visual generative UI with destination imagery as a required dependency

## 11. Phase 2 Expansion Path

Once v1 is working end-to-end, likely next improvements are:

- Richer generative UI inside the timeline
- Destination cards and imagery
- Better structured editing controls
- More advanced Scanny context passing
- Pinned free-model evaluation instead of generic free routing
- Expanded multi-city limits

## 12. Implementation Principles

- End-to-end functionality before visual polish
- Keep the architecture small and clear
- Preserve a clean boundary between structured itinerary data and chat history
- Keep secrets server-side
- Design the schema for ownership and future growth
- Prefer a system that is easy to verify over one that is flashy too early

