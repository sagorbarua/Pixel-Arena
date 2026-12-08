import React from 'react';
import coverUrl from './profile-cover.svg';
import './profile-cover.css';
// Decorative, locally bundled artwork; no animation or external requests.
export default function ProfileCover() {
    return <img className="profile-cover-image" src={coverUrl} alt="" width="960" height="160" />;
}
