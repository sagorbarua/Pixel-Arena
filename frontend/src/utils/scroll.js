let stationScrollFrame = 0;
let cancelStationScroll = () => {
};
export function scrollToStations() {
    const target = document.getElementById('stations');
    if (!target) {
        return;
    }
    cancelStationScroll();
    const header = document.querySelector('.top');
    const offset = header && getComputedStyle(header).position === 'sticky' ? header.getBoundingClientRect().height + 16 : 20;
    const startPosition = window.scrollY;
    const targetPosition = Math.max(0, Math.min(startPosition + target.getBoundingClientRect().top - offset, document.documentElement.scrollHeight - window.innerHeight));
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.scrollTo(0, targetPosition);
        return;
    }
    const duration = Math.min(1500, Math.max(900, Math.abs(targetPosition - startPosition) * 1.4));
    const startedAt = performance.now();
    function stop() {
        cancelAnimationFrame(stationScrollFrame);
        cleanup();
    }
    function cleanup() {
        window.removeEventListener('wheel', stop);
        window.removeEventListener('touchstart', stop);
        window.removeEventListener('keydown', stop);
    }
    cancelStationScroll = stop;
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    function tick(now) {
        if (!target.isConnected) {
            cleanup();
            return;
        }
        const progress = Math.min(1, (now - startedAt) / duration);
        const eased = progress < .5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        window.scrollTo(0, startPosition + (targetPosition - startPosition) * eased);
        if (progress < 1) {
            stationScrollFrame = requestAnimationFrame(tick);
        }
        else {
            cleanup();
        }
    }
    stationScrollFrame = requestAnimationFrame(tick);
}
export function cancelScroll() {
    cancelStationScroll();
}
