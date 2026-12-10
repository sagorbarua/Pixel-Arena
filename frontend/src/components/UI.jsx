import React from 'react';
import { Avatar } from '../Art.jsx';

export function renderStatusTag(status) {
    let color = '';
    if (['Available', 'Success', 'Confirmed', 'Completed', 'Refunded', 'In use'].includes(status)) {
        color = 'green';
    } else if (['Cancelled', 'Unavailable', 'Failed', 'Expired'].includes(status)) {
        color = 'red';
    } else if (['Pending', 'Under Maintenance', 'Reserved'].includes(status)) {
        color = 'amber';
    }
    return <span className={`tag ${color}`}>{status}</span>;
}

export function Stat({ label, value, sub }) {
    return (
        <div className="stat">
            <small>{label}</small>
            <strong>{value}</strong>
            <small>{sub}</small>
        </div>
    );
}

export function PageHeading({ title, sub, children }) {
    return (
        <div className="head row">
            <div>
                <h1>{title}</h1>
                <p className="muted">{sub}</p>
            </div>
            {children}
        </div>
    );
}

export function Filter({ value, set, options }) {
    return (
        <select className="filter" aria-label="Status filter" value={value} onChange={event => set(event.target.value)}>
            {['All', ...options].map(status => <option key={status}>{status}</option>)}
        </select>
    );
}

export function AvatarPicker({ selectedAvatar = 0 }) {
    return (
        <div className="avatars">
            {[0, 1, 2, 3].map(index => (
                <label key={index}>
                    <Avatar color={index} />
                    <input type="radio" name="avatar" value={index} defaultChecked={index === selectedAvatar} />
                </label>
            ))}
        </div>
    );
}
