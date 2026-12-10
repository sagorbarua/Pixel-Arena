import React from 'react';
import { colors } from './data.js';
export function Avatar({ color = 0 }) {
    return <svg viewBox="0 0 64 64" shapeRendering="crispEdges">
        <path d="M16 9H44V15H49V40H15V15H16Z" fill="#272c3d" />
        <rect x="20" y="17" width="24" height="25" fill="#e5b08b" />
        <path d="M15 11H45V20H35V25H20V32H15Z" fill="#3c3446" />
        <rect x="35" y="28" width="4" height="5" fill="#222633" />
        <path d="M15 43H47V49H53V64H9V49H15Z" fill={colors[color]} />
        <rect x="26" y="42" width="12" height="6" fill="#e5b08b" />
        <path d="M13 20H17V35H13ZM46 20H50V35H46Z" fill="#788498" />
        <rect x="17" y="10" width="29" height="4" fill="#a0a8bb" />
    </svg>;
}
export function World() {
    return <svg
        className="world"
        viewBox="0 0 320 240"
        preserveAspectRatio="xMidYMax slice"
        shapeRendering="crispEdges"
    >
        <rect className="sky" width="320" height="240" fill="#263740" />
        <circle className="moon" cx="252" cy="45" r="30" fill="#bdcb8b" />
        <g className="spark" fill="#e0e6bc">
            {[[25, 21], [74, 42], [198, 22], [305, 78]].map(([x, y]) => <rect key={x} x={x} y={y} width="3" height="3" />)}
        </g>
        <path className="cloud" d="M18 58H29V52H45V58H55V64H18Z" fill="#7f9291" />
        <path d="M0 145H24V118H40V102H54V119H67V135H86V118H102V98H117V113H132V139H156V125H174V110H189V132H220V112H250V145H280V125H320V240H0Z" fill="#3d5554" />
        <path d="M0 181H31V162H65V176H90V153H114V168H150V159H181V177H220V160H260V175H320V240H0Z" fill="#5b745c" />
        <rect y="203" width="320" height="37" fill="#192c25" />
        <rect y="201" width="320" height="5" fill="#a6c77d" />
        <g transform="translate(230 137)">
            <rect y="20" width="70" height="44" fill="#a28b72" />
            <path d="M-5 20H5V10H15V0H55V10H65V20H75V27H-5Z" fill="#665578" />
            <rect x="25" y="39" width="20" height="25" fill="#283a33" />
            <rect x="6" y="35" width="12" height="12" fill="#e8ce82" />
            <rect x="52" y="35" width="12" height="12" fill="#e8ce82" />
            <text x="35" y="34" textAnchor="middle" fontSize="8" fill="#15261e">ARENA</text>
        </g>
        <g className="bob">
            <rect x="145" y="147" width="49" height="32" fill="#151923" />
            <rect x="150" y="152" width="39" height="21" fill="#96c9a1" />
            <path d="M159 156H176V159H180V168H175V164H160V168H155V159H159Z" fill="#2c5446" />
            <rect x="164" y="179" width="11" height="7" fill="#151923" />
        </g>
        <g className="walk">
            <g transform="translate(45 157)">
                <rect x="6" width="25" height="9" fill="#343147" />
                <rect x="8" y="9" width="22" height="19" fill="#e5b08b" />
                <rect x="24" y="15" width="4" height="4" fill="#242631" />
                <rect x="4" y="28" width="30" height="15" fill="#a99af8" />
                <rect x="7" y="43" width="10" height="8" fill="#303047" />
                <rect x="23" y="43" width="10" height="8" fill="#303047" />
            </g>
        </g>
        <g className="spark" fill="#d4e99a">
            <rect x="25" y="215" width="3" height="3" />
            <rect x="130" y="192" width="3" height="3" />
            <rect x="209" y="210" width="3" height="3" />
        </g>
    </svg>;
}
export function ConsoleArt({ station }) {
    return <svg viewBox="0 0 150 90" shapeRendering="crispEdges">
        <g className="sprite">
            <rect x="18" y="10" width="97" height="49" fill="#151923" />
            <rect x="24" y="16" width="85" height="38" fill="#34495b" />
            <rect x="89" y="21" width="8" height="8" fill={station.color} />
            <path d="M24 45H34V36H45V29H56V37H65V48H76V39H86V46H98V37H109V54H24Z" fill={station.color} />
            <path d="M24 51H44V46H60V52H83V47H109V54H24Z" fill="#192c2b" />
            <rect x="59" y="59" width="15" height="9" fill="#151923" />
            <rect x="45" y="68" width="44" height="4" fill="#151923" />
            {station.type.includes('Xbox') ? <rect x="119" y="35" width="17" height="38" fill="#101719" /> : station.type.includes('Switch') ? <g>
                <rect x="103" y="58" width="35" height="18" fill="#151923" />
                <rect x="99" y="56" width="7" height="22" fill="#73bdfa" />
                <rect x="135" y="56" width="7" height="22" fill="#ff796d" />
            </g> : <g>
                <path d="M117 32H124V72H117ZM130 32H136V72H130Z" fill="#edf0ed" />
                <rect x="124" y="36" width="6" height="36" fill="#18202d" />
            </g>}
            <path d="M26 70H33V66H49V70H55V80H49V75H32V80H26Z" fill={station.color} />
            <path d="M31 72H39M35 68V77" stroke="#25283a" strokeWidth="3" />
        </g>
    </svg>;
}
