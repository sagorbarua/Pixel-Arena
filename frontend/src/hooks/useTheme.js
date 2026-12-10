import { useState, useEffect } from 'react';
export function useTheme(key, fallback) {
    const [theme, setTheme] = useState(() => {
        try {
            const storedTheme = localStorage.getItem(key);
            return ['light', 'dark'].includes(storedTheme) ? storedTheme : fallback;
        }
        catch {
            return fallback;
        }
    });
    useEffect(() => {
        try {
            localStorage.setItem(key, theme);
        }
        catch {
            // Storage may be unavailable; the current theme still works in memory.
        }
    }, [key, theme]);
    return [theme, setTheme];
}
