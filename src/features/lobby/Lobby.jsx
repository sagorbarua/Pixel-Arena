import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Import reusable components
import { ConsoleArt } from '../../Art.jsx';
import { Stat, renderStatusTag } from '../../components/UI.jsx';

// Import banner images and stylesheet
import banner from './arena-banner.webp';
import mobileBanner from './arena-banner-mobile.webp';
import './lobby-banner.css';

// Import scrolling utility functions
import { scrollToStations, cancelScroll } from '../../utils/scroll.js';


// Lobby component displays the gaming café homepage and gaming stations
export default function Lobby({ stations }) {

    // Initialize navigation for moving between pages
    const navigate = useNavigate();

    // Control whether all stations or only available stations are displayed
    const [availableOnly, setAvailableOnly] = useState(false);


    // Cancel any active scrolling when the component is unmounted
    useEffect(() => () => cancelScroll(), []);


    return (
        <>
            {/* ==================== Lobby Banner ==================== */}

            <section
                className="lobby-banner"
                aria-label="Your next level awaits"
            >

                {/* Display different banner images for mobile and desktop */}
                <picture>
                    <source
                        media="(max-width: 650px)"
                        srcSet={mobileBanner}
                    />

                    <img
                        src={banner}
                        alt="Three arcade fighters outside a neon green gaming arena"
                    />
                </picture>


                {/* Banner heading and promotional text */}
                <div className="lobby-banner-copy">

                    <div className="eye">
                        ● INSERT GOOD TIMES
                    </div>

                    <h1>YOUR NEXT LEVEL AWAITS.</h1>

                    <p>
                        Pick your station. Bring your squad. Make every hour a high score.
                    </p>

                </div>


                {/* Scroll to the gaming stations section when clicked */}
                <button
                    className="lobby-banner-button"
                    onClick={() => scrollToStations()}
                >
                    <span>▶ FIND A STATION</span>
                </button>

            </section>


            {/* ==================== Lobby Statistics ==================== */}

            <div className="stats">

                {/* Display the number of available stations out of total stations */}
                <Stat
                    label="STATIONS ONLINE"
                    value={`${stations.filter(station => station.status === 'Available').length} / ${stations.length}`}
                    sub="Ready to play"
                />

                {/* Display the minimum hourly booking price */}
                <Stat
                    label="STARTING FROM"
                    value="৳130"
                    sub="Per hour"
                />

                {/* Display the supported number of players */}
                <Stat
                    label="SQUAD SIZE"
                    value="1–4"
                    sub="Players"
                />

            </div>


            {/* ==================== Gaming Stations Header ==================== */}

            <div className="row section" id="stations">

                <div>
                    <div className="eye">
                        SELECT YOUR ARENA
                    </div>

                    <h2>Gaming stations</h2>
                </div>


                {/* Toggle between all stations and available stations */}
                <button
                    className="outline"
                    onClick={() => setAvailableOnly(!availableOnly)}
                >
                    {availableOnly ? 'Available only' : 'All stations'}
                </button>

            </div>


            {/* ==================== Gaming Station Cards ==================== */}

            <div className="cards">

                {/* Filter stations according to the selected availability option */}
                {stations
                    .filter(
                        station =>
                            !availableOnly || station.status === 'Available'
                    )
                    .map(station => (

                        <article
                            key={station.id}
                            className="station"
                        >

                            {/* Display console artwork with a dynamic background color */}
                            <div
                                className="console-art"
                                style={{
                                    background: `color-mix(in srgb, ${station.color} 24%, #222638)`
                                }}
                            >
                                <ConsoleArt station={station} />
                            </div>


                            {/* Display gaming station information */}
                            <div className="station-body">

                                {/* Station name */}
                                <h3>
                                    {station.name}
                                </h3>


                                {/* Console type */}
                                <p className="muted">
                                    {station.type}
                                </p>


                                {/* Display the current availability status */}
                                {renderStatusTag(station.status)}


                                {/* Display the reason if one is provided */}
                                {station.reason && (
                                    <p className="muted">
                                        {station.reason}
                                    </p>
                                )}


                                {/* Navigate to the booking page for an available station */}
                                {/* Disable the button when the station is unavailable */}
                                <button
                                    className="primary full"
                                    disabled={station.status !== 'Available'}
                                    onClick={() => navigate('/book/' + station.id)}
                                >
                                    {station.status === 'Available'
                                        ? 'BOOK STATION →'
                                        : 'NOT AVAILABLE'}
                                </button>

                            </div>

                        </article>

                    ))}

            </div>

        </>
    );
}