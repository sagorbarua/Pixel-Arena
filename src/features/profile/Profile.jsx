import React from 'react';
import { Avatar } from '../../Art.jsx';
import ProfileCover from './ProfileCover.jsx';
import { formatMoney } from '../../data.js';
import { getHoursPlayed, getTotalSpent } from '../../domain/statistics.js';
import { Stat, PageHeading } from '../../components/UI.jsx';
export default function Profile({ user, bookings, edit }) {
    return <>
        <PageHeading title="Your player profile" sub="Manage your personal information.">
            <button className="primary" onClick={edit}>✎ Edit profile</button>
        </PageHeading>
        <div className="panel profile-card">
            <div className="cover">
                <ProfileCover />
            </div>
            <div className="profile-line">
                <div className="avatar">
                    <Avatar color={user.avatar} />
                </div>
                <div>
                    <h2>
                        {user.name}
                    </h2>
                    <p className="muted">@{user.username}</p>
                </div>
            </div>
        </div>
        <div className="stats">
            <Stat
                label="HOURS PLAYED"
                value={getHoursPlayed(bookings) + 'h'}
                sub="Completed"
            />
            <Stat label="BOOKINGS" value={bookings.length} sub="Reservations" />
            <Stat
                label="TOTAL SPENT"
                value={formatMoney(getTotalSpent(bookings))}
                sub="Net payments"
            />
        </div>
        <div className="panel">
            
            <h3>Personal information</h3>
            <div className="details">
                {['name', 'username', 'email', 'phone', 'age', 'gender'].map(field => <div key={field}>
                    <small>
                        {field}
                    </small>
                    {user[field]}
                </div>)}
            </div>
        </div>
    </>;
}
//This code is fixed 
