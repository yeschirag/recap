# Course workspace UI

The owner requested the full course workspace while ingestion is paused. Run `pnpm dev`, open http://127.0.0.1:5173 and use the existing local test account. Credentials are in ignored `.recap-test-login.json`; never copy them into tracked docs. Select a course, join its local demo section, then choose **Open workspace**.

## Routes and flow

The workspace lives at `/courses/:courseId/sections/:sectionId/:view`. Views are `overview`, `materials`, `ask` and `practice`. Section membership comes from the authenticated API. A direct link to an unenrolled or unknown section shows the enrollment gate. Unknown workspace views offer a route back to the overview.

- Overview opens source previews, a sample conversation and practice. All courses returns to the catalog to choose or leave a section.
- Materials supports search, source-type filtering, empty states and file selection by picker or drag and drop. PDF, PPTX, PNG and JPG are accepted, with a 25 MB per-file limit and ten files per selection batch. Invalid selections show a recovery message. Device-only entries can be removed.
- Source dialogs have page navigation, keyboard focus containment, Escape dismissal and return focus to the opener. The displayed pages are authored HTML samples, not original uploaded page images.
- Ask Recap has an authored binary-search conversation with a source citation opening page 2. Saving an answer lasts for this workspace visit. Submitting a typed question shows it with an explicit explanation that no answer was generated or saved.
- Practice has three authored flashcards with reveal/review/navigation and a three-question quiz. Quiz scoring is deterministic in the browser; feedback explains each answer and the quiz can be restarted.
- Hide samples exposes the empty workspace without discarding device-only file entries. Load samples restores the example pack.

## What is real and what is a preview

Local authentication, official curriculum catalog, joining/leaving a demo section and membership checks use the existing backend. Demo instructors and terms remain explicitly labeled.

Sample content is programming material authored for the interface; it is not official institute teaching material or a claim about the selected course. File contents never leave the device. The preview retains only filename, size and chosen source type in React memory, and does not parse or render selected files. It does not simulate uploading, OCR, indexing or AI generation. Local entries, questions, saved answers and study progress reset when the workspace unmounts or the page reloads. There are no voice, ingestion or model-provider calls.

## Components and dependencies

The UI extends the existing warm paper, ink and olive palette, Lora headings and DM Sans interface typography. The original `DESIGN.md` is preserved.

- `@radix-ui/react-dialog@1.3.1`: accessible modal focus management, keyboard dismissal and background inertness. The local wrapper uses the composition documented by [Radix](https://www.radix-ui.com/primitives/docs/components/dialog) and [shadcn/ui](https://ui.shadcn.com/docs/components/radix/dialog), with original Recap CSS; it was not installed through the shadcn CLI.
- `lucide-react@1.87.0`: a consistent, tree-shaken icon set for navigation and actions.

Reviewed [Aceternity File Upload](https://ui.aceternity.com/components/file-upload) for a clear picker/drop area and paper interaction, and [React Bits Stepper](https://reactbits.dev/components/stepper) for progressive flows. The implementation uses original React/CSS and does not copy either component's source or add their motion dependencies. Reading surfaces keep a static background. Dialog and card feedback respect reduced motion.

## Verification

The browser runner is `/tmp/playwright-test-recap-workspace.js`, executed with the installed Playwright skill. Captures are in ignored `.impeccable/review/workspace-*.png`. The final results and any limitations are recorded in `project.md`.
