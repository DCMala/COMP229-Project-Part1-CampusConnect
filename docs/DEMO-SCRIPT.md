# CampusConnect - Project Part 2 Part A demonstration

Dylan Chibu Malala - 301533025  
COMP229 - Web Application Development  
Sole developer, individual participation approved by the instructor.

Target duration: 7-8 minutes. Record your own voice and screen at 1920 x 1080 if possible. Use the two-slide deck first, then switch to the application and VS Code. Never display .env files or cloud environment-variable values. Upload the finished recording as an unlisted YouTube video and paste the actual URL into your submission.

## 0:00-0:35 - Slide 1

“Hello, my name is Dylan Chibu Malala, student ID 301533025. This is CampusConnect, a Campus Lost and Found Management System for COMP229 Web Application Development. I am the sole developer, with individual participation approved by the instructor. This demonstration covers the second release for Project Part 2.”

## 0:35-0:55 - Slide 2

“My role covers the React interface, Express API, MongoDB models, testing and documentation. I will demonstrate the member journey and report management, then explain the code connecting the frontend and backend.”

## 0:55-1:40 - Home and browse

Open Home, identify the existing CampusConnect logo and recent reports. Open Browse. Search for an item or campus location and apply type, category and status filters. Open a report.

“Visitors can browse reports without an account. Each report shows the item, campus location, category and status. The search form sends filters to the Express API, which retrieves matching MongoDB records with pagination.”

## 1:40-2:35 - Registration and authenticated navigation

Choose Post a report while signed out. Show the Sign In redirect and switch to registration. Use a new demonstration email and a password you do not reuse elsewhere. Register. Show Browse, My reports, Users, My profile and Sign out.

“A visitor must register or sign in before posting. After authentication, the app returns to the report form. The navigation changes to show member views and indicates the current page. Passwords are hashed with bcrypt. The API issues a JWT with a two-hour expiry.”

## 2:35-3:50 - Report CRUD

Create a clearly labelled demonstration report. Open it, edit the description, mark it Resolved and save. Open My reports and show the saved record. Confirm deletion and show that it disappears.

“This is the full create, read, update and delete workflow. Required fields and length limits help prevent incomplete reports. The backend assigns ownership from the authenticated account, rather than trusting an owner ID supplied by the browser. Only that owner can edit or delete the report.”

## 3:50-4:40 - Users and profile CRUD

Open Users and then My profile. Update the display name, save and show the confirmation. Explain that registration creates the account, the profile reads it, Save updates it and Delete account removes it with its reports. Demonstrate deletion near the end so the account remains available during the code walkthrough.

“The member directory shares display names while keeping email addresses private. Each user manages their own account. Account deletion and report cleanup run in one MongoDB transaction.”

## 4:40-6:20 - Code walkthrough

In VS Code open src/main.jsx, src/components.jsx, server/routes/index.js, server/controllers/reports.js, server/controllers/users.js and server/models/index.js. Show only the relevant blocks.

“The React forms use controlled state. The API helper sends JSON requests to Express and includes the bearer token for protected actions. Express routes connect those requests to controllers. Mongoose schemas validate the user and report data. The report controller validates filters, checks ownership and returns errors with appropriate HTTP status codes. Session versions in MongoDB let the server reject tokens after sign-out. Protected routes also verify that the account still exists.”

Briefly show src/components.test.jsx and scripts/api.test.js.

“The component tests check accessible errors, controlled fields, report links and safe display of untrusted text. The API suite uses a real MongoDB replica set and verifies registration, duplicate-email rejection, authentication, report CRUD, ownership restrictions, member privacy, logout revocation and account cleanup. The final-release Cypress workflow exercises the application in a browser.”

## 6:20-7:15 - Logout, login, account deletion and board

Sign out and show Home. Sign in again, then open My profile and delete the demonstration account. Show the project repository, feature branch or PR, and Agile backlog/board.

“Signing out clears the browser session and invalidates the account's current tokens on the server. Deleting the account removes its reports as well. The repository records release work, and the backlog tracks implemented features and remaining work.”

## 7:15-7:40 - Close

“This completes the second-release demonstration of CampusConnect. The submission includes the source code, design document and backlog. Thank you.”

## Before uploading

Watch the full recording once. Confirm clear sound, readable code, all required pages working and a duration between five and ten minutes. The Part B brief does not require an additional demo video; Project Part 3 has its own comprehensive video requirement.
