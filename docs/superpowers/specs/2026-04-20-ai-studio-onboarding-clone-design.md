# AI Studio Onboarding Clone Design

## Goal

Replace the current first-screen experience with a close visual match of the Google AI Studio app preview the user created.

The target is the **app preview itself**, not the surrounding AI Studio editor UI. The page should feel like a refined luxury-travel onboarding surface: bright, centered, spacious, soft, and minimal.

## Scope

This redesign is limited to the **main onboarding screen** that appears before deeper itinerary editing.

Included:

- Login-adjacent visual direction for the post-auth landing flow
- A full-page onboarding screen with centered hero composition
- Destination selection chips
- Trip duration stepper
- Primary CTA: `Create Your Voyage`
- Visual styling, spacing, typography, and interaction states that closely match the AI Studio preview

Excluded for this sub-project:

- Rebuilding the entire downstream planner workflow
- Integrating Tavily or other live search tools
- Reworking persistence, auth, or API contracts
- Copying the AI Studio editor shell, side panels, or prompt console

## Approaches Considered

### 1. Literal onboarding clone, then handoff to existing planner

Build the first screen as a near-match to the AI Studio preview, then route the user into the existing trip creation / workspace flow once they continue.

Pros:

- Matches the user request directly
- Preserves existing app logic underneath
- Lowest risk path to a correct visual result

Cons:

- The transition from onboarding to deeper planner screens may feel stylistically inconsistent until the later screens are redesigned

### 2. Restyle the whole app at once to the AI Studio visual language

Use the AI Studio preview as the design system for dashboard, onboarding, and workspace in one pass.

Pros:

- Strong consistency
- Cleaner final product direction

Cons:

- Bigger scope than the current correction
- Higher risk of breaking working flows while redesigning too much at once

### 3. Keep the current planner shell and only borrow visual tokens

Retain the split planner structure and simply apply the white/purple/luxury style.

Pros:

- Minimal flow changes

Cons:

- Does not satisfy the request to “copy it”
- Still feels structurally different from the AI Studio app preview

### Recommendation

Use **Approach 1**.

The correct move is to rebuild the onboarding screen as a close visual clone first, then connect it to the existing app flow. That solves the immediate mismatch without forcing a full product redesign in the same pass.

## Visual Design

The onboarding page should use a **single bright canvas** with most content centered horizontally. The overall feel should be high-end and quiet rather than flashy.

Core composition:

- Very light background with subtle depth, not a dark shell
- Small purple rounded-square icon above the hero copy
- Oversized centered headline:
  - `Where should we take you next?`
- Centered secondary text beneath it
- Two-row destination chip grid with rounded white pills and soft borders
- Duration selector centered below the chips
- Muted grey primary CTA below the duration selector

Typography:

- Strong modern sans-serif
- Large, tight, bold hero type
- Soft slate secondary text
- Small uppercase section labels for controls like trip duration

Color direction:

- Background: warm white / very pale grey
- Primary accent: medium purple
- Text: deep navy/slate
- Secondary text: cool grey-blue
- Controls: white with light grey borders and shadows
- CTA: soft grey with white text

## UX Behavior

The onboarding page should feel like a guided starting point rather than a dense planner.

Interaction model:

- Users can select up to 3 destinations
- Users can adjust duration with `-` and `+`
- `Create Your Voyage` stays visually disabled or muted until the minimum required selections exist
- Clicking the CTA creates or initializes the trip and moves the user into the next stage

The page should avoid exposing chat history, trip metadata panels, or technical identifiers at this stage.

## Information Architecture

The first authenticated screen should become:

1. Onboarding clone screen
2. User selects destinations and duration
3. User presses `Create Your Voyage`
4. App hands off to deeper planner flow

This means the onboarding experience acts as the real product entry point, not a side preview route.

## Component Plan

Create or refactor toward these focused units:

- `OnboardingPage`
  - owns selected destinations, duration, and CTA state
- `DestinationChipGrid`
  - presentational chip list with selected state
- `DurationStepper`
  - isolated increment/decrement control
- `OnboardingHero`
  - icon, headline, subtitle
- `OnboardingLayout`
  - spacing and page shell

These components should be visually focused and not mixed with deeper planner concerns.

## Data Flow

The onboarding screen can start with static destination options that match the AI Studio preview:

- Zurich
- Paris
- Tokyo
- Dubai
- New York
- Maldives
- Lake Como
- Cape Town

When the user continues:

- Selected destinations become the initial destination summary / itinerary seed
- Duration becomes initial trip length metadata
- Existing backend trip creation can be reused where possible

The onboarding screen should not require API changes to render.

## Error Handling

The onboarding screen should remain calm even when the backend is unavailable.

States:

- Loading state if initial trip creation is in progress
- Friendly inline error if trip creation fails
- Disabled CTA while required choices are missing

Do not expose raw stack traces, IDs, or internal debugging UI on the user-facing page.

## Testing

Verification for this sub-project should cover:

- The onboarding page renders the hero, chips, duration selector, and CTA
- Users can select and deselect destinations
- The selection cap of 3 is enforced
- Duration stepper updates visible duration
- CTA enablement reflects required selections
- Creating a voyage routes into the existing trip flow correctly
- Layout remains usable on mobile widths

## Implementation Notes

- Reuse existing trip creation logic where possible instead of inventing a second persistence path
- Keep the existing planner/workspace intact underneath the onboarding handoff
- Remove the incorrect “AI Studio editor shell” styling from the main intended user path
- The temporary preview route can remain only if it helps iterative visual QA, but it should not be the primary product entry point

## Success Criteria

This redesign is successful when:

- The first authenticated screen clearly matches the visual structure of the AI Studio app preview
- The user recognizes it as “the website I made with Google AI Studio”
- The onboarding flow still connects into the working trip system without breaking auth or trip persistence
