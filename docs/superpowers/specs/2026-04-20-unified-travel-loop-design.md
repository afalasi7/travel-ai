# Unified Travel Loop Design

## Goal

Turn the app into one coherent travel product where users can:

- discover destinations with AI
- generate a first itinerary draft
- keep that trip alive as a saved board they return to and refine

The product should not feel like three separate tools. It should feel like one continuous journey from inspiration to planning to ongoing trip management.

## Scope

This spec defines the next product layer on top of the approved AI Studio-style onboarding direction.

Included:

- bright onboarding entry screen
- destination discovery through chips and freeform prompts
- first-draft itinerary generation
- a saved multi-city trip board
- AI chat attached to the trip board
- lightweight trip tasks and notes so users have a reason to return

Excluded for this sub-project:

- live third-party hotel, restaurant, weather, or flight APIs
- Scanny integration
- collaborative trip editing with multiple users
- offline mode

## Product Thesis

People will only keep using the app if their trip continues to live inside it after the first AI response.

That means the product must combine:

- **Discovery** for people who do not know where to go yet
- **Builder** for people who want an itinerary fast
- **Living Board** for people who need to keep adjusting the trip over time

The saved trip board is the retention layer. Discovery and generation are the front door, but the living board is the thing that makes the app worth reopening.

## User Flow

The core user flow should be:

1. User logs in
2. User sees the bright onboarding screen
3. User either:
   - selects destination chips, or
   - types a travel intent such as `cold places this summer` or `beach trip with friends`
4. AI helps narrow destinations or confirms the chosen ones
5. User confirms duration and trip direction
6. AI generates the first itinerary draft
7. The draft opens as a saved trip board
8. User keeps refining the trip through chat, notes, checklist items, and itinerary edits

This should feel like one flow, not a redirect into an unrelated planner.

## Approaches Considered

### 1. Separate discovery mode, planner mode, and trip board mode

Pros:

- simple mental labels
- easy to reason about in product documents

Cons:

- feels fragmented
- increases navigation complexity
- makes the product feel like three small tools instead of one strong one

### 2. Single unified travel loop

Pros:

- matches how real users plan trips
- strongest retention path
- cleanest experience from onboarding into saved trip management

Cons:

- needs tighter screen transitions and clearer state handling

### 3. Chat-first experience with the board as a secondary output

Pros:

- faster to ship
- leans on the existing AI work already in the repo

Cons:

- lower retention
- the trip artifact feels secondary instead of primary

### Recommendation

Use **Approach 2**.

The app should feel like a single travel planning loop:

- discover
- generate
- save
- refine
- return later

That matches the product direction the user approved and gives the app a more durable reason to exist.

## Screen Architecture

### 1. Onboarding Screen

This is the bright AI Studio-inspired landing surface.

It should include:

- centered hero
- destination chips
- trip duration selector
- freeform prompt input for travel intent
- primary CTA that starts the trip

The onboarding screen should support both known-destination and open-ended discovery behavior without splitting into separate pages.

### 2. Suggestion State

If the user enters a discovery-style prompt, the app should show a small set of AI-recommended destination options before the full itinerary is generated.

This state should feel lightweight, not like a separate results app. It can live inside the onboarding flow or as the next lightweight step.

### 3. Living Trip Board

After trip generation, the main product surface becomes the saved trip board.

It should contain:

- trip summary header
- city-by-city timeline
- quick AI refine input
- saved conversation thread
- trip checklist
- notes and preferences area

The board should be the durable home of the trip.

## Component Plan

The main UI should be organized into focused pieces:

- `OnboardingPage`
  - owns onboarding selections, prompt input, and CTA state
- `DestinationChipGrid`
  - chip selection state and visual treatment
- `TravelIntentInput`
  - freeform prompt for discovery-style requests
- `DurationStepper`
  - duration control
- `TripSuggestionPanel`
  - renders AI-suggested destinations before full generation when needed
- `TripBoardPage`
  - top-level saved trip board container
- `TripBoardHeader`
  - hero summary for the saved trip
- `TimelineBoard`
  - multi-city itinerary rendering
- `TripChecklist`
  - lightweight trip-prep tasks
- `TripNotesPanel`
  - saved preferences and user notes
- `TripRefineBar`
  - quick refinement prompt input tied to the AI chat flow

These components should keep onboarding concerns separate from saved-trip concerns.

## Data Model Direction

The trip should remain the main durable object.

The board should persist:

- selected or suggested destinations
- trip duration
- saved itinerary structure
- chat history
- checklist items
- user notes and preferences

The simplest path is to keep `trips` as the main record and extend its JSON itinerary shape or related tables carefully rather than inventing a parallel persistence model.

For v1, checklist items and notes can live inside the trip payload if that keeps the implementation simpler and does not break existing boundaries.

## AI Behavior

The AI should support three distinct moments inside one flow:

### Discovery

Input:

- user prompt such as `cold places this summer`

Output:

- 3 to 5 destination suggestions with short reasoning

### Draft Generation

Input:

- chosen destinations
- duration
- user preferences

Output:

- first structured multi-city itinerary

### Refinement

Input:

- follow-up commands such as `make day 2 lighter` or `add better beach restaurants`

Output:

- assistant response
- itinerary update
- optional checklist or notes update

The board, not the raw chat transcript, should remain the primary artifact the user sees.

## Error Handling

Key failure cases:

- AI destination suggestions fail
- itinerary generation fails
- saved board load fails
- refinement request fails

In all of these cases:

- keep user-entered inputs intact
- show a calm inline error
- provide retry
- avoid dropping the user into a blank or reset state

## Testing

Verification should cover:

- onboarding supports chips and freeform discovery prompts
- discovery prompts return and render suggested destinations
- trip creation still works for known destinations
- generated itinerary opens as a saved trip board
- checklist and notes render correctly
- chat refinement updates the visible board state
- users can reopen saved trips and continue editing later
- layout remains usable on mobile

## Rollout Plan

This should be built in this order:

1. finish the onboarding clone
2. add freeform discovery input and suggestion state
3. connect onboarding into trip generation
4. turn the saved workspace into the living trip board
5. add checklist and notes retention
6. verify end-to-end, then deploy

## Success Criteria

This design is successful when:

- the user recognizes the onboarding as matching their AI Studio design
- the app supports both destination discovery and known-destination planning
- the generated trip becomes a saved board worth reopening
- the product feels like one connected system instead of separate tools
