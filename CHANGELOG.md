# Changelog

Kept in [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) style. No
SemVer discipline — see `CLAUDE.md` and the spec §8.

## [Unreleased]

### Security
- **Sign-in and framework security updates.** Auth.js moves to
  `next-auth@5.0.0-beta.32`, which fixes a configuration-error path where the
  session check could fail open and an email-normalisation bug that let a
  look-alike address slip past the `ALLOWED_EMAIL` allowlist. Next.js moves to
  16.5.3 for a middleware bypass and a Server Actions denial-of-service fix.
  The lockfile is refreshed so transitive packages pick up their patched
  releases, and `vite` is now an explicit dev dependency so vitest no longer
  pulls in a vulnerable copy.

### Added
- **Batch export of weekly reviews.** Review history has a *Batch export*
  button. It puts the list into select mode: tick reviews individually, use
  *Last 4* / *Last 6* / *All*, or pick a from–to week range. *Export* opens a
  single combined document, oldest week first. You can lay it out **by week**
  or **by project** (each project's notes gathered across the weeks, which suits
  a multi-week update), and leave out priorities, project notes or reflection.
  It can be downloaded as a `.md` file, copied as Markdown, or printed / saved
  as PDF. A single review's *Export* button now uses the same page, so it gets
  the Markdown options too.
- **A `/api/health` endpoint for a keep-warm pinger.** It runs a trivial
  database query so an external pinger (setup in `initial-setup.md` §10) can
  keep the Vercel function and the Neon database awake during the day. That
  removes the delay when the app is first opened after a break.
- **Task capture clears instantly.** Quick capture, the review's capture line,
  and the add-a-task line on project cards (Tasks view and review) now clear
  as soon as you press Enter and stay focused, so the next task can be typed
  straight away instead of waiting for the save. If a save fails, the text
  comes back with a "Not saved" message (previously the project-card and
  review inputs failed silently).
- **Deleting a task from its inline editor removes the row immediately.** If
  the delete fails, the row comes back with its editor open and the error.
- **A project can be archived straight from the weekly review.** Each project
  card in *Review projects* now carries an archive icon in its top right; the
  first click arms an `Archive project?` / `Keep` confirm, and confirming takes
  the project out of the review (and out of the Tasks view) without a detour
  to the Projects tab. Archived projects stay visible on Project overview via
  *Show archived*, and adding a task to one still reactivates it.

### Removed
- **The project "current narrative" editor.** It sat in the Tasks view's
  project cards but had been hidden there since July, so it couldn't be
  reached anywhere in the app. Its code is gone; the `projects.notes` column
  and whatever text it already holds are untouched, so it can come back
  without a migration. Weekly project notes (written in the review, shown on
  the Projects table) are unaffected.

### Fixed
- **Reopened text fields no longer show (and then save over) older text.**
  Notes, journal, meeting notes, task notes, the review reflection and review
  project notes save without refreshing the page, so a field that reopened
  from the page's earlier data — reselecting a task on the Tasks view, or
  coming back with the browser's Back button — showed the pre-edit text, and
  the next keystroke saved that over the newer version. Fields now remember
  what was saved this session and open on it until the server catches up.
- **An open review page can't quietly start a new review.** Ticking a *Get
  clear* box, typing a reflection or project note, picking a priority or
  pressing *Finish* on a review that had already been filed (in another tab,
  or a page reached via Back) created a fresh review, or wrote into whichever
  review was open. Those edits now apply only to the review on screen, and
  show "Not saved — this review has already been filed" otherwise.
- **The Today task editor lists archived projects again.** It built its
  project picker from the Tasks view's groups, which exclude archived
  projects, so a task couldn't be moved into one (and reactivate it) from
  Today. It now uses the same picker list as everywhere else: archived last,
  suffixed `(archived)`.
- **Editing a task's tags no longer wipes its priority.** Adding or removing
  any tag — from the Tasks detail panel, the Today editor, or the inline edit
  form on a meeting — silently deleted the task's `p1`/`p2`/`p3` tag, and with
  it the priority, since priority *is* a tag. The tag picker was seeded from
  the row's display list, which deliberately hides priority tags so they show
  as a badge instead of a duplicate chip; saving then replaced the whole tag
  set with one that had never contained them. Editors now read the complete
  set. As a consequence the priority tag is visible in those editors as an
  ordinary chip, so you can add, change or clear a task's priority there —
  previously it could only be set through quick capture's `#p1`.

### Changed
- **Switching back to a tab you just visited is instant.** Pages stay in the
  browser's router cache for 30 seconds instead of being re-rendered on every
  visit. Any change you make clears that cache, so what you see after an edit
  is always current; a change made on another device can take up to 30
  seconds to appear on a tab you'd just looked at.
- **Fewer database round-trips on the hottest paths.** Each query over Neon's
  HTTP driver is its own request, so chains of dependent queries were the main
  source of click latency. Opening a task from Today now loads just that task
  instead of the whole Tasks view; the Today and Review priority lookup is one
  query instead of two in sequence; opening the "Add to today" picker is one
  parallel round instead of about five sequential ones; removing a task from a
  plan is a single statement; and task edits validate in one parallel round
  before a single write batch. Rendering Today no longer creates empty
  daily-plan rows (the first add does). The Tasks view stops shipping tag and
  assignee links for long-completed tasks it never shows, and the Meetings
  list counts tasks in SQL rather than fetching every task.
- **A past review's `Export` / `Reopen to edit` / `Delete` buttons moved to the
  top of the page.** They sit alongside the week title instead of below the
  reflection, where a long review pushed them off-screen.
- **Autosaved text now survives a save that never reaches the server.** Task
  notes, project notes, meeting prep/notes and note bodies previously took the
  page down to the error screen if a save failed outright — offline, a deploy
  mid-session, a database hiccup — losing whatever had been typed. They now say
  *"Not saved — couldn't reach the server, retrying"* under the field, keep the
  text, and retry on their own until it lands. The daily journal already
  behaved this way; everything else does now too.
- **Deleting a note asks inline instead of in a browser dialog.** The `Delete`
  on a note card now turns into `Confirm delete?` / `Keep`, the same two-step
  every other delete in the app uses.

### Added
- **Add a task to today from the Tasks view.** The task detail panel (the
  right-hand editor on **Tasks**, and the same panel opened as a modal
  elsewhere) now has an **Add to today** toggle beside *Mark complete*. It puts
  the task into the next free slot of Today's three; the button then reads
  **On today**, and clicking it again takes the task back off. If today's three
  slots are already full, the panel says so and nothing changes — the cap still
  holds.
- **Notes — a filing cabinet for discrete facts.** New sidebar entry (`Notes`,
  reachable via `g 8`) for durable, dateless reference material: "Pyxis is a
  polling company we could use in NSW", "Momentum Logistics was good for
  sending stickers". File a note from the box at the top (`Cmd-Enter` submits),
  and find it again by typing into the search box — it matches anywhere in the
  note's text, including part-words, so `poll` finds *polling*. Notes have no
  tags in the Tags sense, but a `#word` in the body renders as a chip and clicking
  it searches for that word, which is enough to keep a `#polling` or `#logistics`
  convention working. Notes are editable in place (autosaved) and deletable.
- **Archive a project, and a project detail panel.** Clicking a project name on
  **Project overview** now opens a panel on the right (desktop) where you can
  rename it or set its status to *active* / *someday* / *archived*. Archiving
  takes a project out of the way: it disappears from the Tasks view under every
  filter chip — including `all` — and from the weekly Review. Archived projects
  are hidden on Project overview too, behind a **Show archived** chip that only
  appears once you have some. Nothing is deleted, and it isn't a one-way door:
  assigning any task to an archived project (it stays pickable, listed last and
  marked `archived`) flips it straight back to *active*, from the Tasks view,
  quick capture, or the Review panel alike.
- **Journal — a daily log.** New sidebar entry (`Journal`, reachable via
  `g 7`) that opens straight onto today. Each day is one freeform note written
  in Markdown: `Tab`/`Shift-Tab` indent and outdent bullet outlines, and a
  **Write/Read** toggle switches between the editable source and a rendered
  view. Type `@` to mention a person or `#` to add a tag — both autocomplete
  (people come from your contacts; tags share the Meetings tag vocabulary).
  Typing a bare `#word` links it to a tag of that name if one exists and is
  otherwise just text — adding a *new* tag to the vocabulary takes picking
  **Create #name** from the autocomplete, so a half-typed word or a pasted
  code snippet can't quietly mint one. `Enter` takes the highlighted `@`
  mention, but for `#` it only commits once you've arrowed into the menu —
  otherwise it just ends the line, so a note can finish on a tag. In Read
  mode, mentions become links to the person and tags render as coloured
  chips; anything inside a code block or backticks is left as code. Page
  between days with the
  prev/next arrows or jump straight to a date; today defaults to Write, past
  days to Read. Mentions and tags are stored as structured references, so
  finding "every day I mentioned X" is a cheap future addition.
- **Keyboard shortcuts for the sidebar nav.** Press `g` to arm navigation — a
  small accent number badge (`1`–`7`) appears on each sidebar icon — then press
  the digit to jump to that view (`1` Today … `7` Journal). It's a sequence, not
  a chord: press `g`, then the number within a 2-second window (the arm state
  auto-clears after that, or on any non-digit key/`Esc`, without navigating).
  Shortcuts are ignored while typing in an input, and `Cmd`/`Ctrl`+number is
  deliberately not used because browsers reserve it for tab switching. Each nav
  item's hover tooltip now shows its shortcut, e.g. `Today (g 1)`.
- **Drag a task from "Also due today" into a Today's/Tomorrow's three slot.**
  On the Today screen, rows in the "Also due today" list are now draggable;
  dropping one onto an open slot in either "Today's three" or "Tomorrow's
  three" adds it to that plan — the same as picking it via `+ open slot`, but
  direct. Empty slots highlight while a drag is in progress and read "drop to
  add" on hover; the dragged row leaves the also-due list immediately (and
  reappears if the add is rejected by the 3-task cap). The `+ open slot`
  picker remains for keyboard use.
- **The Tasks search bar now doubles as a capture bar.** Typing still filters
  the list live; pressing ⏎ creates a task from whatever is in the box. It
  understands the same `#tag` and natural-language due-date syntax as the other
  quick-add fields, plus a new `^project` sigil — typing `^` opens an inline
  project autocomplete (arrow keys or click to pick, ⏎/Tab to insert), so
  multi-word project names work without quoting. Text after `^` that matches no
  project is left in the title as-is and the task goes to Inbox, so a typo can
  never misdirect a capture. A hint under the bar always names the destination
  before you commit, and turns into a confirmation afterwards. Creating clears
  the search text but leaves any filter chips on.
- **Group the People list by organisation.** A toggle above the people list
  switches between the alphabetical (by name) view and a by-organisation view
  that buckets people under their organisation, orgs A–Z, with an unaffiliated
  "No organisation" bucket last. Each organisation renders as its own card with
  a labelled header (name in the display face, an icon, and a member count) so
  the groupings read clearly at a glance.
- **Edit group membership from the Groups section.** Clicking a group in the
  People view now shows its members as chips, with an autosuggesting name field
  to add people (the same picker used for meeting attendees) and an ✕ on each
  chip to remove them. Membership changes save immediately. Each group also
  shows a member count in its collapsed row.
- **Person detail panel with recent meetings.** On desktop, clicking a person
  in the People view now opens a persistent side panel (mirroring the Tasks
  view) with their edit fields, instead of expanding the row inline. Below the
  fields, the panel lists the person's most recent meetings (capped at six,
  newest first), each linking through to the meeting. Below `md`, rows keep the
  inline edit form. The People view now uses the wider desktop surface (as
  Tasks does) so list rows no longer wrap their metadata, and the panel top
  lines up with the top of the people list.
- **People groups for fast attendee entry:** people can now be bundled into
  named groups (e.g. "Comms Team") from the person edit/add form, alongside
  their organisation. Groups are many-to-many (a person can be in several) and
  can span organisations. A new "Groups" section on the People page renames and
  deletes them. When adding meeting attendees, typing a group name lists it in
  the picker with a member count; selecting it drops each member in as an
  individual attendee chip you can then adjust freely (the meeting stores the
  people, not the group).
- **This week's three on Today:** the Today screen now opens with the three
  top priorities set in the weekly review, sitting above the daily "Today's
  three". Each is clickable (opens the task editor) and completable inline;
  when no review has been done for the current week it shows a prompt linking
  to the weekly review.
- **Edit tasks from the Today screen:** clicking a task title in Today's three,
  Tomorrow's three, or Also due today opens the same editor the Tasks view uses
  (project, people, tags, due date, notes, complete/delete) — here as a modal
  overlay, since Today has no room for a side panel. Task detail is loaded on
  demand so the landing page stays lean.

- **Tick off tasks during the weekly review.** Each task listed under a project
  in the review now has a small `✓ tick` above its `☆ pick` star, for closing
  out something that's already done rather than carrying it forward. The row
  strikes through immediately and drops off the list on the next load.

### Changed
- **Project overview reads like a spreadsheet.** The Projects screen is now
  titled "Project overview". Its weekly-note cells grow vertically to fit their
  text instead of scrolling inside a fixed-height box — the whole page scrolls
  when the table runs long — and the table spans more of the horizontal width so
  updates wrap less. Dropped the "not optimised for mobile" caveat from the
  intro.
- **Marking a meeting completed returns to the meetings list.** Clicking "Mark
  completed" in a meeting now saves the status and navigates back to
  `/meetings` instead of leaving you on the completed meeting. "Reopen" still
  keeps you on the meeting.
- **Today screen uses sentence case** for the date header, section labels
  ("Also due today", "Tomorrow's three"), and the add-to-plan picker labels,
  replacing the previous all-caps text.

- **Review history — open, edit, delete, export:** each entry in Review
  history now links to a full detail view. From there a filed review can be
  **reopened** back into the editor (blocked only while another review is
  still in progress), **deleted** (with an inline confirm; its weekly
  priorities go too, but the week's project notes stay), or **exported** to a
  clean printable page (browser "Save as PDF") carrying the weekly priorities,
  each project's note for that week, and the reflection.
- **Natural-language due dates:** typing a date phrase into any task title —
  "Reply to John in 14 days", "Submit report tomorrow", "Call the plumber
  friday" — now sets the due date and strips the phrase from the title, the
  same way inline `#tags` are extracted. Works in every quick-add and in the
  full new-task form (an explicit date-picker value still wins). Parsed via
  `chrono-node`, anchored to Australia/Sydney through `src/lib/time.ts`.
- **Global quick capture:** a floating "+" button on every screen (and the
  `c` key) opens a one-line capture box that saves straight to the Inbox,
  with the same inline `#tag` syntax as the Review screen's quick-add.
- **Weekly-priority markers:** tasks on this week's review top-3 now show a
  small accent `★ wk` marker in the Today slots, the Also-due list, the slot
  picker, and every Tasks-view row — making the weekly→daily rhythm visible.
- **Done chip:** the Tasks filter bar has a new "Done" status chip that shows
  recently completed tasks (last 30 days), so an accidental completion can be
  unticked and "what did I finish" is answerable. Done tasks stay hidden
  everywhere else, as before.
- **Project notes:** each project card in the Tasks view now has a
  "Project notes" disclosure — a roomy autosaving surface for the project's
  current narrative (spec §4.C), distinct from the weekly snapshots. A teal
  dot on the toggle marks projects that have notes.
- **Review shows momentum:** the streak header adds "N tasks done this week",
  and Review history lists each week's three priorities with ✓/○ for whether
  they were completed.
- Tasks have a free-text **notes** field (links, context, working detail),
  editable from the new detail panel with autosave.
- The **Today** slot picker now has a filter box at the top: type to narrow
  the eligible-task list by title or project name instead of scrolling. It also
  stays open after you pick a task, so you can fill several empty slots in one
  go — it closes automatically once the last slot is filled.
- The **New person** form submits on ⌘/Ctrl+Enter from any field (name, role,
  organisation, email, phone, or notes), so you can save without reaching for
  the mouse or tabbing to the button.
- Each project section in the **Tasks** view (By project) now has an inline
  "Add a task…" input beneath its task list, so you can add a task already
  linked to that project without opening the New task form. Supports inline
  `#tag` syntax (e.g. `#p1`), mirroring the Review screen's add-a-next-action
  control.

### Fixed
- **Cmd/Ctrl+Enter now saves in the person detail panel.** The desktop People
  edit panel had no keyboard-save shortcut, unlike the other edit interfaces
  across the app. It now saves on Cmd/Ctrl+Enter from any field, matching the
  add-person form.
- **The People detail panel now follows the viewport as you scroll.** The
  desktop "Select a person to edit" panel was `sticky` but pinned to the top of
  a column sized only to its own content, so selecting a person after scrolling
  left the panel stranded above the fold. The panel column now stretches to the
  full grid-row height, giving the sticky panel room to track the scroll
  position and stay in view.
- **"Mark complete" in the task editor now works and shows it.** The checkbox
  in the task detail panel (the Today-screen edit modal and the Tasks-view side
  panel) was a static, always-empty box: clicking it fired the completion
  server-side but gave no visual feedback, so it looked like nothing happened.
  It now fills in immediately, toggles complete/incomplete, and holds its state
  (kept as local state since the panel's task snapshot isn't revalidated).
- **"Tomorrow's three" now files tasks one day out, not two.** `tomorrowIso()`
  chained `toZonedTime` → `formatInTimeZone`, double-applying the Sydney offset
  and returning day+2 whenever the runtime timezone was UTC (i.e. on Vercel,
  though not in Sydney-local dev). A task added to Tomorrow landed on the plan
  two days ahead, so it never rolled into Today the next day. Now computed by
  adding a calendar day to the Sydney date string.
- Un-completing a task now restores its previous status (e.g. `waiting_on`)
  instead of forcing it back to `next_action`. Backed by a new
  `tasks.previous_status` column (migration 0011).
- The task-notes autosave no longer silently discards a save that the server
  rejected — the panel shows "Not saved — …" and keeps your text dirty. Notes
  also save through their own action, so a half-edited title can no longer
  invalidate a notes save.
- Task tags now dedupe case-insensitively everywhere (`#P1` reuses `p1`
  instead of creating a duplicate priority chip).
- Editing a task's tags/assignees is now atomic (single batched transaction):
  a mid-write failure can no longer strip a task's tags or priority. Same for
  meeting attendees/tags, and task creation.
- Opening Today simultaneously on two devices no longer risks a unique-key
  error when the day's plan is first created.
- A due date exactly a week out now shows as "8 Jul" instead of a bare
  weekday name that read as this week.
- `pnpm db:seed` now refuses to run if the user already has any project,
  requiring `SEED_FORCE=1` to override. Its old guard only checked
  `NODE_ENV === "production"`, which assumed a separate dev database that
  this project never actually set up — local and every Vercel environment
  share one Neon database, so the old guard did nothing to stop a local
  `pnpm db:seed` from wiping real data. See `initial-setup.md` §2 and §8.

### Removed
- The unused `tasks.context` column and `task_context` enum (migration 0012).
  GTD contexts were specced but never surfaced in any UI, and no row ever set
  one — tags (e.g. `#calls`) cover the use case through the one tag system.

### Changed
- **Weeks now run Sunday→Saturday, keyed by the Monday inside them.** A review
  or project note recorded on a Sunday files under the *upcoming* Monday's week
  (Joel sometimes does the review on the Sunday ahead), rather than the week
  just ending. Weeks are referred to as "w/b Mon 13 Jul" in Review history, the
  filed-review card, and the export. Only the week-bucketing in
  `src/lib/time.ts` changed; existing history rows keep the Monday they were
  filed under.
- **Weekly review is now a completable instance, not a fixed weekly slot.**
  Finishing a review files it to history and the page presents a "filed ✓"
  confirmation with a **Start next review** button that opens a fresh, blank
  review (0/3 priorities, empty checklist and reflection). If more than 5 days
  have passed since the last completion, opening `/review` starts a fresh one
  automatically. Previously a review was keyed one-per-Monday-week, so
  reopening `/review` later in the same week as a completed review showed that
  finished review with a dead "Review completed ✓" button and phantom,
  un-editable priorities — now fixed. At most one review is *open* at a time
  (migration 0013 swaps the `(user, week)` unique index for a partial unique
  index on open reviews).
- **Snappier interactions:** completing a task, picking/removing Today slots,
  and toggling weekly priorities now update the UI immediately (optimistic)
  and reconcile with the server in the background.
- Notes autosaves (task notes, review reflection, project weekly notes) no
  longer re-render the page being typed on with every save, cutting a full
  data reload per pause/blur.
- The Tasks view no longer loads the full archive of done tasks — only the
  last 30 days of completions ship to the browser.
- **Tasks view (desktop):** clicking anywhere on a task row now opens a
  detail panel in a permanently reserved right-hand column (dashed empty
  slot when nothing is selected), replacing the inline edit form. All edits
  autosave per field — title on blur/Enter, pickers and due date on change,
  notes debounced. Esc, the ✕, or re-clicking the row closes the panel;
  completing or deleting the task closes it automatically. Mobile keeps the
  previous inline editing. Meeting detail is unchanged.
- The **Today** view now uses the wide (900px) desktop surface instead of the
  narrow mobile column, so the slot picker's task rows no longer wrap or scroll
  horizontally.
- The app can be installed as a standalone desktop app from Chrome/Edge
  (install icon in the address bar → own window, dock icon, opens at
  `/today`). The web app manifest no longer locks orientation to portrait
  (wrong for a desktop window) and now declares a stable `id` so the
  installed app survives future `start_url` changes.
- The organisation/tag/people combobox (`EntityPicker`, used across People,
  Tasks, Meetings, and the New task form) is now keyboard-friendly: the
  suggestion list only opens once you start typing (or press ↓), closes as
  soon as focus leaves the field, and its options are skipped by Tab so
  Tab always moves to the next field instead of walking the dropdown.
- The **People** view now uses the wide (900px) desktop surface instead of the
  narrow mobile column. The add/edit person forms lay Role, Organisation,
  Email, and Phone across a single row (4-up at ≥768px), and each person's
  read row now shows the name on its own line with role · org · email · phone
  collapsed onto one details line below — more compact vertically. Everything
  reflows to a single column on mobile.
- On desktop (≥768px) the top navigation now sits as a vertical sidebar on
  the left, using the previously under-utilised horizontal space and freeing
  vertical room for the task lists. On smaller screens it stays the horizontal
  top bar. The active item gains a subtle `accent-soft` background pill in the
  sidebar.
- The **New task** form no longer preselects a project — it opens with the
  project field empty (Inbox / no project) instead of defaulting to the first
  project in the list.
- **Priority is now a tag, not a field.** The dedicated `priority` column
  (and its P1/P2/P3 picker buttons on the add/edit task forms) is gone —
  prioritizing a task means attaching a `p1`, `p2`, or `p3` tag, same as any
  other tag (via the tag picker, or inline `#p1` in quick-capture). Existing
  tasks were migrated automatically: each task's prior priority value became
  a matching tag, so no prioritization was lost. The P1/P2/P3 badge still
  shows wherever it did before, now derived from tags — a task with none of
  the three tags shows no badge and sorts after everything that has one.
  Sorting in Today, Tasks, and Review all updated to match. See
  `src/lib/priority.ts` and `CLAUDE.md`.
- Tasks can now be **tagged**: the task add/edit forms have a tag picker (the
  same type-to-select control), so you can attach existing task tags or create
  new ones inline. Tags show as chips on the task row and are filterable via
  the existing smart-search tag chips.
- All tag / person / project selectors are now a single shared type-to-select
  picker: type to filter existing items, press Enter to select (or to create a
  new one if nothing matches), and selected items show as chips. Removing a
  chip takes a second confirming click. This replaces the old dropdown +
  "Edit tags" / "+ contact" patterns everywhere (meeting attendees & tags, new
  meeting form, and the project & assignee fields in the task add/edit forms).
- Tasks now support **multiple assignees** (people) instead of a single
  person/organisation contact. Existing single-person assignments are migrated
  into the new `task_assignees` join table; **organisation assignment on tasks
  has been removed** (org data on tasks is dropped in the migration).
  Organisations still exist for the People CRM.
- Meeting detail: the linked-task rows are stacked (title on its own row,
  metadata beneath) so they read cleanly in the tasks column, and the in-meeting
  add-task form gives the date its own full-width row.
- Weekly review now uses the wide desktop layout (matching Tasks/Projects/
  Meetings) instead of the narrow mobile-first column. Each project's review
  card is two-column: a bigger, resizable notes textarea on the left, open
  tasks in a parallel column on the right. The notes field now writes to the
  same per-week `project_weekly_notes` table the Projects history table reads
  from — previously it wrote to a separate, non-versioned `projects.notes`
  field — and the card shows the most recent past week's note (read-only)
  above this week's textarea when one exists.

### Fixed
- Weekly review: selecting/unselecting weekly priorities (and the analogous
  Today's-three / Tomorrow's-three slot picking) could crash the page with a
  server error. Two stale, untracked constraints on `weekly_priorities` and
  `daily_plan_items` (`wp_review_slot_uniq`/`dpi_plan_slot_uniq` uniqueness
  and `wp_slot_range`/`dpi_slot_range` a 0–2 range check) — leftovers from an
  earlier fixed-slot design, never declared in `schema.ts` or created by a
  tracked migration — collided with `sort_order` values that were computed
  from a stale row *count* rather than a value guaranteed to be free. Dropped
  the constraints (migrations 0008/0009) and fixed the insert logic to use
  `max(sort_order) + 1`.
- Weekly review: the "last completed" date in the streak header no longer
  triggers a hydration mismatch. It was formatted with
  `toLocaleDateString(undefined, …)`, which resolves to whatever locale the
  runtime defaults to — server (Node) and browser can disagree, producing
  different text ("Mon 6 Jul" vs "Mon, Jul 6") on first render. Now formatted
  with a fixed `date-fns` pattern via a new `shortDateLabel` helper in
  `src/lib/time.ts`.

### Added
- Weekly review quick-capture and "Add a next action" inputs now support
  inline `#tag` syntax: `ring matthew #p1` creates a task titled "ring
  matthew" tagged with `p1` (an existing task tag is reused if the name
  matches, otherwise a new one is created). Multiple hashtags per line are
  all applied.
- Weekly review "Get clear" checklist now includes two more items: reviewing
  last week's calendar and reviewing this week's calendar, alongside the
  existing inbox-to-zero and open-loops checks.
- Meetings module: new Meetings page (with nav item) for scheduling upcoming
  meetings with a date and attendees picked from the People CRM (including
  inline person creation). Each meeting has autosaving prep notes and meeting
  notes, tags (a vocabulary of their own, separate from task tags, creatable
  inline), and a
  quick-add task panel — tasks created there are normal tasks (Inbox by
  default) that stay linked to the meeting. Marking a meeting completed moves
  it to a searchable archive (filter by title, attendee, or tag). Deleting a
  meeting keeps its tasks (ON DELETE SET NULL). The meeting detail page uses
  the wide two-column layout: notes on the left, tasks on the right.
- Contact picker in task add/edit forms now has a "+ New person…" option:
  type a name to create the person inline and link them to the task. Other
  details (role, email, org, notes) can be filled in later on the People
  page.
- People & Organisations (mini CRM): new People page (with nav item) for
  creating, editing, and deleting people (name, role, email, phone, notes,
  organisation) and organisations (name, notes). Tasks can now be linked to
  one person or one organisation via a contact picker in the add/edit task
  forms; linked contacts show as a small chip on the task row. Deleting a
  person or organisation unlinks their tasks (ON DELETE SET NULL).
- Today view: a "Tomorrow's three" section below "Also due today", using the
  same three-slot picker as today's plan but scoped to tomorrow's daily
  plan. Lets you assign next-day priorities while wrapping up today. Reuses
  the existing `daily_plans`/`daily_plan_items` tables (already keyed by
  date) — no schema change. Unlike today's slots, tomorrow's slots have no
  complete checkbox since those tasks aren't due yet.

### Changed
- Meetings: the whole module now uses the wide desktop frame (it was only
  the detail page), the new-meeting form no longer overflows its card on
  narrow widths, and the date field defaults to today (Sydney time).
- Tasks view: completed tasks are hidden by default (both "By project" and
  "All tasks" modes), and projects with no incomplete tasks no longer show
  up in the "By project" list.

### Changed
- First-load performance: database queries now run over Neon's HTTP driver
  (`drizzle-orm/neon-http`) instead of a TCP postgres.js pool, removing the
  connection handshake on serverless cold starts. Local CLI scripts
  (`db:migrate`, `db:seed`) still use postgres.js.
- Every app route now streams a skeleton shell (`loading.tsx`) immediately
  while data loads, instead of blocking the whole page on the database.
- Today page now loads its plan slots and also-due list in two parallel
  queries instead of a 3–4 query waterfall.

### Changed
- Tasks view now uses the wider desktop app frame, and the top navigation
  sits on a compact centred rail instead of spacing items across the full
  browser width.

### Fixed
- Project dropdowns in task add/edit forms are no longer clipped by the
  project card, and long project lists scroll inside the menu.

### Changed
- Projects history table: cells are now editable in-place. Each cell is a
  textarea that autosaves on blur (via the existing `upsertWeeklyNote`
  action), replacing the old click-to-expand-only behaviour that had no
  edit affordance at all.
- Projects history table columns are no longer a fixed 12-week rolling
  window. They now show only weeks where some project has a non-empty
  note, plus the current week (always). A fresh account starts with just
  one column and grows as notes accumulate — instead of showing 11 empty
  pre-history columns for a brand-new project.

### Fixed
- `OAuthAccountNotLinked` on the first GitHub sign-in. An earlier
  magic-link attempt had created an orphan `user` row (email set, no
  linked `account` record). Auth.js refuses to auto-link by default
  because in a multi-user app that would be an OAuth-takeover vector,
  but for a single-user app gated by `ALLOWED_EMAIL` the threat is
  null. Enabled `allowDangerousEmailAccountLinking: true` on the GitHub
  provider so a fresh sign-in reuses the existing user row. Also
  rewrote the misleading error-message copy on the login page — the old
  wording ("linked to a different email than expected") sent Joel to
  double-check env vars for something that was not an env-var problem.

### Changed
- Auth provider swapped from Resend magic-link to GitHub OAuth. For a
  single-user personal app the email path had too many moving parts
  (domain verification, deliverability, expiring links, silent failures).
  GitHub OAuth is one click, no email round-trip. The `ALLOWED_EMAIL`
  gate stays — we now compare it against the GitHub-linked primary email
  in the `signIn` callback. Env vars: `AUTH_RESEND_KEY` and
  `AUTH_EMAIL_FROM` are gone; `AUTH_GITHUB_ID` and `AUTH_GITHUB_SECRET`
  are new. Removed the `resend` package.

### Fixed
- Post-sign-in `ERR_TOO_MANY_REDIRECTS`. Cause: Auth.js v5 with JWT session
  strategy doesn't auto-populate `session.user.id` — `requireUserId()` bounced
  to /login, middleware saw a valid cookie and bounced back to /today, forever.
  Fix: explicit `jwt` and `session` callbacks in `src/lib/auth.config.ts` that
  copy `user.id` through the token, plus a belt-and-braces `session.user.id`
  check on the login page's server-side redirect.
- No visual feedback when clicking "Send magic link". Extracted the login form
  into `src/components/login-form.tsx`, a client component with explicit
  idle → sending → sent | error states. The server action now calls `signIn`
  with `redirect: false` so we can render a proper "Check your email"
  confirmation with the actual sent-to address and a "wrong email?" reset.
- Middleware timeouts on the magic-link callback route
  (`MIDDLEWARE_INVOCATION_TIMEOUT`). Root cause: Auth.js v5 middleware with
  `session: { strategy: "database" }` was calling the Drizzle adapter on every
  request, which uses `postgres.js` — that doesn't run on Vercel's edge
  runtime, so the DB call hung and hit the 25s middleware timeout. Fix
  splits the Auth.js config: an edge-safe `src/lib/auth.config.ts` used by
  middleware (no adapter, no postgres.js), and the full config in
  `src/lib/auth.ts` that adds the adapter and Resend provider. Also
  switched to JWT session strategy so middleware validates the auth cookie
  in-place, and excluded `/api/*` from the middleware matcher so the auth
  handler never runs through it.

### Added
- Initial scaffold: Next.js 16 App Router + TypeScript strict + Tailwind v4
  with the mockup's `@theme` tokens (paper / ink / accent / teal / P1–3),
  Space Grotesk + Inter + IBM Plex Mono fonts.
- Drizzle ORM schema and first migration covering all tables in spec §3:
  `users`, `accounts`, `sessions`, `verification_tokens`, `projects`, `tasks`,
  `tags`, `task_tags`, `project_weekly_notes`, `weekly_reviews`,
  `weekly_priorities`, `daily_plans`, `daily_plan_items`.
- Auth.js v5 with Resend magic-link provider, Drizzle adapter, single-user
  email allowlist enforced in the `signIn` callback and via `middleware.ts`.
- App shell: bottom tab nav (Today / Tasks / Projects / Review), viewport
  width switching between 420 px (mobile-first views) and 900 px for the
  Projects history table, PWA manifest.
- Today view: three numbered priority slots with dashed empty placeholders,
  "Also due today" section, inline slot picker ranked by weekly-priority →
  due date → priority.
- Tasks view: by-project ↔ all-tasks toggle, smart search bar combining
  free-text with P1/P2/P3, Next/Waiting, and tag chip filters, inline add-task
  form (Inbox pseudo-project supported).
- Projects history table: sticky project column and week headers, current
  week tinted, click-to-expand cells, inline add-project form, 12-week
  rolling window Monday-anchored to Australia/Sydney.
- Weekly Review page: streak indicator, checklist for get-clear, per-project
  card with editable notes + inline add-action + priority pick, weekly
  priorities selector with hard-capped 3, reflection textarea with autosave
  on blur, finish button.
- Review history page: reverse-chronological list of past reviews with
  completion state and reflection notes.
- Targeted vitest coverage for the pieces where silent bugs would matter:
  week bucketing / today / due labels (`src/lib/time.test.ts`), priority cap
  enforcement (`src/lib/server/priority-cap.test.ts`), streak calculation
  (`src/lib/server/streak.test.ts`).
- `initial-setup.md` covering Vercel + Neon + Resend + env vars + first
  migration + smoke test.
- `CLAUDE.md` capturing project conventions for future sessions.
- Seed script (`pnpm db:seed`) mirroring the mockup's fixture projects and
  weekly notes for a fresh dev database.
