import { useState, useEffect } from 'react';
export function useTheme(key, fallback) {
    const [theme, setTheme] = useState(() => { try {
        const v = localStorage.getItem(key);
        return ['light', 'dark'].includes(v) ? v : fallback;
    }
    catch {
        return fallback;
    } });
    useEffect(() => { try {
        localStorage.setItem(key, theme);
    }
    catch { } }, [key, theme]);
    return [theme, setTheme];
}
