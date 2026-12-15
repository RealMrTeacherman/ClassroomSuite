# Classroom suite

Five tools for one second-grade classroom, sharing one origin and one roster:

| Path | What it is |
|---|---|
| `/` | Launcher |
| `/gradebook/` | Standards gradebook: Enter marks, Skill groups, Math goal, Students, ORF reading progress, Conferences, Report card, Setup (iReady comes in there) |
| `/planner/` | Lesson planner: Today, Week, Settings, sub plans, and files and links on each lesson |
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
