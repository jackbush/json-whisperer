# JSON Whisperer
We're making a tool to validate JSON objects. It's simple, privacy-first, and nothing leaves the user browser.

## Page structure
- Full-page layout using dark mode, monospaced fonts throughout, vaporwave-style terminal aesthetic with slightly pastel colours to be easy on the eyes. use some light ornamentation (think carats, chevrons, chunky undelrines, square brackets, outlines). 24px gutter the whole way around the page.
- Fixed top bar with white bounding box border. Title (JSON Validator) and privacy-focussed tagline on left.
- Fixed bottom bar with status. Top-level indicator on left with four states: No content, Checking in progress, Content is valid JSON, Content is not valid JSON (give them short names and style as a colour-coded badge). When content is not valid JSON, add secondary information of number of issues, and number of issues that can be automatically addressed with an action to fix them.
- Main component is a fixed box with a white border that takes up the rest of the screen. 24px gutter between this and top/bottom bars. This is where people paste the text to be checked into. give line numbers, style the scroll bar to match terminal aesthetic. Hide the scroll bar unless it's needed. This component may be similar to a textarea but should not have an 'outline' state as most interactions happen inside this box and it'll add confusion.

## Behaviour
- On load, text input in main component is autofocussed with a blinking carat and pale placeholer text instuctions to paste content to be checked here (write some better microcopy than this, to be as clear as possible, user friendly, and short)
- When content is added by paste, it's checked instantly. Overall status updates. Pasted content shows indicators against lines with issues. Highlight specific problem characters where 100% confident they're the issue (e.g. invalid keys, unpaired brackets).
- When the test being checked is not valid JSON, add a count of these issues in the status box (bottom of screen)
- If some issues are auto-addressable, surface this with an option to fix. If there are no auto-addressable issues, display an empty state message along the lines of "no issues can be fixed magically". If the user clicks the magic fix option, show a summary message "21 issues fixed with magic" for three seconds then revert to the empty message. All issue counts should be resolved to new numbers.
- Hovering mouse on the line error indicator shows a tooltip describing what's wrong in that line. Line error indicators are tab-able for keyboard users.
- If user types into the main component, update the status to 'checking' but debounce for ~1000ms before actually checking again to avoid jitter/performance issues.

## Considerations
- Should pass AA accessibility standards (except the main component outline, known omission)
- Should be responsive but ultimately desktop-first
- Should have tests to check key functionality
- Should be deployable via github pages workflow
- Should be privacy-first, with no data leaving the user's browser (to back-end or external APIs)

## Future additions
- Copy result to clipboard button
- Clear editor button
- Prettify/format JSON button
