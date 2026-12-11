import React from 'react';

// Import the available avatar colors
import { colors } from './data.js';



// ==================== Avatar Component ====================

// Generates a pixel-art user avatar with a customizable clothing color
export function Avatar({ color = 0 }) {

    return (
        <svg viewBox="0 0 64 64" shapeRendering="crispEdges">

            {/* Head outline */}
            <path
                d="M16 9H44V15H49V40H15V15H16Z"
                fill="#272c3d"
            />


            {/* Face */}
            <rect
                x="20"
                y="17"
                width="24"
                height="25"
                fill="#e5b08b"
            />


            {/* Hair */}
            <path
                d="M15 11H45V20H35V25H20V32H15Z"
                fill="#3c3446"
            />


            {/* Eye */}
            <rect
                x="35"
                y="28"
                width="4"
                height="5"
                fill="#222633"
            />


            {/* Clothing with the selected avatar color */}
            <path
                d="M15 43H47V49H53V64H9V49H15Z"
                fill={colors[color]}
            />


            {/* Neck */}
            <rect
                x="26"
                y="42"
                width="12"
                height="6"
                fill="#e5b08b"
            />


            {/* Headphone ear cups */}
            <path
                d="M13 20H17V35H13ZM46 20H50V35H46Z"
                fill="#788498"
            />


            {/* Headphone headband */}
            <rect
                x="17"
                y="10"
                width="29"
                height="4"
                fill="#a0a8bb"
            />

        </svg>
    );
}



// ==================== World Component ====================

// Creates the decorative pixel-art gaming world
export function World() {

    return (
        <svg
            className="world"
            viewBox="0 0 320 240"
            preserveAspectRatio="xMidYMax slice"
            shapeRendering="crispEdges"
        >

            {/* ==================== Sky and Background ==================== */}

            {/* Background sky */}
            <rect
                className="sky"
                width="320"
                height="240"
                fill="#263740"
            />


            {/* Moon */}
            <circle
                className="moon"
                cx="252"
                cy="45"
                r="30"
                fill="#bdcb8b"
            />


            {/* Generate stars using predefined coordinates */}
            <g className="spark" fill="#e0e6bc">

                {[[25, 21], [74, 42], [198, 22], [305, 78]].map(
                    ([x, y]) => (
                        <rect
                            key={x}
                            x={x}
                            y={y}
                            width="3"
                            height="3"
                        />
                    )
                )}

            </g>


            {/* Pixel-art cloud */}
            <path
                className="cloud"
                d="M18 58H29V52H45V58H55V64H18Z"
                fill="#7f9291"
            />


            {/* Distant landscape */}
            <path
                d="M0 145H24V118H40V102H54V119H67V135H86V118H102V98H117V113H132V139H156V125H174V110H189V132H220V112H250V145H280V125H320V240H0Z"
                fill="#3d5554"
            />


            {/* Foreground landscape */}
            <path
                d="M0 181H31V162H65V176H90V153H114V168H150V159H181V177H220V160H260V175H320V240H0Z"
                fill="#5b745c"
            />


            {/* Ground surface */}
            <rect
                y="203"
                width="320"
                height="37"
                fill="#192c25"
            />


            {/* Grass layer */}
            <rect
                y="201"
                width="320"
                height="5"
                fill="#a6c77d"
            />



            {/* ==================== Gaming Arena Building ==================== */}

            {/* Position the arena building within the world */}
            <g transform="translate(230 137)">

                {/* Main building structure */}
                <rect
                    y="20"
                    width="70"
                    height="44"
                    fill="#a28b72"
                />


                {/* Building roof */}
                <path
                    d="M-5 20H5V10H15V0H55V10H65V20H75V27H-5Z"
                    fill="#665578"
                />


                {/* Entrance door */}
                <rect
                    x="25"
                    y="39"
                    width="20"
                    height="25"
                    fill="#283a33"
                />


                {/* Left window */}
                <rect
                    x="6"
                    y="35"
                    width="12"
                    height="12"
                    fill="#e8ce82"
                />


                {/* Right window */}
                <rect
                    x="52"
                    y="35"
                    width="12"
                    height="12"
                    fill="#e8ce82"
                />


                {/* Arena name displayed on the building */}
                <text
                    x="35"
                    y="34"
                    textAnchor="middle"
                    fontSize="8"
                    fill="#15261e"
                >
                    ARENA
                </text>

            </g>



            {/* ==================== Gaming Monitor ==================== */}

            <g className="bob">

                {/* Monitor frame */}
                <rect
                    x="145"
                    y="147"
                    width="49"
                    height="32"
                    fill="#151923"
                />


                {/* Monitor display */}
                <rect
                    x="150"
                    y="152"
                    width="39"
                    height="21"
                    fill="#96c9a1"
                />


                {/* Game controller symbol inside the monitor */}
                <path
                    d="M159 156H176V159H180V168H175V164H160V168H155V159H159Z"
                    fill="#2c5446"
                />


                {/* Monitor stand */}
                <rect
                    x="164"
                    y="179"
                    width="11"
                    height="7"
                    fill="#151923"
                />

            </g>



            {/* ==================== Walking Character ==================== */}

            <g className="walk">

                {/* Position the character within the world */}
                <g transform="translate(45 157)">

                    {/* Character hair */}
                    <rect
                        x="6"
                        width="25"
                        height="9"
                        fill="#343147"
                    />


                    {/* Character face */}
                    <rect
                        x="8"
                        y="9"
                        width="22"
                        height="19"
                        fill="#e5b08b"
                    />


                    {/* Character eye */}
                    <rect
                        x="24"
                        y="15"
                        width="4"
                        height="4"
                        fill="#242631"
                    />


                    {/* Character clothing */}
                    <rect
                        x="4"
                        y="28"
                        width="30"
                        height="15"
                        fill="#a99af8"
                    />


                    {/* Left leg */}
                    <rect
                        x="7"
                        y="43"
                        width="10"
                        height="8"
                        fill="#303047"
                    />


                    {/* Right leg */}
                    <rect
                        x="23"
                        y="43"
                        width="10"
                        height="8"
                        fill="#303047"
                    />

                </g>

            </g>



            {/* ==================== Decorative Ground Sparkles ==================== */}

            <g className="spark" fill="#d4e99a">

                <rect x="25" y="215" width="3" height="3" />

                <rect x="130" y="192" width="3" height="3" />

                <rect x="209" y="210" width="3" height="3" />

            </g>

        </svg>
    );
}



// ==================== Console Art Component ====================

// Generates pixel-art artwork according to the gaming station type
export function ConsoleArt({ station }) {

    return (
        <svg viewBox="0 0 150 90" shapeRendering="crispEdges">

            <g className="sprite">

                {/* ==================== Gaming Monitor ==================== */}

                {/* Outer monitor frame */}
                <rect
                    x="18"
                    y="10"
                    width="97"
                    height="49"
                    fill="#151923"
                />


                {/* Monitor screen */}
                <rect
                    x="24"
                    y="16"
                    width="85"
                    height="38"
                    fill="#34495b"
                />


                {/* Decorative square using the station color */}
                <rect
                    x="89"
                    y="21"
                    width="8"
                    height="8"
                    fill={station.color}
                />


                {/* Pixel-art landscape using the station color */}
                <path
                    d="M24 45H34V36H45V29H56V37H65V48H76V39H86V46H98V37H109V54H24Z"
                    fill={station.color}
                />


                {/* Foreground landscape on the screen */}
                <path
                    d="M24 51H44V46H60V52H83V47H109V54H24Z"
                    fill="#192c2b"
                />


                {/* Monitor stand */}
                <rect
                    x="59"
                    y="59"
                    width="15"
                    height="9"
                    fill="#151923"
                />


                {/* Monitor base */}
                <rect
                    x="45"
                    y="68"
                    width="44"
                    height="4"
                    fill="#151923"
                />



                {/* ==================== Gaming Console Types ==================== */}

                {/* Display different console artwork based on station type */}
                {station.type.includes('Xbox') ? (

                    /* Xbox console artwork */
                    <rect
                        x="119"
                        y="35"
                        width="17"
                        height="38"
                        fill="#101719"
                    />

                ) : station.type.includes('Switch') ? (

                    /* Nintendo Switch console artwork */
                    <g>

                        {/* Main console body */}
                        <rect
                            x="103"
                            y="58"
                            width="35"
                            height="18"
                            fill="#151923"
                        />


                        {/* Left controller */}
                        <rect
                            x="99"
                            y="56"
                            width="7"
                            height="22"
                            fill="#73bdfa"
                        />


                        {/* Right controller */}
                        <rect
                            x="135"
                            y="56"
                            width="7"
                            height="22"
                            fill="#ff796d"
                        />

                    </g>

                ) : (

                    /* Default console artwork */
                    <g>

                        {/* Outer console panels */}
                        <path
                            d="M117 32H124V72H117ZM130 32H136V72H130Z"
                            fill="#edf0ed"
                        />


                        {/* Center section of the console */}
                        <rect
                            x="124"
                            y="36"
                            width="6"
                            height="36"
                            fill="#18202d"
                        />

                    </g>

                )}



                {/* ==================== Game Controller ==================== */}

                {/* Controller body using the station color */}
                <path
                    d="M26 70H33V66H49V70H55V80H49V75H32V80H26Z"
                    fill={station.color}
                />


                {/* Directional buttons on the controller */}
                <path
                    d="M31 72H39M35 68V77"
                    stroke="#25283a"
                    strokeWidth="3"
                />

            </g>

        </svg>
    );
}