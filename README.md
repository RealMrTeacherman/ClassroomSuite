# Classroom suite

Five tools for one second-grade classroom, sharing one origin and one roster:

| Path | What it is |
|---|---|
| `/` | Launcher |
| `/gradebook/` | Standards gradebook: Enter marks, Skill groups, Math goal, Students, ORF reading progress, Conferences, Report card, Setup (iReady comes in there) |
| `/planner/` | Lesson planner: Today, Week (a planning grid), Year (pacing against the calendar), Settings, sub plans, a prep list for tomorrow, and files and links on each lesson |
| `/fluency/` | Oral reading fluency: Assess and Passages |
| `/groups/` | Small groups: the math rotation board (2 to 6 groups, each with its own name, station, picture and colour, set in Setup), reading cards, Walk to WIN slides |

They install together as one app ("Classroom"), work offline, and keep their
data in the browser. Shared files sit at the root: `sw.js`, `suite-theme.css`,
`suite-sync.js`, `suite-planner-sync.js`, `suite-nav.js`, `suite-boot.js` and
the icons.

## The look

`suite-theme.css` holds the palette, type and spacing for every tool.
Saturated colour is kept for the 1–4 marks; everything else is type, spacing
and one hairline. IBM Plex Sans, with Plex Serif for titles and reading
passages, cached by the service worker after the first visit. Print is black
on white.

## Putting it online

It is hosted on **GitHub Pages** from a public repository. The contents of
this folder go at the repository root, `.nojekyll` included. Every path is
relative and every manifest's scope is the suite root, so the folder works at
a domain root or in a subfolder such as `user.github.io/classroom/`.

Some school networks block whole hosts (`*.pages.dev`, for one). Check
`chrome://policy` → URLBlocklist before moving it anywhere else.

**Updating.** `npm run build` stamps `sw.js` with a name computed from the
files, so a changed site always reaches devices; `npm test` fails if the
stamp is stale. Open the app and it offers a reload. To see what a device is
running: Gradebook → Setup → This device. If a change does not appear,
DevTools → Application → Service Workers → Unregister, then reload (your
data is untouched).

## Installing it

Open any tool and choose **Install** in the corner switcher (Chrome or Edge),
or Safari → Share → *Add to Home Screen* on an iPhone or iPad. It installs
once, as one app, at the suite root. On iOS each home-screen app keeps its
own storage, so a new icon means removing and re-adding the app: back up
first. Installing is a convenience: everything works in a bookmarked tab too.

## When a student leaves and another joins

Gradebook → Setup → Roster → **Swap** on the child who left. Type the new
child's name (and student ID, ELD if it applies) and press Swap. The new
child goes on the roster and, unless you untick the box, takes the old one's
spot on the math board and in every unit's reading groups. The child who
left is not erased: they and their marks, iReady, readings and missing work
move to **Left the class** on Setup, off every list, board and the ORF
picker, and **Bring back** returns all of it. Leave the name boxes empty to
move a child to Left the class with no one new. (v166, `gradebook/gb-swap.js`)

## Moving your data

Everything saves on the device as you work.

**A backup file** carries all of it: Sync → **Save a backup** (into
Downloads on a computer; Save to Files on a phone). On another device, Sync
→ **Restore a backup** replaces what is there with the file, and can be
undone. Keep a recent one somewhere safe.

**Live, through Firebase:** Sync → **Planner sync**, signed in with your
Firebase email and password. The planner, the math board, the reading cards,
the Walk to WIN slides and lesson files reach your other devices within
seconds; the boards carry children by id only, and everything typed is checked
for a child's name before it leaves the device. Every computer, the one that
projects included, can change the planner, the boards, the Walk to WIN slides
and lesson files (since v165 there is no view-only display). Security rules:
`tools/firestore.rules`: put each sign-in's user ID in it and publish it.

Merges are three-way: whichever device actually changed a thing wins. **Back
up anyway** (Setup → *Save a backup file*): a mistake syncs too.

## The planner, since v169

- **Today** is shorter. A guide's targets, standards and materials fold
  after the first day you see them (*Show targets...* opens them). On a
  wide screen the card no longer repeats the blocks the sidebar shows.
  Plain blocks (recess, lunch, specials) take a note from a small **+**.
  Subjects with no block today sit in one line at the bottom ("Not on
  today's schedule: ..."). Your notes box comes first on each card, in an
  outline. Under the date, a line says what *Suggested*, *Draft* and
  *Saved* mean for that day.
- **Copy notes from last Tuesday** fills a day's empty note boxes from the
  same weekday before. **Recurring notes** (Settings) show on the days and
  subjects you pick ("Library books due" every Tuesday).
- **Prep for tomorrow** (Today, under *Save this day*): one list of the next
  school day's Reveal materials and teaching resources, Benchmark texts and
  decodables, the files on each lesson, and your notes, to tick off. Add
  your own items. Kept on that day, so it syncs.
- **Week** is a grid: subjects down the side, days across. Step a lesson,
  type a note, skip or add a subject on any day of the week, without
  opening the day. An untouched day becomes a draft when you change it.
- **Year**: every subject with units against this year's calendar. A strip
  of the school weeks shows what was taught, where the current pace puts
  each unit, and where the guide itself would be; under it, plain
  sentences ("At this pace Unit 5 ends after Winter Break, on Thu 1/7")
  and a table of every unit. Reading cards now show *Unit 2 · day 7 of 15*,
  as Math does.
  It follows your start points: a day ahead set to the first day of a unit
  (Reading U6 · W1 · D1 on 2/1). It says which units get spare days or are
  cut short by them, and lists days planned ahead at an earlier lesson.
- **From the rest of the suite.** On a day with a Math or Reading
  small-groups block, the card lists today's groups from the Small groups
  board (looked up by id, shown only). A Math or Reading lesson that
  teaches a standard with no marks yet says so ("2.OA.C.4: not yet
  assessed in the gradebook"). Assessment windows added in Settings show
  on the days, the Week grid and the Year tab.
- **Days planned ahead** keep only what you set. A lesson the planner
  filled in carries a copy of its suggestion; on a day still ahead it is
  worked out again from where the subject really is. So saving 2/1 to start
  Reading Unit 6 no longer pins Math to wherever Math was when you saved it.
  Once on each device, positions already saved ahead that are earlier than
  the subject's next lesson are treated the same way.
- **Phone**: a *Now / Next* strip at the top, flags that wrap, and the
  update notice at the top of the screen.
- **Settings**: add and remove subjects; the school calendar (first and
  last day, days off, early release, assessment windows) is editable and
  syncs; *Start a new school year...* sets a fresh calendar and moves every
  subject back to its start, keeping lesson files and notes. The schedule
  editor takes times with AM and PM (7:00 AM to 6:59 PM), and blocks can be
  dragged or moved up and down, keeping their lengths.

## Lesson files and links

On a lesson card, **Add files & links** (or **Files & links**). Drop, paste or
choose files, or paste a link or a note, for this lesson, this week, or every
lesson in the unit. They belong to the curriculum lesson (Reveal U3 L4,
Benchmark U2 W3 D1), not the date, so they move with the lesson and are there
next year. With Planner sync on they reach every device, and the display opens
them; without it they stay on this device. Up to 20 MB a file. Curriculum
resources only: file names, links and notes are checked for children's names,
but a file's contents are not.

## Sub plans

In the planner, the **Sub plan** button. A full plan (block by block, from the
planner's schedule and lessons) or a one-pager. Each day's lesson targets and
materials can be edited for that day. **The published files hold no standing
notes**: names and behaviour notes load from a private JSON kept outside the
repository (Sub plan → *Load standing notes*).

Since v168:

- **This day's schedule.** Sub plan → *Change it for this day* (or *Change
  this day's schedule* on Today) gives one date its own blocks: longer
  rounds, a block dropped, an assembly added. The usual weekday is not
  touched; *Back to the usual* undoes it. Kept on the planner's day
  (`blocks`), so it syncs with the day.
- **For the sub, on the lesson.** Each lesson in *This day's lessons* has a
  box for the sub, kept on the curriculum position (the same keys as Files &
  links), so it prints whenever that lesson is taught, next year too. Open
  subjects (WIN, Science, Health) keep theirs for the day.
- **Backups by unit.** A backup for a block within a unit ("Math warm-up,
  all of Unit 5") replaces the block's general *If you cannot find it*
  while that unit runs.
- **Saved lessons.** A Wayfinder story or a directed drawing, saved once and
  put on any day.
- **The printout** opens with a quick-reference table and the day at a
  glance, then the blocks (morning, afternoon), groups, behaviour, students
  (what to know, what works), and every backup in one table at the end.
  Walk to WIN is grouped by room. *Before you print* lists empty blocks and
  missing backups. *Copy as a doc* puts the full plan on the clipboard with
  its formatting.

Sub notes, backups and saved lessons live in the standing notes
(`suite:subplan:v1`), so *Save standing notes* carries them too.

## Report card, and Synergy

Marks are typed into Synergy (it has no import open to us). The **Report
card** tab gets them ready: the class as a grid, one column per standard, a
mark per child figured by **power law** over the year so far (assignments,
iReady and ORF together; the plain average, flagged, when there are fewer
than 3 scores). Click a mark to see every score behind it, or set it
yourself. **Copy column**, **Print entry sheet** and **Download CSV** make the
typing quick. The same marks feed Conferences, Math goal and Skill groups;
how they're figured is in Setup › Term marks.

**Conferences** prints a sheet per child for families: Reading, then Math,
each with the latest iReady placement, the report card marks so far, and one
thing to work on at home (picked from the lowest mark; you can change it).

## Data, plainly

Rosters, marks, plans and running records live in your browser and your own
sync file. With Planner sync on, the planner, the boards (by id) and lesson
files also sit in your own Firebase project. No student name is ever in this
repository: it is public.
