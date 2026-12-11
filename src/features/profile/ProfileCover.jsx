import React from 'react';

// Import the profile cover artwork and stylesheet
import coverUrl from './profile-cover.svg';
import './profile-cover.css';


// Profile Cover component
export default function ProfileCover() {

    // Decorative, locally bundled artwork
    // No animation or external network requests

    return (
        <img
            className="profile-cover-image"
            src={coverUrl}
            alt=""
            width="960"
            height="160"
        />
    );
}