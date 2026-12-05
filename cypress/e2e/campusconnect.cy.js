describe('CampusConnect real MERN workflows', () => {
  const email = `cypress-${Date.now()}@example.test`;
  const password = 'CampusConnectTest42!';
  it('registers, manages reports and profile, logs out and deletes account', () => {
    cy.visit('/'); cy.contains('Browse reports').should('be.visible'); cy.screenshot('01-landing');
    cy.contains('Post a report').first().click(); cy.location('pathname').should('eq', '/login');
    cy.contains('Create an account').click();
    cy.get('[name=name]').type('Cypress Campus Tester'); cy.get('[name=email]').type(email); cy.get('[name=password]').type(password, { log: false }); cy.get('form button').click();
    cy.location('pathname').should('eq', '/reports/new');
    cy.get('[name=title]').type('Cypress silver adapter'); cy.get('[name=location]').type('Library desk'); cy.get('[name=description]').type('Silver adapter found near the library desk.'); cy.contains('Publish report').click();
    cy.contains('h1', 'Cypress silver adapter').should('be.visible'); cy.screenshot('02-created-report');
    cy.contains('Edit report').click(); cy.get('[name=status]').select('Resolved'); cy.contains('Save changes').click(); cy.contains('Resolved').should('be.visible'); cy.screenshot('03-updated-report');
    cy.on('window:confirm', () => true); cy.contains('Delete report').click(); cy.contains('No reports match this view.').should('be.visible');
    cy.contains('nav a', 'Users').click(); cy.contains('Cypress Campus Tester').should('be.visible'); cy.screenshot('04-users');
    cy.contains('nav a', 'My profile').click(); cy.get('[name=name]').clear().type('Updated Campus Tester'); cy.contains('Save account').click(); cy.contains('Account updated.').should('be.visible'); cy.screenshot('05-profile');
    cy.contains('Sign out').click(); cy.contains('nav', 'Sign in').should('be.visible'); cy.location('pathname').should('eq', '/');
    cy.visit('/login'); cy.get('[name=email]').type(email); cy.get('[name=password]').type(password, { log: false }); cy.get('form button').click(); cy.location('pathname').should('match', /^\/(my-reports|account)$/); cy.contains('nav a', 'My profile').should('be.visible');
    cy.contains('nav a', 'My profile').click(); cy.contains('Delete account').click(); cy.location('pathname').should('eq', '/');
  });
  it('rejects invalid login and fits a mobile viewport', () => {
    cy.visit('/login'); cy.get('[name=email]').type('missing@example.test'); cy.get('[name=password]').type('wrong-password', { log:false }); cy.get('form button').click(); cy.get('[role=alert]').should('contain','Incorrect email or password.'); cy.screenshot('06-invalid-login');
    cy.viewport(390,844); cy.visit('/'); cy.contains('h1','Find what you lost.').should('be.visible'); cy.document().then(doc => expect(doc.documentElement.scrollWidth).to.be.at.most(390)); cy.screenshot('07-mobile');
  });
});
