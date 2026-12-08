import React from 'react';
import { NavLink } from 'react-router-dom';
import { OPENING_HOUR, CLOSING_HOUR, formatHour } from '../domain/booking.js';

const adminLinks = [
    ['/admin', '▦', 'Overview'],
    ['/admin/live-stations', '◉', 'Live Stations'],
    ['/admin/walk-in', '+', 'Walk-in Booking'],
    ['/admin/consoles', '▣', 'Consoles'],
    ['/admin/bookings', '◷', 'Bookings'],
    ['/admin/customers', '♙', 'Customers'],
    ['/admin/payments', '▤', 'Payments'],
];
const customerLinks = [
    ['/lobby', '▦', 'Lobby'],
    ['/bookings', '◷', 'Bookings'],
    ['/payments', '▤', 'Payments'],
    ['/profile', '♙', 'Profile'],
];

function NavigationLinks({ links }) {
    return links.map(([url, icon, label]) => (
        <NavLink key={url} to={url} end><span>{icon}</span>{label}</NavLink>
    ));
}

export default function PortalLayout({ isAdmin, theme, toggleTheme, logout, children, overlay }) {
    const links = isAdmin ? adminLinks : customerLinks;
    return (
        <div className={`app ${theme} ${isAdmin ? 'admin' : ''}`}>
            <header className="top">
                <div className="brand"><span>▦</span>{isAdmin ? 'Arena Management' : 'PIXEL ARENA'}</div>
                <div className="actions">
                    <span className="demo-indicator">DEMO · No real payments</span>
                    <button className="outline" onClick={toggleTheme}>{theme === 'light' ? '☾ Dark' : '☀ Light'}</button>
                    <button className="outline" onClick={logout}>Sign out</button>
                </div>
            </header>
            <div className="shell">
                <aside>
                    <div className="eye">{isAdmin ? 'WORKSPACE' : 'PLAYER MENU'}</div>
                    <NavigationLinks links={links} />
                    <div className="sidefoot">● Arena online<br />{formatHour(OPENING_HOUR)} — {formatHour(CLOSING_HOUR)}</div>
                </aside>
                <main>{children}</main>
            </div>
            <nav className="bottom"><NavigationLinks links={links} /></nav>
            {overlay}
        </div>
    );
}
