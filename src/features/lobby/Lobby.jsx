import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConsoleArt } from '../../Art.jsx';
import { Stat, renderStatusTag } from '../../components/UI.jsx';
import banner from './arena-banner.webp';
import mobileBanner from './arena-banner-mobile.webp';
import './lobby-banner.css';
import { scrollToStations, cancelScroll } from '../../utils/scroll.js';
export default function Lobby({ stations }) {
    const navigate = useNavigate();
    const [availableOnly, setAvailableOnly] = useState(false);
    useEffect(() => () => cancelScroll(), []);
    return <>
        <section className="lobby-banner" aria-label="Your next level awaits">
            <picture>
                <source media="(max-width: 650px)" srcSet={mobileBanner} />
                <img src={banner} alt="Three arcade fighters outside a neon green gaming arena" />
            </picture>
            <div className="lobby-banner-copy">
                <div className="eye">● INSERT GOOD TIMES</div>
                <h1>YOUR NEXT LEVEL AWAITS.</h1>
                <p>Pick your station. Bring your squad. Make every hour a high score.</p>
            </div>
            <button className="lobby-banner-button" onClick={() => scrollToStations()}>
                <span>▶ FIND A STATION</span>
            </button>
        </section>
        <div className="stats">
            <Stat
                label="STATIONS ONLINE"
                value={`${stations.filter(station => station.status === 'Available').length} / ${stations.length}`}
                sub="Ready to play"
            />
            <Stat label="STARTING FROM" value="৳130" sub="Per hour" />
            <Stat label="SQUAD SIZE" value="1–4" sub="Players" />
        </div>
        <div className="row section" id="stations">
            <div>
                <div className="eye">SELECT YOUR ARENA</div>
                <h2>Gaming stations</h2>
            </div>
            <button className="outline" onClick={() => setAvailableOnly(!availableOnly)}>
                {availableOnly ? 'Available only' : 'All stations'}
            </button>
        </div>
        <div className="cards">
            {stations.filter(station => !availableOnly || station.status === 'Available').map(station => <article key={station.id} className="station">
                <div className="console-art" style={{ background: `color-mix(in srgb, ${station.color} 24%, #222638)` }}>
                    <ConsoleArt station={station} />
                </div>
                <div className="station-body">
                    <h3>
                        {station.name}
                    </h3>
                    <p className="muted">
                        {station.type}
                    </p>
                    {renderStatusTag(station.status)}
                    {station.reason && <p className="muted">
                        {station.reason}
                    </p>}
                    <button
                        className="primary full"
                        disabled={station.status !== 'Available'}
                        onClick={() => navigate('/book/' + station.id)}
                    >
                        {station.status === 'Available' ? 'BOOK STATION →' : 'NOT AVAILABLE'}
                    </button>
                </div>
            </article>)}
        </div>
    </>;
}
