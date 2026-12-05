# Required Chrome Recorder evidence

The course file cypressAI-TEST.docx requires a Chrome DevTools Recorder JSON export and conversion with @cypress/chrome-recorder. The included Cypress MP4 is a genuine automated E2E test recording. It does not replace that specific Recorder JSON export.

The managed browser interface available for this task does not expose the DevTools Recorder panel or extension installation. Complete this short step in Chrome on your Windows computer:

1. Open https://campusconnect-dylan-malala.vercel.app/ in Chrome.
2. Press Ctrl+Shift+J. In DevTools choose More tools > Recorder, or use Ctrl+Shift+P, type Show Recorder and press Enter.
3. Choose Create a new recording. Name it CampusConnect. Keep the default selector settings. Start recording.
4. Open Browse, then Sign in and the registration page. Return Home. You can record public navigation without typing passwords.
5. Stop recording. Capture a screenshot showing the Recorder steps and visible application. Export as JSON and save it as CampusConnect.json in this project folder.
6. In the project folder run: npx @cypress/chrome-recorder CampusConnect.json
7. Keep the generated .cy.js file with the JSON. If necessary put the generated test in cypress/e2e and update the recorded URL to the configured base URL. Run it with npx cypress run --spec cypress/e2e/CampusConnect.cy.js.
8. Add the JSON, generated test, Recorder-panel screenshot and passing test screenshot to evidence/recorder. The package already includes @cypress/chrome-recorder and an independently authored, executed full-workflow Cypress suite.

Do not create a JSON file by hand and present it as a browser recording. If the AI Cypress extension in the course lab is unavailable, ask the instructor whether the built-in Recorder export plus the converter satisfies the requirement.
