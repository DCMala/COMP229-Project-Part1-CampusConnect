import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { categories, statuses, types } from '../shared/options';
import './style.css';
import { Field, Notice, ReportCards } from './components';

const emptyReport = { title: '', location: '', type: 'Lost', category: 'Electronics', description: '', status: 'Open' };
const reportFields = ['title', 'location', 'type', 'category', 'description', 'status'];

async function api(path, { method = 'GET', data, token, signal } = {}) {
  const response = await fetch('/api' + path, {
    method, signal,
    headers: { ...(data && { 'Content-Type': 'application/json' }), ...(token && { Authorization: 'Bearer ' + token }) },
    body: data ? JSON.stringify(data) : undefined
  });
  if (response.status === 204) return;
  const result = await response.json().catch(() => ({ message: 'The service is unavailable. Please try again.' }));
  if (response.status === 401 && token) window.dispatchEvent(new Event('campusconnect:expired'));
  if (!response.ok) throw Object.assign(new Error(result.message), { status: response.status });
  return result;
}

function useData(path, token) {
  const [state, set] = useState({});
  useEffect(() => {
    const request = new AbortController();
    api(path, { token, signal: request.signal })
      .then(data => set({ path, token, data }))
      .catch(error => { if (!request.signal.aborted) set({ path, token, error: error.message }); });
    return () => request.abort();
  }, [path, token]);
  return state.path === path && state.token === token ? state : {};
}


function Home() {
  const { data, error } = useData('/reports?status=Open&limit=3');
  return <>
    <section className="hero">
      <div><p className="eyebrow">CAMPUS LOST & FOUND</p><h1>Find what you lost.<br />Help return what you found.</h1>
      <p>Browse reports from your campus community or share where an item went missing or turned up.</p>
      <div className="actions"><Link className="button" to="/reports">Browse reports</Link><Link className="button secondary" to="/reports/new">Post a report</Link></div></div>
      <img width="320" height="320" src="/logo.webp" alt="CampusConnect Lost & Found logo" />
    </section>
    <section className="release-note panel"><h2>A more connected campus</h2><p>Keep your reports up to date and mark returned items as resolved so the campus community can focus on what is still missing.</p></section>
    <section><div className="section-head"><h2>Recent reports</h2><Link className="textlink" to="/reports">View all reports</Link></div>
      <Notice error={error} />{data ? <ReportCards reports={data.reports.slice(0, 3)} /> : !error && <p role="status">Loading reports…</p>}
    </section>
  </>;
}

function Browse({ mine = false, token }) {
  const [filters, setFilters] = useState({ q: '', type: '', category: '', status: '' });
  const [query, setQuery] = useState({});
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ ...query, page });
  const { data, error } = useData('/reports' + (mine ? '/mine' : '') + '?' + params, token);
  const field = { values: filters, set: setFilters };
  return <section>
    <div className="section-head"><h1>{mine ? 'My reports' : 'Browse reports'}</h1><Link className="button" to="/reports/new">Post a report</Link></div>
    <form className="filters panel" onSubmit={event => { event.preventDefault(); setQuery(filters); setPage(1); }}>
      <Field name="q" label="Search" placeholder="Item or location" maxLength={100} {...field} />
      <Field name="type" label="Type" options={['', ...types]} {...field} />
      <Field name="category" label="Category" options={['', ...categories]} {...field} />
      <Field name="status" label="Status" options={['', ...statuses]} {...field} />
      <button>Apply filters</button>
    </form>
    <Notice error={error} />{data ? <ReportCards reports={data.reports} /> : !error && <p role="status">Loading reports…</p>}
    {data && (page > 1 || data.hasMore) && <div className="actions pagination">
      <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page}</span><button disabled={!data.hasMore} onClick={() => setPage(page + 1)}>Next</button>
    </div>}
  </section>;
}

function useSubmit() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(action) {
    setError('');
    setBusy(true);
    try { await action(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return { error, busy, submit };
}

function AuthForm({ signup = false, onSession }) {
  const [values, set] = useState({ name: '', email: '', password: '' });
  const { error, busy, submit } = useSubmit();
  const navigate = useNavigate();
  const location = useLocation();
  const next = location.state?.next || '/my-reports';
  return <section className="narrow">
    <h1>{signup ? 'Create an account' : 'Sign in'}</h1>
    <form className="panel stack" onSubmit={event => {
      event.preventDefault();
      submit(async () => {
        onSession(await api(signup ? '/users' : '/auth/login', { method: 'POST', data: values }));
        navigate(next, { replace: true });
      });
    }}>
      {signup && <Field name="name" label="Full name" autoComplete="name" values={values} set={set} required minLength={2} maxLength={80} />}
      <Field name="email" label="Email" type="email" autoComplete="email" values={values} set={set} required maxLength={160} />
      <Field name="password" label="Password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} maxLength={72} values={values} set={set} required minLength={signup ? 8 : undefined} />
      <Notice error={error} /><button disabled={busy}>{signup ? 'Create account' : 'Sign in'}</button>
      <Link className="textlink" to={signup ? '/login' : '/register'} state={{ next }}>{signup ? 'Already registered? Sign in' : 'New to CampusConnect? Create an account'}</Link>
    </form>
  </section>;
}

function ReportForm({ session, initial = emptyReport, id }) {
  const [values, set] = useState(() => Object.fromEntries(reportFields.map(field => [field, initial[field]])));
  const { error, busy, submit } = useSubmit();
  const navigate = useNavigate();
  const field = { values, set, required: true };
  return <section className="narrow">
    <h1>{id ? 'Edit report' : 'Post a report'}</h1>
    <form className="panel stack" onSubmit={event => {
      event.preventDefault();
      submit(async () => {
        const result = await api('/reports' + (id ? '/' + id : ''), { method: id ? 'PATCH' : 'POST', data: values, token: session.token });
        navigate('/reports/' + result._id);
      });
    }}>
      <div className="split"><Field name="type" label="Report type" options={types} {...field} />
      <Field name="category" label="Category" options={categories} {...field} /></div>
      <Field name="title" label="Item title" minLength={3} maxLength={100} {...field} />
      <Field name="location" label="Campus location" minLength={2} maxLength={120} {...field} />
      <Field name="description" label="Description" multiline minLength={10} maxLength={1200} {...field} />
      {id && <Field name="status" label="Status" options={statuses} {...field} />}
      <Notice error={error} />
      <div className="actions"><button disabled={busy}>{id ? 'Save changes' : 'Publish report'}</button><Link to={id ? '/reports/' + id : '/reports'}>Cancel</Link></div>
    </form>
  </section>;
}

function Detail({ session, edit = false }) {
  const { id } = useParams();
  const { data, error } = useData('/reports/' + id);
  const action = useSubmit();
  const navigate = useNavigate();
  if (!data) return error ? <Notice error={error} /> : <p role="status">Loading report…</p>;
  const owner = session && data.owner?._id === session.user.id;
  if (edit) return owner ? <ReportForm key={id} id={id} session={session} initial={data} /> : <Notice error="Only the reporter can edit this report." />;
  return <section className="narrow">
    <Link className="textlink" to="/reports">← Browse reports</Link>
    <article className="panel detail">
      <div className="row"><span className={'badge ' + data.type.toLowerCase()}>{data.type}</span><span>{data.status}</span></div>
      <h1>{data.title}</h1>
      <p className="small">{data.category} · {data.location}</p>
      <p className="description">{data.description}</p>
      <p className="small">Reported by {data.owner?.name || 'Campus member'}</p>
      <Notice error={action.error} />
      {owner && <div className="actions">
        <Link className="button" to={'/reports/' + id + '/edit'}>Edit report</Link>
        <button className="danger" disabled={action.busy} onClick={() => {
          if (window.confirm('Permanently delete this report?')) action.submit(async () => {
            await api('/reports/' + id, { method: 'DELETE', token: session.token });
            navigate('/my-reports');
          });
        }}>Delete report</button>
      </div>}
    </article>
  </section>;
}

function Account({ session, onSession }) {
  const [values, set] = useState(session.user);
  const [saved, setSaved] = useState(false);
  const { error, busy, submit } = useSubmit();
  const navigate = useNavigate();
  return <section className="narrow"><h1>My profile</h1>
    <form className="panel stack" onChange={() => setSaved(false)} onSubmit={event => {
      event.preventDefault();
      submit(async () => {
        const user = await api('/users/me', { method: 'PATCH', data: values, token: session.token });
        onSession({ ...session, user });
        setValuesFromServer(user);
      });
    }}>
      <Field name="name" label="Full name" values={values} set={set} minLength={2} maxLength={80} required />
      <Field name="email" label="Email" type="email" values={values} set={set} maxLength={160} required />
      <Notice error={error} />{saved && <p role="status">Account updated.</p>}
      <div className="actions"><button disabled={busy}>Save account</button>
      <button type="button" className="danger" disabled={busy} onClick={() => {
        if (window.confirm('Permanently delete your account and all your reports?')) submit(async () => {
          await api('/users/me', { method: 'DELETE', token: session.token });
          onSession(null);
          window.location.assign('/');
        });
      }}>Delete account</button></div>
    </form>
  </section>;

  function setValuesFromServer(user) {
    set(user);
    setSaved(true);
  }
}

function Users({ token }) {
  const [page, setPage] = useState(1);
  const { data, error } = useData('/users?page=' + page, token);
  return <section><h1>Campus members</h1><p>Connect through shared reports. Member email addresses stay private.</p>
    <Notice error={error} />{data ? <><div className="cards">{data.users.map(user => <article className="card" key={user.id}><h2>{user.name}</h2><p className="small">CampusConnect member</p></article>)}</div>
    <div className="actions pagination"><button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button><span>Page {page}</span><button disabled={!data.hasMore} onClick={() => setPage(page + 1)}>Next</button></div></> : !error && <p role="status">Loading members…</p>}
    <p className="pagination"><Link className="textlink" to="/account">Manage my profile</Link></p>
  </section>;
}

function initialSession() {
  try { const value = JSON.parse(sessionStorage.getItem('campusconnect.session')); return typeof value?.token === 'string' && value?.user?.id ? value : null; } catch { return null; }
}

function App() {
  const [session, setSession] = useState(initialSession);
  const location = useLocation();
  const navigate = useNavigate();
  function onSession(value) {
    if (value) sessionStorage.setItem('campusconnect.session', JSON.stringify(value));
    else sessionStorage.removeItem('campusconnect.session');
    setSession(value);
  }
  const protectedPage = element => session ? element : <Navigate to="/login" state={{ next: location.pathname }} replace />;
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => {
    const expire = () => { onSession(null); navigate('/login', { replace: true }); };
    window.addEventListener('campusconnect:expired', expire);
    return () => window.removeEventListener('campusconnect:expired', expire);
  }, []);
  useEffect(() => { if (session?.token) api('/users/me', { token: session.token }).catch(() => {}); }, [session?.token]);

  return <>
    <a href="#main" className="skip">Skip to content</a><header><nav className="wrap nav" aria-label="Primary">
      <Link to="/" className="brand">CampusConnect <span>Lost & Found</span></Link>
      <div className="navlinks"><NavLink to="/reports" end>Browse</NavLink>
      {session ? <><NavLink to="/my-reports">My reports</NavLink><NavLink to="/users">Users</NavLink><NavLink to="/account">My profile</NavLink>
        <button className="secondary" onClick={async () => { try { await api('/auth/logout', { method: 'POST', token: session.token }); onSession(null); window.location.assign('/'); } catch (error) { window.alert(error.message); } }}>Sign out</button></>
        : <Link className="button secondary" to="/login">Sign in</Link>}</div>
    </nav></header>
    <main id="main" className="wrap"><Routes>
      <Route path="/" element={<Home />} />
      <Route path="/reports" element={<Browse key="browse" />} />
      <Route path="/reports/new" element={protectedPage(<ReportForm session={session} />)} />
      <Route path="/reports/:id" element={<Detail key="detail" session={session} />} />
      <Route path="/reports/:id/edit" element={protectedPage(<Detail key="edit" session={session} edit />)} />
      <Route path="/my-reports" element={protectedPage(<Browse key="mine" mine token={session?.token} />)} />
      <Route path="/users" element={protectedPage(<Users token={session?.token} />)} />
      <Route path="/account" element={protectedPage(<Account session={session} onSession={onSession} />)} />
      <Route path="/login" element={<AuthForm key="login" onSession={onSession} />} />
      <Route path="/register" element={<AuthForm key="register" signup onSession={onSession} />} />
      <Route path="*" element={<section><h1>Page not found</h1><Link to="/">Back to home</Link></section>} />
    </Routes></main>
    <footer><div className="wrap">CampusConnect · COMP229 Web Application Development</div></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<BrowserRouter><App /></BrowserRouter>);
