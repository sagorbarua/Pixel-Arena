import React, { useState } from 'react';
import { Stat, PageHeading, renderStatusTag } from '../../components/UI.jsx';
export default function Consoles({ stations, add, menu }) {
    const [search, setSearch] = useState('');
    const filteredStations = stations.filter(station => (station.name + station.type).toLowerCase().includes(search.toLowerCase()));
    return <>
        <PageHeading title="Console management" sub="Manage and expand gaming spaces.">
            <button className="primary" onClick={add}>＋ Add console</button>
        </PageHeading>
        <div className="stats">
            <Stat label="TOTAL" value={stations.length} sub="Stations" />
            <Stat
                label="AVAILABLE"
                value={stations.filter(station => station.status === 'Available').length}
                sub="Bookable"
            />
            <Stat
                label="MAINTENANCE"
                value={stations.filter(station => station.status === 'Under Maintenance').length}
                sub="Servicing"
            />
        </div>
        <input placeholder="Search consoles" value={search} onChange={event => setSearch(event.target.value)} />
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
                    {filteredStations.map(station => <tr key={station.id}>
                        <td>
                            {station.name}
                        </td>
                        <td>
                            {station.type}
                        </td>
                        <td>
                            {renderStatusTag(station.status)}
                            <small>
                                {station.reason}
                            </small>
                        </td>
                        <td>
                            <button
                                className="outline more"
                                aria-label={'More options for ' + station.name}
                                onClick={() => menu(station)}
                            >⋮</button>
                        </td>
                    </tr>)}
                </tbody>
            </table>
        </div>
        <div className="mobile-records">
            {filteredStations.map(station => <div className="panel" key={station.id}>
                <div className="row">
                    <div>
                        <h3>
                            {station.name}
                        </h3>
                        <p>
                            {station.type}
                        </p>
                    </div>
                    <button className="outline more" aria-label="More options" onClick={() => menu(station)}>⋮</button>
                </div>
                {renderStatusTag(station.status)}
                <small>
                    {station.reason}
                </small>
            </div>)}
        </div>
    </>;
}
