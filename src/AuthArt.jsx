import React from 'react';
// Original pixel sprites inspired by classic platform and maze arcade games.
export default function AuthArt({ mode }) {
    return mode === 'platform' ? <svg
        className="auth-game platform-game"
        viewBox="0 0 480 300"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
        aria-hidden="true"
    >

        <rect width="480" height="300" className="platform-sky" />

        <circle cx="390" cy="70" r="32" className="platform-sun" />

        <g className="game-cloud" fill="#e8f2e5">
            <path d="M20 85h16V73h24V61h28v12h18v12h14v14H20Z" />
            <path d="M250 115h18v-12h28V91h24v12h22v12h14v14H250Z" />
        </g>

        <path d="M0 245V200h24v-25h24v-24h28v24h24v25h24v45M190 245v-35h24v-22h24v-23h28v23h24v22h24v35M340 245v-45h24v-35h30v-25h28v25h24v35h34v45" fill="#559b76" />

        <path d="M0 250h480v50H0Z" fill="#79513f" />
        <path d="M0 250h480v9H0Z" fill="#a6d36e" />

        {Array.from({ length: 16 }, (_, index) => <g key={index} fill="none" stroke="#493b37" strokeWidth="2">
            <rect x={index * 30} y="260" width="30" height="20" />
            <rect x={index * 30 - 15} y="280" width="30" height="20" />
        </g>)}

        {[164, 196, 228].map((x, index) => <g key={x}>
            <rect
                x={x}
                y="154"
                width="30"
                height="30"
                fill={index === 1 ? '#f4c662' : '#b7744c'}
                stroke="#573e35"
                strokeWidth="3"
            />
            <path d={`M${x + 4} 158h22v3h-22Z`} fill="#ffe2a0" />
            {index === 1 ? <text
                x={x + 15}
                y="176"
                fontFamily="monospace"
                fontSize="22"
                fontWeight="bold"
                textAnchor="middle"
                fill="#65452d"
            >?</text> : <path d={`M${x} 169h30m-15 -15v15`} stroke="#754738" />}
        </g>)}

        <g className="game-coin">
            <rect x="202" y="116" width="18" height="24" fill="#f8d466" />
            <rect x="207" y="120" width="8" height="16" fill="#d89a39" />
            <rect x="205" y="119" width="3" height="13" fill="#fff3ad" />
        </g>

        <g transform="translate(330 193)">
            <rect x="7" y="12" width="43" height="45" fill="#438a52" stroke="#244d3d" strokeWidth="3" />
            <rect width="57" height="18" fill="#72b96b" stroke="#244d3d" strokeWidth="3" />
            <rect x="13" y="19" width="7" height="36" fill="#9bd486" />
        </g>

        <g transform="translate(420 150)">
            <rect width="5" height="100" fill="#e4e6d5" />
            <path d="M5 2h42v25H5Z" fill="#a99af8" />
            <path d="M14 9h22v5H14Z" fill="#f7f4e7" />
        </g>

        <g className="platform-run">
            <g className="platform-jump">
                <g transform="translate(35 202)">
                    <path d="M6 0h23v5h9v6H4v-6h2Z" fill="#d85d4e" />
                    <rect x="9" y="11" width="23" height="13" fill="#edb88d" />
                    <path d="M6 11h8v8H6Z" fill="#593d35" />
                    <rect x="25" y="13" width="3" height="4" fill="#25283a" />
                    <path d="M5 24h29v14H5Z" fill="#d85d4e" />
                    <path d="M12 24h5v7h9v-7h5v18H12Z" fill="#49649d" />
                    <rect x="33" y="26" width="7" height="7" fill="#edb88d" />
                    <g className="platform-leg-a">
                        <rect x="10" y="38" width="9" height="6" fill="#354b79" />
                        <rect x="7" y="44" width="15" height="4" fill="#493732" />
                    </g>
                    <g className="platform-leg-b">
                        <rect x="25" y="38" width="9" height="6" fill="#354b79" />
                        <rect x="23" y="44" width="15" height="4" fill="#493732" />
                    </g>
                </g>
            </g>
        </g>

    </svg> : <svg
        className="auth-game maze-game"
        viewBox="0 0 480 300"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
        aria-hidden="true"
    >

        <rect width="480" height="300" className="maze-bg" />

        <g className="maze-walls" fill="none" strokeWidth="3" strokeLinejoin="round">
            <path d="M16 16H464V284H16Z M28 28H452V272H28Z" />
            <path d="M52 48H170V92H52Z M310 48H428V92H310Z M194 28V114H286V28 M52 116H145V145H52Z M335 116H428V145H335Z M171 140H219V168H171Z M261 140H309V168H261Z M52 218H145V248H52Z M335 218H428V248H335Z M194 218V272 M286 218V272 M219 190H261V220H219Z" />
        </g>

        <g className="maze-pellets">
            {Array.from({ length: 24 }, (_, index) => <rect key={index} x={43 + index * 17} y="190" width="4" height="4" />)}
            {Array.from({ length: 9 }, (_, index) => <rect key={index} x="238" y={35 + index * 13} width="4" height="4" />)}
            {[43, 435].map(x => <rect key={x} x={x} y="258" width="8" height="8" />)}
        </g>

        <g className="maze-chase">
            <g transform="translate(72 192)">
                <g className="maze-mouth-open">
                    <path d="M-9 -13H8V-9H13V-4L0 0l13 4v5H8v4H-9V9h-5V-9h5Z" fill="#f9d467" />
                </g>
                <g className="maze-mouth-closed">
                    <path d="M-9 -13H8V-9H13V9H8v4H-9V9h-5V-9h5Z" fill="#f9d467" />
                </g>
            </g>
            {['#e77983', '#a99af8', '#72c7d0'].map((ghostColor, index) => <g key={ghostColor} transform={`translate(${30 - index * 32} 192)`}>
                <path d="M-11 13V-7h4v-5H7v5h4v20H5V8H0v5h-5V8h-6Z" fill={ghostColor} />
                <rect x="-7" y="-5" width="5" height="7" fill="#fff" />
                <rect x="3" y="-5" width="5" height="7" fill="#fff" />
                <rect x="-4" y="-3" width="2" height="4" fill="#243049" />
                <rect x="6" y="-3" width="2" height="4" fill="#243049" />
            </g>)}
        </g>

    </svg>;
}
