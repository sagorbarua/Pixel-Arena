import React from 'react';
import { Avatar } from '../../Art.jsx';
import ProfileCover from './ProfileCover.jsx';
import { formatMoney } from '../../data.js';
import { getHoursPlayed, getTotalSpent } from '../../domain/statistics.js';
import { Stat, PageHeading } from '../../components/UI.jsx';


// Profile component for displaying player information and statistics
export default function Profile({ user, bookings, edit }) {

    return (
        <>
            {/* Page heading and edit profile button */}
            <PageHeading
                title="Your player profile"
                sub="Manage your personal information."
            >
                <button className="primary" onClick={edit}>
                    ✎ Edit profile
                </button>
            </PageHeading>


            {/* Profile card containing cover, avatar and username */}
            <div className="panel profile-card">

                {/* Profile cover image */}
                <div className="cover">
                    <ProfileCover />
                </div>

                {/* Player identity section */}
                <div className="profile-line">

                    {/* Display the user's avatar */}
                    <div className="avatar">
                        <Avatar color={user.avatar} />
                    </div>

                    {/* Display the user's name and username */}
                    <div>
                        <h2>{user.name}</h2>

                        <p className="muted">
                            @{user.username}
                        </p>
                    </div>

                </div>

            </div>


            {/* Player statistics section */}
            <div className="stats">

                {/* Total completed playing hours */}
                <Stat
                    label="HOURS PLAYED"
                    value={getHoursPlayed(bookings) + 'h'}
                    sub="Completed"
                />

                {/* Total number of bookings */}
                <Stat
                    label="BOOKINGS"
                    value={bookings.length}
                    sub="Reservations"
                />

                {/* Total amount spent by the player */}
                <Stat
                    label="TOTAL SPENT"
                    value={formatMoney(getTotalSpent(bookings))}
                    sub="Net payments"
                />

            </div>


            {/* Personal information section */}
            <div className="panel">

                <h3>Personal information</h3>

                <div className="details">

                    {/* Dynamically display each personal information field */}
                    {['name', 'username', 'email', 'phone', 'age', 'gender'].map(field => (

                        <div key={field}>

                            {/* Field name */}
                            <small>
                                {field}
                            </small>

                            {/* Corresponding user information */}
                            {user[field]}

                        </div>

                    ))}

                </div>

            </div>
        </>
    );
}