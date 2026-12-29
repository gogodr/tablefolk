# Tablefolk

A friendly place to catalog board games, share selected games with a group, and draw a game for the number of people at game night.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)](https://nextjs.org/)
[![Fastify](https://img.shields.io/badge/Fastify-5-black.svg)](https://fastify.dev/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748.svg)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-336791.svg)](https://www.postgresql.org/)

---

## 📑 Quick Navigation

- [📊 Personal Dashboard & Next Gathering Hero](#-personal-dashboard--next-gathering-hero)
- [📦 Expansion Sharing & Box Management](#-expansion-sharing--granular-box-management)
- [⭐ BGG Rating, Geek Rank & "Best at" Badges](#-bgg-rating-geek-rank--community-best-at-badges)
- [🍱 Evening Session Menu Planner](#-evening-session-menu-planner--anti-fatigue-engine)
  - [🧠 Hierarchy & Anti-Fatigue Rules](#-hierarchy--anti-fatigue-engine) · [📌 Pinned Games (Must-Play Anchors)](#-pinned-games-must-play-anchors) · [☕ Dynamic Setup & Transition Buffers](#-dynamic-setup--intermission-buffers) · [🗳️ 3 Menu Options & 12 Archetype Recipes](#️-3-contrasting-menu-options--12-archetype-recipes-anti-paralysis) · [🎲 Contributor Toggles & Live Archetype Badges](#-contributor-toggles--live-archetype-badges)
- [📅 Global Events Calendar](#-global-events-calendar)
- [📜 Completed Session Timeline & Recap Share](#-completed-session-timeline--recap-share)
- [🌐 Full Multilingual Support (i18n)](#-full-multilingual-support-i18n)
- [👥 Redesigned Groups Experience](#-redesigned-groups-experience)
- [🗺️ How It Works](#how-it-works) · [✨ Key Features](#key-features)
- [📦 Local Setup](#local-setup)
  - [🐳 Docker Compose](#docker-compose) · [💻 Without Docker](#without-docker) · [🧪 Checks](#checks)
- [🚀 Deployment](#vercel) · [🎯 Future Roadmap](#️-future-roadmap--priorities)

---

## What is here

- `apps/web`: Next.js 16 app with design tokens, meeple illustrations, events room, session planner, and collection sync.
- `apps/api`: Fastify 5 API, Prisma schema, BGG sync, event RSVPs, weighted picker, dynamic buffer scheduler, and invitations.
- `packages/contracts`: shared input schemas, response types, and domain interfaces.
- `docs/designs/board-game-group-picker.md`: approved product and technical design.

The group collection shows each BGG game once and lists all members who share it. A game stays available while at least one member shares it. Expansions are independent choices. BGG is called only when searching for or syncing a collection; normal use reads the app database.

---

## 📊 Personal Dashboard & Next Gathering Hero

The personal dashboard (`/dashboard`) serves as your central command center across all your board game circles:

* **Next Gathering Hero Card:** Instantly spotlights your nearest scheduled game night across all groups with a live countdown, location, host info, total attendee headcount, and 1-click RSVP status toggling.
* **Official Pick & Lineup Preview:** If the host has already locked the session lineup, the hero card features the chosen game's cover art, player range, and estimated playtime upfront.
* **Weekly Voting Points Bank:** Real-time balance of your "Want-to-Play" points with weekly reload countdown (+3 points on Mondays up to a max cap of 5 in hand).
* **Quick Draw Launcher:** Spin for a game pick or multi-game menu immediately from your dashboard with automatic group collection selection.
* **Active Groups & Upcoming Events Feed:** Direct quick-links to your groups with member counts and upcoming event timelines.

---

## 📦 Expansion Sharing & Granular Box Management

Managing physical tabletop boxes and expansions across multiple groups is frictionless and precise:

* **Cascaded Expansion Sharing:** When sharing a base game (e.g. *Catan* or *Gloomhaven*) with a group, all expansions **in your personal possession** are automatically shared by default. Group members immediately see the full playable set with its expanded player count without having to hunt down individual boxes.
* **Granular Per-Group Checkboxes in Modal:** Inside the Share Inspector, each shared group reveals individual checkboxes for attached expansions:
  * ☑️ *The Settlers of Catan: 5-6 Player Extension (up to 6p)*
  * ☑️ *Edición Mallorca*
  * ⬜ *Scenarios: Santa Claus*
  * Unchecking a box removes only that specific expansion from that group, while keeping the base game and other expansions active.
* **Intelligent Sub-Expansion Grouping in "All Boxes" View:** In `📄 All boxes` view mode, expansions are no longer scattered across the alphabet. Every owned expansion appears **immediately underneath its parent base game** with a visual connector banner (`↳ Catan`) and border accent, each retaining its independent `Share` and `Manage` controls.
* **Clean Card Titles (Option A):** Game card headings display clean, short titles (e.g. `Catan`, `Gloomhaven`) while attached expansions are showcased in a dedicated, stylish purple box at the bottom (`📦 Included expansions (5)...`) with individual expansion names and player-count boosts.

---

## ⭐ BGG Rating, Geek Rank & Community "Best at" Badges

Tablefolk enriches each game with critical consensus data from BoardGameGeek:

* **BGG Average Rating & Overall Rank:** Visual badges display the official BGG score (e.g. `★ 8.4`) and global board game rank (`🏆 #15`).
* **Community "Best at X" Badge:** Parsed directly from the BGG `suggested_numplayers` poll (e.g. `⭐ Best at 4`, `⭐ Best at 3–4`), highlighting the optimal headcount recommended by tabletop veterans.
* **Gentle Background Auto-Enrichment:** On visit, Tablefolk runs a throttled, silent background sync that enriches missing metadata or refreshes titles older than 7 days.
* **1-Click Modal Refresh:** A dedicated refresh button in the Game Detail Modal allows instant on-demand updates directly from BGG XML API.

---

## 🍱 Evening Session Menu Planner & Anti-Fatigue Engine

Tablefolk includes an intelligent multi-game session orchestrator designed to plan a balanced 2 to 5-hour tabletop evening without cognitive burn. It structures the night into a satisfying narrative arc:

```mermaid
flowchart TD
    subgraph Inputs["1. Gathering Inputs"]
        A["👥 Headcount (RSVPs + Guests)"]
        B["⏱️ Total Gathering Duration (2h - 5h)"]
        C["🛡️ Allow Heavy Game (Checkbox)"]
    end

    subgraph PickerEngine["2. Smart Selection Engine"]
        D["🎯 Main Event (Anchor Game)\nPriority: Substantial titles >= 45m or Weight >= 2.0"]
        E["☕ Dynamic Setup & Transition Buffer\n15m - 30m scaled by BGG complexity & duration"]
        F["🍕 Warm-up (Optional)\nStrictly <= 35m, Weight <= 2.2, lighter & shorter than Main"]
        G["☕ Cooldown (Optional)\nStrictly <= 45m, anti-fatigue relaxed closer"]
    end

    subgraph Outputs["3. Result & Persistence"]
        H["✨ Tonight's Lineup Menu\nAccurate playtimes + transition buffers"]
        I["📌 Lock as Official Event Lineup\n(Publishes to attendees with rules videos)"]
        J["📋 1-Click WhatsApp / Discord Share\n(Formatted with emojis & times)"]
    end

    Inputs --> PickerEngine
    D --> E
    E --> F
    E --> G
    PickerEngine --> Outputs
    H --> I
    H --> J
```

---

### 🧠 Hierarchy & Anti-Fatigue Rules

To prevent unbalanced sessions (e.g., an intense 60-minute cooperative game being suggested as a "Warm-up" before a 30-minute party game), the engine enforces strict structural rules:

> ⚡ **Session Architecture Rules:**
> - **🎯 Main Event (Anchor Game):** In sessions $\ge 90$ min, substantial games ($\ge 45$ min or weight $\ge 2.0$) take absolute priority as the centerpiece.
> - **🍕 Warm-up:** Strictly capped at $\le 35$ min and weight $\le 2.2$ (Light). It must always be shorter and lighter than the Main Game ($duration \le mainDuration$ and $weight \le mainWeight$).
> - **☕ Cooldown:** Capped at $\le 45$ min. If the Main Game was Heavy ($weight > 3.2$), the Cooldown is strictly restricted to light games ($weight \le 2.0$) to prevent brain burn.
> - **🛡️ Anti-Fatigue Limit:** Never more than **1 Heavy game** per session, and a maximum of **3 games** total per gathering.
> - **📦 Modular Expansion Selection & Dynamic Weight:** Standalone expansions (e.g. *Rising Sun: Daimyo Box*, *Survive 5-6 Player Mini Expansion*) are excluded as independent picks. Instead, the session planner evaluates playable variants: **Vanilla (base game only)** vs. **Base + Specific Expansions**.
>   - **Player Extensions (e.g. 5-6p):** Mandatory when table headcount exceeds the base game limit; automatically omitted when headcount fits vanilla to prevent unnecessary components.
>   - **Content & Gameplay Expansions:** Evaluated dynamically against the session recipe. Playing with expansions computes **effective complexity weight** ($\max(baseWeight, expWeight)$), **adjusted playtime** ($baseTime + \sum expTime$), and surfaces **added mechanics** (e.g. *Catan* + *Cities & Knights* elevates weight from 2.3 to 3.1, adding *Hand Management* and scaling setup buffers from 20m to 25m).

---

### 📌 Pinned Games (Must-Play Anchors)

Have a game the table *must* play tonight (e.g., finishing a half-completed *Exit* box first, or locking *Scooby-Doo* for a themed movie night)? You can optionally pin **1 or more games** when scheduling an event, inside the Event Room, or in a quick Group Game Night session:

* **Three Flexible Sources:**
  * **Group Catalog:** Pick directly from any game shared in the group.
  * **Search BGG (Out of Catalog):** Search BoardGameGeek and import metadata/cover art for the session without adding the title to any personal collection or group shelf.
  * **Manual Entry:** Enter a custom name and estimated duration (e.g., *"Finish Exit: The Cabin — 40m"*), stored directly as JSON in the event/lineup.
* **Per-Game Order & Carrier:** Choose whether each pinned game runs **1st (Start with this)**, as the **Main Game**, or **Flexible**, and optionally note who is bringing it (`🎒`).
* **Smart Remainder Filling:** Both the **Single Session Lineup** and all **3 Menu Trio options** include every pinned game, subtract their playtime and transition buffers from `totalMinutes`, and fill the remaining time with eligible group catalog titles.
* **Non-Blocking Soft Warnings:** If a pinned game's player range doesn't match the event headcount or pushes total duration over the target, Tablefolk surfaces a clear warning without ever blocking the plan.

---

### ☕ Dynamic Setup & Intermission Buffers

Real board game nights require downtime between boxes: packing up the previous game, setting up modular boards, dealing cards, grabbing snacks, and teaching rules. Tablefolk dynamically scales this buffer before each upcoming title:

| Category | BGG Criteria | Real Tabletop Overhead | UI Badge & Reason |
| :--- | :--- | :--- | :--- |
| 🔴 **Heavy / Epic** | Weight $\ge 3.2$ or Duration $\ge 90$m | Miniatures, multi-boards, draft screens & full rules teach (*Rising Sun*, *Brass*, *Scythe*) | `☕ 30m Setup & Rules Teach (Heavy game)` |
| 🟡 **Medium-Heavy** | Weight $\ge 2.6$ or Duration $\ge 70$m | Board setup & rules refresh (*Wingspan*, *Clank!*, *Catan* 5-6p) | `☕ 25m Table Setup & Rules Overview` |
| 🟢 **Medium Standard** | Weight $\ge 2.0$ or Duration $\ge 45$m | Standard board placement & shuffling (*WoW: Lich King*, *Ticket to Ride*) | `☕ 20m Intermission & Board Setup` |
| 🍕 **Light / Filler** | Weight $< 2.0$ and Duration $< 45$m | Fast deck shuffle, snack break & quick rules (*Avalon*, *Sushi Go!*) | `☕ 15m Quick Reset & Snack buffer` |

---

### 🗳️ 3 Contrasting Menu Options & 12 Archetype Recipes (Anti-Paralysis)

To eliminate the classic *"What should we play? I don't care, you pick"* paralysis, Tablefolk generates **3 contrasting multi-game menus** simultaneously. Rather than repeating a static template, the planner samples from a rich library of **12 dynamic tabletop recipes** across 7 macro-categories:

| Macro Category | Archetype Recipe | Style Badge | Table Focus & BGG Criteria |
| :--- | :--- | :--- | :--- |
| 🔴 **Heavy** | **Brain Burners & Heavy Euros** | `🧠 Heavy Euro & Brain Burner` | Deep economic systems, market efficiency & worker placement ($w \ge 3.0$ or $w \ge 2.8$ with worker placement) |
| 🔴 **Heavy** | **Epic & Grand Strategy** | `🔴 Heavy Strategy` | Centerpiece strategic anchor with dedicated setup buffers ($w \ge 2.8$ or duration $\ge 90$m) paired with light fillers |
| ⚔️ **Strategy** | **Area Control & Tactical Combat** | `⚔️ Area Control & Clashes` | Direct conflict, territory control, combat & high stakes (*Area Majority*, *Area Movement*, *Wargame*) |
| 🤝 **Thematic** | **Cooperative Survival & Teamwork** | `🤝 Cooperative Teamwork` | Crisis management and collective survival (*Cooperative Game*, *Communication Limits*, *Traitor*) |
| ⚙️ **Strategy** | **Engine Building & Synergies** | `⚙️ Engine & Combos` | Card drafting, tableau building, resource production & combos (*Engine Building*, *Drafting*, *Deck Building*) |
| 🧩 **Strategy** | **Tile Placement & Spatial Puzzles** | `🧩 Spatial Puzzles & Tiles` | Tactile spatial drafting and pattern building (*Tile Placement*, *Pattern Building*, *Hexgrid*, *Puzzle*) |
| ⚡ **Social** | **Social Deduction & Table Talk** | `⚡ High Interaction` | Fast-paced bluffing, voting, trading, hidden roles & table conversation (*Social Deduction*, *Bluffing*, *Party*) |
| 🎉 **Social** | **Party Mayhem & Push-Your-Luck** | `🎉 Party & High Energy` | High-energy laughter, push-your-luck thrills & instant turns ($w \le 2.0$, *Push Your Luck*, *Dexterity*) |
| 🗺️ **Thematic** | **Thematic & Narrative Worlds** | `🗺️ Thematic Adventure` | Rich narrative immersion, sci-fi/fantasy worldbuilding & tabletop quests (*Adventure*, *Sci-Fi*, *Horror*) |
| ⭐ **Favorites** | **Table Favorites & Wishlist** | `⭐ Group Wishlist Favorites` | Triples voting points from confirmed attendees to showcase collective community desires |
| 🎲 **Accessible** | **Breezy Gateway & Modern Classics** | `🎲 Accessible Classics` | Smooth modern classics with zero rules friction ($w \le 2.4$, duration $\le 60$m) |
| 🎲 **Wildcard** | **Wildcard & Blind Draw** | `🎲 Pure Random Wildcard` | Pure luck of the draw: completely flat, neutral weights ($w = 1$) letting the dice decide without bias |

**Macro-Category Contrast Engine:**
- **Dynamic Sampling:** Viable recipes are filtered based on the group's actual collection and attendee headcount, then shuffled uniformly.
- **Anti-Monotony Guard:** The selector enforces distinct macro-categories across Options A, B, and C (e.g. Brain Burner vs Social vs Wildcard), ensuring confirmed attendees have genuinely distinct tabletop vibes to choose from.
- **Unique Anchors:** Main games are mutually exclusive across the 3 options.

**Group Voting & Polling:**
* **In-App Voting:** Hosts open a live poll with 1 click. Attendees vote for Option A, B, or C; real-time counters and member avatars reveal the group favorite.
* **1-Click WhatsApp / Discord Poll:** Copies a pre-formatted ballot with times, games, and links to paste into chat channels.
* **Official Lock:** The host can lock the winning menu with 1 click to publish the official lineup.

---

### 🎲 Contributor Toggles & Live Archetype Badges

- **Selective Contributor Filtering (`includedOwnerIds`):** In both Single Pick and Session Menu modes, hosts can activate or deactivate individual game owners who contributed titles to the candidate pool. If a member couldn't bring their bag or only certain attendees arrived, toggle their collection off with 1 click to restrict the draw exclusively to physical boxes present in the room.
- **Session Template & Archetype Identification:** When rolling a Quick Pick or Session Menu, Tablefolk visibly badges the matched recipe archetype (e.g. `🎉 Party Night Express`, `🧠 Euro Engine Heavy`, `🤝 Co-op Anchor`, `☕ Light & Easy Warmup`) and its target playtime directly on the result card.

---

### 📅 Global Events Calendar

Access every upcoming and past game night across all your tabletop groups in one unified view (`/events` & top navigation):
* **Monthly Interactive Grid:** Navigate months with today highlights, headcount badges, and clickable event pills with voting and lineup statuses.
* **Timeline View:** Chronological feed filterable by `All`, `My RSVPs (Attending)`, `Voting Active`, and `Completed`.
* **Direct RSVP:** Confirm or change attendance without leaving the calendar.

---

## 📜 Completed Session Timeline & Recap Share

When game nights wrap up, Tablefolk captures the living history of your tabletop sessions (`/groups/[groupId]/events/[eventId]`):

* **Event Wrap-Up & Walk-In Headcount (`POST /v1/events/:eventId/close`):** Record who actually sat at the table with named walk-in guests (`confirmedGuestNames`), adjusting final attendee history beyond initial RSVPs.
* **Narrative Timeline Flow:** Displays the exact sequence of titles played with chronological order (`#1`, `#2`, `#3`), duration badges, BGG complexity classification (`Light`, `Medium`, `Heavy`), and intermission steps.
* **Auto-Healing Game Covers:** If an external title from BGG was tabled that wasn't in any member's collection, Tablefolk's backend on-demand fetcher (`/v1/covers/:bggId`) automatically downloads and caches high-resolution box art into local storage with graceful fallbacks.
* **1-Click WhatsApp / Discord Recap (`📋 Copy Recap`):** Formats a clean, social-ready summary with emojis, attendee roster, and total games played to paste directly into your group chat.
* **True Wishlist Point Decay:** Only the games that were **actually played** consume their voting points. Any planned title that didn't get tabled preserves its community interest points for future draws!

---

## 🌐 Full Multilingual Support (i18n)

Tablefolk features a native, zero-runtime-overhead internationalization system built with `next-intl`:

* **English & Spanish (EN / ES):** Complete UI coverage across navigation, dashboard, collection management, event scheduling, attendance reality, session menus, and game details.
* **Preserved BGG Metadata:** Interface elements, slot roles, complexity badges, and notices adapt dynamically to the user's language while preserving authentic BoardGameGeek titles, designers, and mechanics.
* **Instant Locale Switcher:** Toggle languages on the fly from the navigation bar without page reloads or losing active draw states.

---

### 👥 Redesigned Groups Experience

The `/groups` hub has been restructured for immediate access:
* **Your Groups Upfront:** Active groups appear first with member count and game shelf badges.
* **Expandable Creation Drawer:** Click `+ New Group` in the header to open an inline creation panel without cluttering the screen.
* **Footer Quick-Start:** Easily start another group anytime from the footer card.

---

### 💾 Saving and Sharing the Approved Lineup

1. **Inside an Event (`/groups/[groupId]/events/[eventId]`):**
   - Click **`📌 Set as Official Event Lineup`**.
   - Locks the schedule to the top of the event page for all confirmed attendees with assigned carriers (`🎒 Bringer: [Member]`) and YouTube rules video links (`▶ Rules Video`).
2. **In Direct Group Game Night (`/groups/[groupId]/game-night`):**
   - Click **`📌 Save as Group Event`** to generate a group event with today's date and lock the lineup in 1 click.
   - Click **`📋 Copy Menu`** to copy a formatted roster with emojis and exact times directly into your WhatsApp, Discord, or Telegram group chat.

---

## How It Works

```mermaid
flowchart LR
    A["1. Sync with BGG"] --> B["2. Share in Group"]
    B --> C["3. Schedule Event"]
    C --> D["4. Vote Want-to-Play"]
    D --> E["5. Draw & Play!"]
```

1. **Catalog & Sync**: Search BoardGameGeek or import your entire owned collection with one click, storing playtimes, player counts, edition names, and complexity ratings.
2. **Curate Group Shelves**: Share games into group tables. Copies are deduplicated automatically so each title appears once with all sharing owners and edition variants listed.
3. **Schedule Game Nights**: Any member can create an event with date, time, location, and host assignment. Attending members RSVP with guest counts (`+Guests`).
4. **Build Hype (Want-to-Play)**: Members allocate voting points to games they are excited to play (theirs or friends'). Points persist across sessions if a title is not drawn.
5. **Contextual Headcount Picker**: The picker filters games based on who is actually attending and which games can travel (host's home games are auto-eligible), applying duration and complexity filters with weighted odds. Winning games decay their points to rotate the library naturally!

---

## Key Features

- **Personal Gathering Dashboard (`/dashboard`)**: Central command center highlighting your next event with countdown, lineup preview, RSVP quick-switch, weekly voting points reload tracker, and one-click Quick Draw launcher.
- **Game Night Events & RSVPs**: Any group member can schedule game nights with date, time, location, and host assignment. Members RSVP (`Attending`, `Maybe`, `Declined`) with guest counts and named guests (`Carlos (+ Andrea)`), automatically calculating table headcount.
- **Physical Availability & Edition Tracking**: Mark personal copies as available to travel, "Home only" (which automatically become eligible when hosting!), "Stored in warehouse/storage", or unavailable (lent out, under repair), plus track specific edition names.
- **BGG Collection Sync & Smart Enrichment**: Connect your BoardGameGeek username with 1-click remembered sync. Imports owned games, expansions, playtimes, player counts, categories, and mechanics. Manual enrichment processes up to 30 games per batch with a cooldown to prevent unrated titles from stalling the queue.
- **On-Demand Cover Caching & Self-Healing Assets**: High-resolution box art is served locally via `/v1/covers/:bggId`. If an external or played game lacks a cached cover, the backend fetches and caches it on-demand from BGG with visual fallbacks.
- **Rich Game Detail Modal & Clean Cards**: Keep shelves and tables visually clean while providing deep metadata on tap: high-resolution box art, player counts with expansion support, BGG weight, categories, mechanics chips, multi-paragraph synopsis, credits, and an included expansions showcase.
- **Session Menu Planner with Mechanics Affinity Slider & Pinned Games**: Curate 2 to 5-hour multi-game evenings with dynamic setup and cooldown buffers. Optionally pin must-play games (from the group catalog, BGG search, or manual entry) in `first`, `main`, or `flexible` slots while the engine fills the remaining time, and fine-tune selection with the **Mechanics & Style Affinity slider**.
- **Contributor Toggles & Session Archetype Badges**: Dynamically toggle active contributor collections in the draw room, and inspect the matched tabletop archetype recipe (e.g. `🎉 Party Night Express`, `🧠 Euro Engine Heavy`) directly on the result card.
- **"Want to Play" Wishlist & Weekly Points Refill**: Members allocate voting points to back games they want to see on table. Points accumulate across weeks, reload automatically (+3 points every Monday up to 5 max), and increase the game's odds in the event draw, resetting only upon victory to rotate the library naturally.
- **Narrative Event Recap & Social Share**: Detailed chronological recap of games tabled, verified attendee roster, and 1-click WhatsApp / Discord summary generator.
- **Full Multilingual Localization (i18n)**: Native English and Spanish interface powered by `next-intl` with instant navbar language switching.
- **Unified Search, Filters & Expansion Views**: Search instantly, filter by ownership, wishlist popularity, player count (with expansion boosts), complexity, and toggle between `🧩 Grouped` and `📄 All boxes` view modes in both personal collection and shared group shelves.

---

## Local setup

### Docker Compose

Install Docker with Compose, then run from the repository root:

```sh
docker compose up --build
```

Open `http://localhost:3000`. Compose starts PostgreSQL, applies Prisma migrations (including events and wishlist tables), starts the API at `http://localhost:4000`, and runs the Next.js app. Source edits in `apps/web/src`, `apps/api/src`, and `packages/contracts/src` reload automatically. Database data persists in a Docker volume. The PostgreSQL port is available on `localhost:5432` with database, user, and password all set to `tablefolk` for local testing.

For signed-in features, copy `.env.example` to the root `.env` and fill in `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` from the same Clerk development instance. Compose passes the web publishable key to the API unless `CLERK_PUBLISHABLE_KEY` is explicitly set. Compose reads these values from the root `.env`; values in `apps/web/.env.local` are used only by the non-Docker workflow. Without Clerk keys, the API health route and web setup page remain available, while authenticated API routes return a configuration error. Set `BGG_TOKEN` to test game searches and collection sync, and `RESEND_API_KEY` plus `RESEND_FROM_EMAIL` to test invitation emails. Clerk, BGG, and Resend remain external services. Register `http://localhost:3000` in Clerk as an allowed local origin and redirect target. Compose always uses its own PostgreSQL service, regardless of database URLs in `.env`.

Stop the stack with `docker compose down`. To discard its local database and regenerate the development volumes, run `docker compose down -v`. Rebuild with `docker compose up --build` after changing dependencies or files outside the mounted source and Prisma directories.

If signed-in API requests return 401 and the API logs `session-token-nbf`, sync the host computer's clock. Docker containers use the host clock, and Clerk rejects tokens that appear to be from the future. After the clock is corrected, sign out and back in to refresh the session.

### Without Docker

Use Node 22 and Corepack. Install dependencies from the repository root:

```sh
corepack pnpm install
```

Copy `.env.example` to `.env`. Keep the existing `BGG_TOKEN` in the root `.env`. Fill in the remaining API values: a PostgreSQL `DATABASE_URL` (and `DIRECT_URL` for migrations when using a pooler), Clerk keys, Resend credentials and verified sending address. Neon’s Vercel integration supplies `DATABASE_URL_UNPOOLED`, which Prisma can also use for migrations. Copy the `NEXT_PUBLIC_*` and `CLERK_SECRET_KEY` values to `apps/web/.env.local`; Next.js reads that file for local web development. Set `NEXT_PUBLIC_API_URL` to `http://localhost:4000` and `WEB_ORIGIN`/`PUBLIC_WEB_URL` to `http://localhost:3000` locally. Never commit either env file.

In Clerk, enable email/password and Google sign-in, then register the local and deployed web URLs as allowed origins and redirect targets. Create a PostgreSQL database and run:

```sh
corepack pnpm db:generate
corepack pnpm db:migrate
```

Start the two processes in separate terminals:

```sh
corepack pnpm dev:api
corepack pnpm dev:web
```

Open `http://localhost:3000`. The home page and setup notice work before credentials are configured; collection and group actions require the services above.

---

## Checks

```sh
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

The tests cover picker filtering (headcount, duration, BGG weight), deduplication, weighted draws, rerolls, and BGG parsing. Full signed-in and email flows require test accounts and service credentials.

---

## Vercel

Create two Vercel projects from this repository. Set their root directories to `apps/web` and `apps/api`. Keep the workspace lockfile and `packageManager` setting at the repository root. Choose Next.js for the web project and Fastify for the API project; Vercel detects the API entry point at `src/index.ts`. Use Node 22. Each app's build script compiles the shared contracts package before building itself. Vercel should install the workspace dependencies from the root lockfile.

Set `NEXT_PUBLIC_API_URL` to the API's HTTPS URL and set `WEB_ORIGIN` and `PUBLIC_WEB_URL` to the web project's HTTPS URL. Put `BGG_TOKEN`, database URLs, Resend credentials, `CLERK_PUBLISHABLE_KEY`, and `CLERK_SECRET_KEY` only in the API project. The web project needs `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and its own `CLERK_SECRET_KEY` for Clerk's Next.js integration. Keep preview and production databases separate. Configure matching allowed origins and redirect URLs in Clerk. A preview deployment with no credentials displays the public home page and a setup notice, but collection, groups, invitations, and picks cannot run.

Apply migrations to each environment before deploying code that needs them:

```sh
corepack pnpm --filter @tablefolk/api db:deploy
```

Confirm the BGG application license covers the intended public use and storage of text and cover images before launch. Set `BGG_COVER_STORAGE_ALLOWED=true` in the API project only after cover storage is approved. Covers are downloaded once when a game is imported, stored in PostgreSQL, and served by the API; collection views do not call BGG. The site displays BGG's linked credit image in the footer and game search, and each game links to its source. If cover copying is unavailable, Tablefolk uses its own placeholder. Configure a verified Resend sending domain before trying invitations.

See [operations](docs/operations.md) for deployment and recovery details.

---

## 🗺️ Future Roadmap & Priorities

Tablefolk focuses on what happens **around the physical table**: social coordination, anti-fatigue session curation, and live gathering dynamics. **BoardGameGeek remains the undisputed single source of truth** for game metadata and personal play logs.

### 🟢 Phase 1: In-Room Table Identity & Gathering Enhancements (Near-term)
- [x] **⚡ Client-Side Reactive Caching**: Instant navigation and 0ms latency with TanStack Query.
- [x] **👥 Named Guests & Attendance Reality**: Support naming additional guests in RSVPs (e.g., *"Carlos (+ Andrea)"* instead of anonymous `+1`) and precise attendance confirmation in event wrap-up to reflect who actually sat at the table.
- [x] **📊 Personal Gathering Dashboard**: Live countdown to next game night, official lineup preview, voting points reload tracker, and 1-click Quick Draw launcher.
- [x] **📜 Narrative Completed Session Timeline & Recap**: Chronological order of tabled games, intermission buffers, and 1-click WhatsApp / Discord recap generator.
- [x] **🌐 Multilingual Interface (i18n)**: English & Spanish interface powered by `next-intl` (preserving authentic BGG metadata).
- [x] **⭐ BGG Rating, Geek Rank & Community Consensus**: Display BGG community rating, overall geek rank (`#42 BGG`), and community-recommended player counts ("Best at X") directly on cards and modals with gentle background auto-enrichment and single-game refresh.
- [x] **📦 Cascaded Expansion Sharing & Modular Session Planning**: Auto-share owned expansions with base games, per-group toggle checkboxes in the share modal, sub-expansion grouping in "All boxes" view, and modular session engine selection (Vanilla vs. Expansions with dynamic BGG complexity weight, duration, and added mechanics).
- [x] **📺 1-Click Rules Video Links**: Direct YouTube "How to Play" links on the locked official lineup and WhatsApp/Discord shares.
- [x] **📌 Pinned Must-Play Games**: Optionally pin 1 or more games (from the group catalog, BGG without adding to collections, or manual entry) in Events and quick Game Night sessions, automatically filling the remaining session time across Lineup and 3-Menu Trio options.
- [ ] **🎲 In-Room Mini-Kit & Animated Meeples** *(Sprint 3 — see [Sprint 3 Spec](docs/roadmap-sprint-3.md))*:
  - Interactive **First-Player Decider** featuring animated meeple avatars.
  - Optional **Turn / AP Timer** (Analysis Paralysis alert) for heavy turns.
  - **BGG Rules & Reference Links** on the locked official lineup.

### 🟡 Phase 2: Gathering Notifications & Group Logistics (Mid-term)
- [ ] **🔔 Discord Webhooks & WhatsApp Deep-Links**:
  - Automated Discord rich embeds when an event is scheduled, when the 3-Menu Trio poll opens, and when the host locks the Official Lineup.
  - Enhanced 1-click WhatsApp (`wa.me` deep-link + formatted ballot/recap copy).
- [ ] **🪑 Multi-Table Splitter**: Intelligent partitioning for large groups (8–16+ attendees) into 2 balanced parallel game tables without time clashes.
- [ ] **🍕 Potluck & Beverage Checklist**: Lightweight collaborative table board for food and drinks tied to the event room.

### 🟣 Phase 3: Platform & Ecosystem Integrations (Long-term)
- [ ] **🔄 BGG Play Logging Export / Assisted Link**: 1-click CSV/JSON export or pre-filled BGG play-log deep-links for completed sessions (without requiring or storing BGG user passwords, as BGG XML API2 is read-only).
- [ ] **📱 PWA & Offline Table Mode**: Full progressive web app (`manifest.json`, Service Worker, offline mutation queue) building on the existing per-user 3-day TanStack Query cache.
