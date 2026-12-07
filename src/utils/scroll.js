let stationScrollFrame = 0, cancelStationScroll = () => { };
export function scrollToStations() {
    const target = document.getElementById('stations');
    if (!target)
        return;
    cancelStationScroll();
    const top = document.querySelector('.top');
    const offset = top && getComputedStyle(top).position === 'sticky' ? top.getBoundingClientRect().height + 16 : 20;
    const from = window.scrollY, to = Math.max(0, Math.min(from + target.getBoundingClientRect().top - offset, document.documentElement.scrollHeight - window.innerHeight));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.scrollTo(0, to);
        return;
    }
    const duration = Math.min(1500, Math.max(900, Math.abs(to - from) * 1.4));
    const began = performance.now();
    function stop() { cancelAnimationFrame(stationScrollFrame); cleanup(); }
    function cleanup() { window.removeEventListener('wheel', stop); window.removeEventListener('touchstart', stop); window.removeEventListener('keydown', stop); }
    cancelStationScroll = stop;
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    function tick(now) { if (!target.isConnected) {
        cleanup();
        return;
    } const t = Math.min(1, (now - began) / duration); const eased = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; window.scrollTo(0, from + (to - from) * eased); if (t < 1)
        stationScrollFrame = requestAnimationFrame(tick);
    else
        cleanup(); }
    stationScrollFrame = requestAnimationFrame(tick);
}
export function cancelScroll() { cancelStationScroll(); }
