
import React from 'react';
import { AvatarPicker } from '../../components/UI.jsx';
import { genderOptions } from '../../domain/validation.js';

// ProfileEditor component handles editing and saving user profile information.
export default function ProfileEditor({ user, onSave }) {

    // Handles form submission and prevents the page from reloading.
    function submit(event) {
        event.preventDefault();

        // Collects all form input values and sends them to the parent component.
        onSave(Object.fromEntries(new FormData(event.currentTarget)));
    }

    return (
        <form onSubmit={submit}>

            {/* Input field for the user's full name */}
            <label>
                Full name
                <input
                    name="name"
                    required
                    defaultValue={user.name}
                />
            </label>

            {/* Displays the user's email address without allowing changes */}
            <label>
                Email
                <input
                    readOnly
                    value={user.email}
                />
            </label>

            {/* Input field for the user's phone number with validation */}
            <label>
                Phone
                <input
                    name="phone"
                    required
                    pattern="(01[3-9][0-9]{8}|\+8801[3-9][0-9]{8})"
                    defaultValue={user.phone}
                />
            </label>

            {/* Input field for the user's age */}
            <label>
                Age
                <input
                    name="age"
                    type="number"
                    min={10}
                    max={120}
                    required
                    defaultValue={user.age}
                />
            </label>

            {/* Dropdown menu for selecting the user's gender */}
            <label>
                Gender
                <select
                    name="gender"
                    defaultValue={user.gender}
                >
                    {genderOptions.map(gender => (
                        <option key={gender}>{gender}</option>
                    ))}
                </select>
            </label>

            {/* AvatarPicker allows the user to select a profile avatar */}
            <AvatarPicker selectedAvatar={user.avatar} />

            {/* Button to save the updated profile information */}
            <button className="primary full">
                Save profile
            </button>

        </form>
    );
}
