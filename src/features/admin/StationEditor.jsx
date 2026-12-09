import React from 'react';
import { stationStatuses } from '../../domain/validation.js';

export default function StationEditor({ station, defaultName, onSave })
 {
    function submit(event) {
        event.preventDefault();
        onSave(Object.fromEntries(new FormData(event.currentTarget)));
    }
    return (
        <form onSubmit={submit}>
            <label>Station name<input name="name" required defaultValue={station?.name || defaultName} /></label>
            <label>Console type<input name="type" required defaultValue={station?.type || 'PlayStation 5'} /></label>
            <label>Status<select name="status" defaultValue={station?.status || 'Available'}>
                {stationStatuses.map(status => <option key={status}>{status}</option>)}
            </select></label>
            <label>Maintenance reason<input name="reason" defaultValue={station?.reason || ''} /></label>
            <button className="primary full">Save console</button> 
        </form>
    );
}
