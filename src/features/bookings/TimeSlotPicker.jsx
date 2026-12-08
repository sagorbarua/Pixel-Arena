import React from 'react';
import { formatHour, isSlotBlocked, OPENING_HOUR, CLOSING_HOUR } from '../../domain/booking.js';

const startingHours = Array.from(
    { length: CLOSING_HOUR - OPENING_HOUR },
    (_, index) => OPENING_HOUR + index
);

export default function TimeSlotPicker({ station, date, hours, bookings, time, onSelect, now }) {
    const available = hour => station?.status === 'Available' &&
        !isSlotBlocked({ station: station.id, date, hours, hour }, bookings, now);

    return (
        <>
            <label>Time slots · Bangladesh time · {formatHour(OPENING_HOUR)}–{formatHour(CLOSING_HOUR)}</label>
            <div className="slots">
                {startingHours.map(hour => (
                    <button
                        type="button"
                        key={hour}
                        disabled={!available(hour)}
                        className={time === formatHour(hour) && available(hour) ? 'selected' : ''}
                        aria-pressed={time === formatHour(hour) && available(hour)}
                        onClick={() => onSelect(formatHour(hour))}
                    >
                        {formatHour(hour)}
                    </button>
                ))}
            </div>
            {!startingHours.some(available) && <p className="muted">No available slots. Change the date, station or duration.</p>}
            {time && available(parseInt(time)) && (
                <p className="muted">Selected session: {time}–{formatHour(parseInt(time) + hours)}</p>
            )}
        </>
    );
}
