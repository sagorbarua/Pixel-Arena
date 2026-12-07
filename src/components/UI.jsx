import React, { useEffect, useRef } from 'react';
export const tag = s => <span className={'tag ' + (['Available', 'Success', 'Confirmed', 'Completed', 'Refunded'].includes(s) ? 'green' : ['Cancelled', 'Unavailable', 'Failed', 'Expired'].includes(s) ? 'red' : ['Pending', 'Under Maintenance'].includes(s) ? 'amber' : '')}>{s}</span>;
export function Stat({ label, value, sub }) { return <div className="stat"><small>{label}</small><strong>{value}</strong><small>{sub}</small></div>; }
export function Head({ title, sub, children }) { return <div className="head row"><div><h1>{title}</h1><p className="muted">{sub}</p></div>{children}</div>; }
export function Filter({ value, set, options }) { return <select className="filter" aria-label="Status filter" value={value} onChange={e => set(e.target.value)}>{['All', ...options].map(s => <option key={s}>{s}</option>)}</select>; }
