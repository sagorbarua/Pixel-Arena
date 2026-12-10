
import React from 'react';
import { stationStatuses } from '../../domain/validation.js';

// StationEditor component handles adding and editing console information.
export default function StationEditor({ station, defaultName, onSave }) {

    // Handles form submission and prevents the page from reloading.
    function submit(event) {
        event.preventDefault();

        // Collects all form input values and sends them to the parent component.
        onSave(Object.fromEntries(new FormData(event.currentTarget)));
    }

    return (
        <form onSubmit={submit}>

            {/* Input field for the station name */}
            <label>
                Station name
                <input
                    name="name"
                    required
                    defaultValue={station?.name || defaultName}
                />
            </label>

            {/* Input field for the console type */}
            <label>
                Console type
                <input
                    name="type"
                    required
                    defaultValue={station?.type || 'PlayStation 5'}
                />
            </label>

            {/* Dropdown menu for selecting the station status */}
            <label>
                Status
                <select
                    name="status"
                    defaultValue={station?.status || 'Available'}
                >
                    {stationStatuses.map(status => (
                        <option key={status}>{status}</option>
                    ))}
                </select>
            </label>

            {/* Input field for explaining maintenance issues */}
            <label>
                Maintenance reason
                <input
                    name="reason"
                    defaultValue={station?.reason || ''}
                />
            </label>

            {/* Button to save the console information */}
            <button className="primary full">
                Save console
            </button>

        </form>
    );
}
