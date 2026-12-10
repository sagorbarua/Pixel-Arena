
import React, { useState } from 'react';
import { Stat, PageHeading, renderStatusTag } from '../../components/UI.jsx';

export default function Consoles({ stations, add, menu }) {

    // Stores the search input value.
    const [search, setSearch] = useState('');

    // Filters consoles based on their name or console type.
    const filteredStations = stations.filter(station =>
        (station.name + station.type)
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    return <>
        {/* Page heading and Add Console button */}
        <PageHeading
            title="Console management"
            sub="Manage and expand gaming spaces."
        >
            <button className="primary" onClick={add}>
                ＋ Add console
            </button>
        </PageHeading>

        {/* Console statistics */}
        <div className="stats">

            {/* Displays the total number of consoles */}
            <Stat
                label="TOTAL"
                value={stations.length}
                sub="Stations"
            />

            {/* Displays the number of available consoles */}
            <Stat
                label="AVAILABLE"
                value={stations.filter(station => station.status === 'Available').length}
                sub="Bookable"
            />

            {/* Displays the number of consoles under maintenance */}
            <Stat
                label="MAINTENANCE"
                value={stations.filter(station => station.status === 'Under Maintenance').length}
                sub="Servicing"
            />

        </div>

        {/* Search input for filtering consoles */}
        <input
            placeholder="Search consoles"
            value={search}
            onChange={event => setSearch(event.target.value)}
        />

        {/* Desktop console table */}
        <div className="panel desktop-table">
            <table>
                <thead>
                    <tr>
                        <th>Station</th>
                        <th>Console type</th>
                        <th>Status</th>
                        <th>More</th>
                    </tr>
                </thead>

                <tbody>
                    {/* Displays each console that matches the search */}
                    {filteredStations.map(station => (
                        <tr key={station.id}>

                            {/* Console name */}
                            <td>
                                {station.name}
                            </td>

                            {/* Console type */}
                            <td>
                                {station.type}
                            </td>

                            {/* Console status and maintenance reason */}
                            <td>
                                {renderStatusTag(station.status)}

                                <small>
                                    {station.reason}
                                </small>
                            </td>

                            {/* More options menu for each console */}
                            <td>
                                <button
                                    className="outline more"
                                    aria-label={'More options for ' + station.name}
                                    onClick={() => menu(station)}
                                >
                                    ⋮
                                </button>
                            </td>

                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

        {/* Mobile console records */}
        <div className="mobile-records">

            {/* Creates a separate card for each console */}
            {filteredStations.map(station => (
                <div className="panel" key={station.id}>

                    <div className="row">

                        {/* Console information */}
                        <div>
                            <h3>
                                {station.name}
                            </h3>

                            <p>
                                {station.type}
                            </p>
                        </div>

                        {/* More options menu */}
                        <button
                            className="outline more"
                            aria-label="More options"
                            onClick={() => menu(station)}
                        >
                            ⋮
                        </button>

                    </div>

                    {/* Console status and reason */}
                    {renderStatusTag(station.status)}

                    <small>
                        {station.reason}
                    </small>

                </div>
            ))}

        </div>
    </>;
}
