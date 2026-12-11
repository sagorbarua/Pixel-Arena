import React from 'react';

// Import reusable components and validation options
import { AvatarPicker } from '../../components/UI.jsx';
import { genderOptions } from '../../domain/validation.js';


// ProfileEditor component allows users to update their profile information
export default function ProfileEditor({ user, onSave }) {

    // Handle profile form submission
    function submit(event) {

        // Prevent the page from reloading after submission
        event.preventDefault();

        // Collect form input values and send them to the parent component
        onSave(Object.fromEntries(new FormData(event.currentTarget)));
    }


    // Render the profile editing form
    return (
        <form onSubmit={submit}>

            {/* Full name input field */}
            <label>
                Full name
                <input
                    name="name"
                    required
                    defaultValue={user.name}
                />
            </label>


            {/* Email address is displayed but cannot be edited */}
            <label>
                Email
                <input
                    readOnly
                    value={user.email}
                />
            </label>


            {/* Phone number input with Bangladesh phone number validation */}
            <label>
                Phone
                <input
                    name="phone"
                    required
                    pattern="(01[3-9][0-9]{8}|\+8801[3-9][0-9]{8})"
                    defaultValue={user.phone}
                />
            </label>


            {/* Age input field with minimum and maximum age restrictions */}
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


            {/* Gender selection dropdown */}
            <label>
                Gender
                <select
                    name="gender"
                    defaultValue={user.gender}
                >

                    {/* Generate dropdown options from genderOptions */}
                    {genderOptions.map(gender => (
                        <option key={gender}>
                            {gender}
                        </option>
                    ))}

                </select>
            </label>


            {/* Allow the user to select a profile avatar */}
            <AvatarPicker selectedAvatar={user.avatar} />


            {/* Submit button to save updated profile information */}
            <button className="primary full">
                Save profile
            </button>

        </form>
    );
}