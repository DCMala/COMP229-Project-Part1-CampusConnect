# Genuine release evidence

- Unit tests: seven React component tests passed (Vitest + React Testing Library).
- API tests: six substantive scenarios plus the parent test, seven reported passes, against a real MongoDB 7.0.24 replica set.
- Cypress: both browser scenarios passed. GitHub Actions run: https://github.com/DCMala/COMP229-Project-Part1-CampusConnect/actions/runs/47576466343
- CI/CD content PR checks passed: https://github.com/DCMala/COMP229-Project-Part1-CampusConnect/actions/runs/47577610651
- Production: browser verification covered registration, login, logout, authenticated menus, member directory, profile update, report create/read/update/resolve/delete and account deletion.
- Same live URL before/after the PR #2 merge: https://campusconnect-dylan-malala.vercel.app/
- The production test account and report were disposable and were removed.
- Health checks returned HTTP 200 with database connected; one initial transient 503 also appears honestly in the captured health log.

Files in the submission package:

- evidence/unit-results.txt, api-results.txt and build-results.txt: actual local command output.
- evidence/github-actions-passing.log: raw successful GitHub Actions job output.
- evidence/verified-ci/cypress/screenshots: genuine screenshots downloaded from the passing CI artifact.
- evidence/verified-ci/cypress/videos/campusconnect.cy.js.mp4: genuine Cypress execution video.
- evidence/production: actual live browser screenshots, unit-test result page and Agile board snapshot.
- evidence/performance.json: measured original/optimized logo byte counts.
- evidence/live-health-checks.json: actual external health requests.

The recorder JSON and converted test from Chrome DevTools have not been generated. Do not relabel the authored E2E source or its execution MP4 as a DevTools export. See RECORDER-STEPS.md for the remaining course-specific recording step.
