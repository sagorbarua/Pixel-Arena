import React from 'react';

import {
    formatHour,
    isSlotBlocked,
    OPENING_HOUR,
    CLOSING_HOUR
} from '../../domain/booking.js';


// Generate time slots based on the café's opening and closing hours
const startingHours = Array.from(
    { length: CLOSING_HOUR - OPENING_HOUR },
    (_, index) => OPENING_HOUR + index
);


// Main Time Slot Picker component
export default function TimeSlotPicker({
    station,
    date,
    hours,
    bookings,
    time,
    onSelect,
    now
}) {

    // Check whether the station and requested time slot are available
    const available = hour =>
        station?.status === 'Available' &&
        !isSlotBlocked(
            {
                station: station.id,
                date,
                hours,
                hour
            },
            bookings,
            now
        );


    return (
        <>
            {/* Display the café's operating hours in Bangladesh time */}
            <label>
                Time slots · Bangladesh time · {formatHour(OPENING_HOUR)}–{formatHour(CLOSING_HOUR)}
            </label>


            {/* Display all available and unavailable time slots */}
            <div className="slots">

                {startingHours.map(hour => (

                    // Disable unavailable slots and highlight the selected slot
                    <button
                        type="button"
                        key={hour}
                        disabled={!available(hour)}
                        className={
                            time === formatHour(hour) && available(hour)
                                ? 'selected'
                                : ''
                        }
                        aria-pressed={
                            time === formatHour(hour) && available(hour)
                        }
                        onClick={() => onSelect(formatHour(hour))}
                    >
                        {formatHour(hour)}
                    </button>

                ))}

            </div>


            {/* Display a message if no time slots are available */}
            {!startingHours.some(available) && (
                <p className="muted">
                    No available slots. Change the date, station or duration.
                </p>
            )}


            {/* Display the selected session's starting and ending time */}
            {time && available(parseInt(time)) && (
                <p className="muted">
                    Selected session: {time}–{formatHour(parseInt(time) + hours)}
                </p>
            )}

        </>
    );
}