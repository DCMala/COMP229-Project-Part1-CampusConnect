import React, { useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Field, Notice, ReportCards } from './components';
describe('CampusConnect React components', () => {
  it('announces API errors accessibly', () => { render(<Notice error="Sign in to continue." />); expect(screen.getByRole('alert')).toHaveTextContent('Sign in to continue.'); });
  it('does not render an empty error', () => { const { container } = render(<Notice error="" />); expect(container).toBeEmptyDOMElement(); });
  it('renders an empty result state', () => { render(<ReportCards reports={[]} />); expect(screen.getByText('No reports match this view.')).toBeVisible(); });
  it('links to each report and displays its status', () => {
    render(<MemoryRouter><ReportCards reports={[{ _id: 'abc', type: 'Found', status: 'Resolved', title: 'Blue backpack', location: 'Library', category: 'Bags', description: 'Blue bag by a desk.' }]} /></MemoryRouter>);
    expect(screen.getByRole('link', { name: 'Blue backpack' })).toHaveAttribute('href', '/reports/abc'); expect(screen.getByText('Resolved')).toBeVisible();
  });
  it('renders untrusted report text as text rather than HTML', () => { render(<MemoryRouter><ReportCards reports={[{ _id: 'abc', type: 'Lost', title: '<img src=x onerror=alert(1)>', description: '<script>alert(1)</script>' }]} /></MemoryRouter>); expect(document.querySelector('script')).toBeNull(); expect(screen.getByText('<script>alert(1)</script>')).toBeVisible(); });
  it('updates a controlled form field without losing other values', () => {
    function Form() { const [values, set] = useState({ title: '', location: 'Library' }); return <><Field name="title" label="Item title" values={values} set={set} required minLength={3} /><output>{values.location}:{values.title}</output></>; }
    render(<Form />); fireEvent.change(screen.getByLabelText('Item title'), { target: { value: 'Keys' } }); expect(screen.getByText('Library:Keys')).toBeVisible();
  });
  it('offers accessible category selection', () => { function Form() { const [values, set] = useState({ type: 'Lost' }); return <Field name="type" label="Type" values={values} set={set} options={['Lost', 'Found']} />; } render(<Form />); fireEvent.change(screen.getByLabelText('Type'), { target: { value: 'Found' } }); expect(screen.getByRole('combobox')).toHaveValue('Found'); });
});
