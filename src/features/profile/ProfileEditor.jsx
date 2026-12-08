import React from 'react';
import { AvatarPicker } from '../../components/UI.jsx';
import { genderOptions } from '../../domain/validation.js';

export default function ProfileEditor({ user, onSave }) {
    function submit(event) {
        event.preventDefault();
        onSave(Object.fromEntries(new FormData(event.currentTarget)));
    }

    return (
        <form onSubmit={submit}>
            <label>Full name<input name="name" required defaultValue={user.name} /></label>
            <label>Email<input readOnly value={user.email} /></label>
            <label>Phone<input name="phone" required pattern="(01[3-9][0-9]{8}|\+8801[3-9][0-9]{8})" defaultValue={user.phone} /></label>
            <label>Age<input name="age" type="number" min={10} max={120} required defaultValue={user.age} /></label>
            <label>Gender<select name="gender" defaultValue={user.gender}>
                {genderOptions.map(gender => <option key={gender}>{gender}</option>)}
            </select></label>
            <AvatarPicker selectedAvatar={user.avatar} />
            <button className="primary full">Save profile</button>
        </form>
    );
}
