# Accessibility checklist: WCAG 2.2, levels A and AA

A manual check of Grounded Themes against all 55 WCAG 2.2 success criteria at levels A and AA. Each row says what the criterion means on this page and how to check it. Fill in **Result** with one of these:
- **Pass**
- **Fail** (add a note)
- **N/A** (the page has nothing the criterion applies to; the row says why)

Automated tests cover only part of a criterion, so the "Already covered" column lists supporting evidence, not a pass.

**Setup.** Use the latest deployment, a Mac with Safari and Chrome, and the iPhone. Run the sample once so the results are on screen, then open one note's closest matches.

**Tools:**
- **Keyboard:** Tab, Shift+Tab, Enter and Space. In Safari, first turn on Settings → Advanced → "Press Tab to highlight each item on a webpage".
- **VoiceOver:** Cmd+F5 on the Mac. On the iPhone: Settings → Accessibility → VoiceOver.
- **Zoom:** Cmd + and Cmd − in the browser.
- **Contrast:** any contrast checker. For example, Chrome DevTools shows the ratio in the color picker of the Elements panel.
- **Text spacing:** the bookmarklet from [https://www.html5accessibility.com/tests/tsbookmarklet.html](https://www.html5accessibility.com/tests/tsbookmarklet.html), or the CSS in row 1.4.12.

**States to look at:**
1. The page as it first loads.
2. A run in progress.
3. The results.
4. An open note.
5. An error.

To force an error, block `huggingface.co` in Chrome DevTools: Network → right-click a request → Block request domain. Then clear the site data and run.

Tested by: ______  Date: ______  Deployment or commit: ______

## 1. Perceivable

| # | Criterion | Level | What to check on this page | How | Already covered | Result |
|---|---|---|---|---|---|---|
| 1.1.1 | Non-text content | A | Every non-text item has a text alternative or is decorative. The note arrows (CSS) and the progress bar are the only non-text items. | VoiceOver: the arrows aren't read, and the progress bar reads "Finding themes" with its step. | axe: images, labels | |
| 1.2.1 | Audio-only and video-only (prerecorded) | A | N/A: no audio or video. | — | — | N/A |
| 1.2.2 | Captions (prerecorded) | A | N/A: no video. | — | — | N/A |
| 1.2.3 | Audio description or media alternative (prerecorded) | A | N/A: no video. | — | — | N/A |
| 1.2.4 | Captions (live) | AA | N/A: no live media. | — | — | N/A |
| 1.2.5 | Audio description (prerecorded) | AA | N/A: no video. | — | — | N/A |
| 1.3.1 | Info and relationships | A | Structure shown visually is also in the markup. Check: the heading levels (title, card headings, "Themes", one heading per theme), the lists of themes, notes, keyphrases and matches, the "Paste notes" label tied to the text box, and the hint "One note per line" read with it. | VoiceOver rotor (VO+U): headings and form controls are listed. Focus the text box: VoiceOver reads the label, then the hint. | axe | |
| 1.3.2 | Meaningful sequence | A | Reading order matches visual order: sample card, your-notes card, download note, progress, results. An open note's matches are read right after the note. | Read the whole page with VO+A, or swipe through on the iPhone. | — | |
| 1.3.3 | Sensory characteristics | A | Instructions don't rely only on shape, position, color or sound. For example, "Select a note to see its closest matches" doesn't say "the arrow on the left". | Read the status and hint text. | — | |
| 1.3.4 | Orientation | AA | Works in portrait and landscape on the iPhone. | Rotate the phone in each state. | — | |
| 1.3.5 | Identify input purpose | AA | Applies only to fields that collect information about the user (name, email and so on). The notes text box isn't one, so N/A unless such a field is added. | — | — | N/A |
| 1.4.1 | Use of color | A | Color isn't the only way to tell things apart. An open note also has a down arrow and bold text, and disabled buttons also say so to assistive technology. | Look in grayscale (macOS: System Settings → Accessibility → Display → Color filters → Grayscale). | — | |
| 1.4.2 | Audio control | A | N/A: no audio. | — | — | N/A |
| 1.4.3 | Contrast (minimum) | AA | Text is at least 4.5:1 against its background, or 3:1 for large text, in light and dark mode. Include the muted hint and status text, the keyphrase chips, the similarity scores and the button text. Disabled buttons are exempt. | Contrast checker on each, in both color schemes (macOS: System Settings → Appearance). | axe in light and dark; the reviewer measured 5.8:1 or higher for muted text | |
| 1.4.4 | Resize text | AA | At 200% browser zoom, all text and controls still work, with nothing cut off or overlapping. | Cmd + until 200%, then go through every state. | — | |
| 1.4.5 | Images of text | AA | N/A: no images of text. | — | — | N/A |
| 1.4.10 | Reflow | AA | At 320 CSS px wide (a 1280 px window at 400% zoom), there's no sideways scrolling, even for a note with a long link. | Cmd + until 400% at 1280 px, or Responsive mode at 320 px wide. | e2e test at 320 px with a long note | |
| 1.4.11 | Non-text contrast | AA | Component edges and states are at least 3:1 against what is next to them. Check the text box border, the outline of the "Find themes" button, the focus ring, the progress bar, and the note arrows (which show open or closed). | Contrast checker on each, in both color schemes. | the reviewer measured the border and focus ring | |
| 1.4.12 | Text spacing | AA | Nothing is cut off or overlaps with line height 1.5, paragraph spacing 2× font size, letter spacing 0.12em and word spacing 0.16em. | Run the bookmarklet, or add `* { line-height:1.5 !important; letter-spacing:.12em !important; word-spacing:.16em !important } p { margin-bottom:2em !important }` in DevTools. | — | |
| 1.4.13 | Content on hover or focus | AA | N/A unless something appears on hover or focus. Today nothing does (no tooltips). | Hover and Tab over every control. | — | |

## 2. Operable

| # | Criterion | Level | What to check on this page | How | Already covered | Result |
|---|---|---|---|---|---|---|
| 2.1.1 | Keyboard | A | Everything works by keyboard: run the sample, paste and find themes, open and close each note, Retry and the other error buttons, and open "Technical details". | Mouse unplugged or untouched. Tab, Enter, Space. | e2e keyboard test (sample run and a note) | |
| 2.1.2 | No keyboard trap | A | Focus can always move on with Tab and Shift+Tab, including out of the text box. | Tab through the whole page in every state. | — | |
| 2.1.4 | Character key shortcuts | A | N/A: no single-key shortcuts. | — | — | N/A |
| 2.2.1 | Timing adjustable | A | N/A: no time limits. | — | — | N/A |
| 2.2.2 | Pause, stop, hide | A | Nothing moves, blinks or scrolls by itself for more than 5 seconds. The progress bar runs only during a run and ends with it, which counts as part of the activity. | Watch a full first run. | — | |
| 2.3.1 | Three flashes or below threshold | A | Nothing flashes. | Watch every state. | — | |
| 2.4.1 | Bypass blocks | A | Repeated blocks can be skipped. There's no navigation, the page has one main region, and VoiceOver users can jump by heading. Pass unless a header or navigation is added. | VoiceOver rotor: headings and landmarks. | — | |
| 2.4.2 | Page titled | A | The browser tab title describes the page ("Grounded Themes"). | Look at the tab. | axe (document title) | |
| 2.4.3 | Focus order | A | Focus moves in a logical order. After a run, focus moves to the "Themes" heading; Tab then reaches the first note. On an error, focus moves to Retry. Retry returns focus to the button you used. | Keyboard through a run, an error and a retry. | e2e keyboard test; reviewer probe | |
| 2.4.4 | Link purpose (in context) | A | Every link's purpose is clear from its text or context. Today the only links are in the README, not on the page, so N/A unless links are added. | — | — | N/A |
| 2.4.5 | Multiple ways | AA | N/A: applies to a set of pages, and this is a single page. | — | — | N/A |
| 2.4.6 | Headings and labels | AA | Headings and labels describe their content: "Try the sample", "Use your own notes", "Paste notes", "Themes", each theme name, "Most similar notes". | Read them in the VoiceOver rotor. | — | |
| 2.4.7 | Focus visible | AA | A clear focus indicator shows on every control, in light and dark mode, in Safari and Chrome. | Tab through every state. | — | |
| 2.4.11 | Focus not obscured (minimum) | AA | The focused control is never fully hidden, for example by a sticky element. The page has no sticky elements, so check at 200% zoom and on the iPhone with an external keyboard if you have one. | Tab at 200% zoom. | — | |
| 2.5.1 | Pointer gestures | A | Everything works with a single tap or click: no swipes, pinches or multi-finger gestures. | Use with taps only. | — | |
| 2.5.2 | Pointer cancellation | A | Actions run on release, not on press. Native buttons do this: press, slide off and release, and nothing should happen. | Try on a button. | — | |
| 2.5.3 | Label in name | A | Each control's spoken name contains its visible text. For example, "Run on the sample" is read as "Run on the sample", and each note button is read as the note's text. | VoiceOver on each control. | e2e tests find controls by visible name | |
| 2.5.4 | Motion actuation | A | N/A: nothing responds to shaking or tilting. | — | — | N/A |
| 2.5.7 | Dragging movements | AA | N/A: nothing needs dragging. The text box resize handle is optional. | — | — | N/A |
| 2.5.8 | Target size (minimum) | AA | Click and tap targets are at least 24 × 24 CSS px, or spaced so a 24 px circle fits. Buttons and notes are 44 px tall. Check the "Technical details" toggle in the error message. | DevTools: inspect the sizes. | — | |

## 3. Understandable

| # | Criterion | Level | What to check on this page | How | Already covered | Result |
|---|---|---|---|---|---|---|
| 3.1.1 | Language of page | A | The page language is set (`lang="en"`). | DevTools: the `<html>` element. | axe | |
| 3.1.2 | Language of parts | AA | N/A unless part of the page is in another language. Notes a user pastes are their content and are out of scope. | — | — | N/A |
| 3.2.1 | On focus | A | Moving focus onto anything doesn't start a run or change the page. | Tab slowly through every control. | — | |
| 3.2.2 | On input | A | Typing in the text box doesn't start anything; only a button does. | Type and paste in the text box. | — | |
| 3.2.3 | Consistent navigation | AA | N/A: single page, no navigation. | — | — | N/A |
| 3.2.4 | Consistent identification | AA | N/A in the multi-page sense. Within the page, the same function always has the same name, for example "Retry" everywhere. | — | — | N/A |
| 3.2.6 | Consistent help | A | N/A: the page offers no help mechanism such as a contact link or chat. | — | — | N/A |
| 3.3.1 | Error identification | A | Errors are described in text: too few notes (in the status line), a blocked download, not enough storage, and a browser without WebAssembly. Each says what went wrong. | Trigger each error you can: paste one note; block huggingface.co. | e2e error tests check the wording | |
| 3.3.2 | Labels or instructions | A | The text box has a visible label and says what to enter ("One note per line, at least two notes"). | Look and listen. | — | |
| 3.3.3 | Error suggestion | AA | Each error says how to fix it: add notes, allow the listed site and retry, or run without saving the model. | Read each error message. | e2e error tests | |
| 3.3.4 | Error prevention (binding commitments, financial, data) | AA | N/A: no binding commitments, payments or changes to stored user data. | — | — | N/A |
| 3.3.7 | Redundant entry | A | N/A: no multi-step process asks for the same information twice. Notes stay in the text box between runs. | — | — | N/A |
| 3.3.8 | Accessible authentication (minimum) | AA | N/A: no sign-in. | — | — | N/A |

## 4. Robust

| # | Criterion | Level | What to check on this page | How | Already covered | Result |
|---|---|---|---|---|---|---|
| 4.1.2 | Name, role, value | A | Every control has a correct name, role and state. Each note button reads "collapsed" or "expanded". Buttons read "dimmed" or "unavailable" while a run is in progress. The progress bar reads its step. "Technical details" reads collapsed or expanded. | VoiceOver on each control in each state, on the Mac and the iPhone. | axe; e2e checks `aria-expanded` | |
| 4.1.3 | Status messages | AA | Status changes are announced without moving focus: download progress (at most every 10%), each stage, and the final "… notes embedded … grouped into … themes". Errors are announced as alerts. | VoiceOver on, run the sample, and listen without touching anything. | — | |

## After the check

- If every row is Pass or N/A, the README can say "meets WCAG 2.2 AA (manual audit on DATE, see docs/accessibility-checklist.md)" instead of "designed to meet".
- For each Fail, open an issue with the criterion number, the state and what happened.
- Recheck when the page changes in a way the row describes. Upcoming slices add generated labels, file import, export and an explainer, so their rows will need a new pass.
