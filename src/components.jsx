import React from 'react';
import { Link } from 'react-router-dom';
export function Field({ name, label, values, set, options, multiline, ...props }) {
  const attributes = {
    name, value: values[name], onChange: event => set({ ...values, [name]: event.target.value }), ...props
  };
  return <label>{label}{options ? <select {...attributes}>{options.map(option => (
    <option key={option} value={option}>{option || 'All'}</option>
  ))}</select> : multiline ? <textarea rows="5" {...attributes} /> : <input {...attributes} />}</label>;
}

export function Notice({ error }) {
  return error ? <p className="error" role="alert">{error}</p> : null;
}

export function ReportCards({ reports }) {
  if (!reports.length) return <p className="panel">No reports match this view.</p>;
  return <div className="cards">{reports.map(item => <article className="card" key={item._id}>
    <div className="row"><span className={'badge ' + item.type.toLowerCase()}>{item.type}</span><span className="small">{item.status}</span></div>
    <h3><Link to={'/reports/' + item._id}>{item.title}</Link></h3>
    <p className="small">{item.category} · {item.location}</p>
    <p className="excerpt">{item.description}</p>
    <Link className="textlink" to={'/reports/' + item._id}>View report <span aria-hidden="true">↗</span></Link>
  </article>)}</div>;
}

