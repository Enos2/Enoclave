<!-- =========================================================================
Project : Enoclave - private, end-to-end encrypted web chat
File    : docs/FRONTEND-ADMIN.md
Purpose : How moderation works in the web app, for operators and reviewers:
          creating administrators, what the console shows, how reporting works for
          users, what moderators can and cannot see, and the accessibility and theme
          features. Complements docs/API.md (the admin endpoints) and
          docs/FRONTEND.md (how to add admin tabs).
========================================================================== -->
# Moderation, reporting, appearance and accessibility

## Becoming an administrator
Only on the server, with database access: `cd server; npm run admin -- <username>` (and `-- <username> --revoke`). The flag lives on the account row, is read from the database on every request and cannot be set through the API. After granting it, reload the app: the **Admin** entry appears in the menu. Everyone else gets 404 from every admin endpoint.

## The console (`#/admin`)
| Tab | What it shows |
|---|---|
| Overview | aggregate numbers only: accounts, activity, stored file bytes, open/flagged reports, database latency, uptime, memory |
| Reports | filter by status / flagged; full detail with two evidence boxes; Dismiss or Mark actioned (final); suspend the person (closes the report as actioned) |
| Users | search by username prefix; suspend or lift; admins cannot be suspended |
| Audit trail | every moderation decision of the last year |
A new tab is one file in `src/plugins/adminSections/*.jsx` exporting `title` and a component.

## What moderators can and cannot see
- **Recorded by the server** (trustworthy): who sent it, when, and the encrypted message. The server cannot read it and neither can the console.
- **Written by the reporter** (unverified): only if the reporter ticked "include the text". It is a safe preview: file and voice messages become a label, never their raw content (which contains the file's decryption key).
- The reported person is never told about a report.

## Safeguards built in
Five different people reporting one person within 24 hours FLAGS the reports for review: nothing is suspended automatically. A suspension needs a reason and a length (the server requires the length explicitly; the console asks for confirmation for "Permanent"). Suspending ends every session and cuts live connections. Resolved reports are deleted after 180 days, the audit trail after one year.

## Appearance
Settings > Appearance: light, dark or follow the device. Stored in this browser only (localStorage `enoclave-theme`).

## Accessibility
Skip-to-content button, labelled landmarks, `aria-current` in the menu, a hidden live region that reads NEW messages of the open chat (history is not read out), modal dialogs with focus trapping and Escape, thick focus rings, reduced-motion support, high-contrast (forced colors) borders and 40 px touch targets. Not done yet: a translation layer (all text is English) and a full screen-reader pass of every screen with real assistive technology.

<!-- File: docs/FRONTEND-ADMIN.md -->
<!-- End of file -->