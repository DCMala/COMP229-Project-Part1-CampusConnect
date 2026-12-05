import { defineConfig } from 'cypress';
export default defineConfig({ video: true, screenshotOnRunFailure: true, screenshotsFolder: 'evidence/cypress/screenshots', videosFolder: 'evidence/cypress/videos', e2e: { baseUrl: process.env.TEST_BASE_URL || 'http://127.0.0.1:3000', supportFile: false, specPattern: 'cypress/e2e/**/*.cy.js' } });
