import { useCallback, useEffect, useState } from 'react';

export type Appearance = 'light' | 'dark' | 'system';

const prefersDark = () => {
    if (typeof window === 'undefined') {
        return false;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const setCookie = (name: string, value: string, days = 365) => {
    if (typeof document === 'undefined') {
        return;
    }

    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

export const getStoredAppearance = (): Appearance => {
    if (typeof window === 'undefined') return 'light';
    try {
        const stored = (localStorage.getItem('appearance') || localStorage.getItem('app-mode')) as Appearance | null;
        if (stored === 'dark' || stored === 'light' || stored === 'system') {
            return stored;
        }
    } catch (e) {}
    return 'light'; // Default to light mode for school management portal
};

export const applyTheme = (appearance: Appearance) => {
    const isDark =
        appearance === 'dark' || (appearance === 'system' && prefersDark());

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const mediaQuery = () => {
    if (typeof window === 'undefined') {
        return null;
    }

    return window.matchMedia('(prefers-color-scheme: dark)');
};

const handleSystemThemeChange = () => {
    const currentAppearance = getStoredAppearance();
    if (currentAppearance === 'system') {
        applyTheme('system');
    }
};

export function initializeTheme() {
    const savedAppearance = getStoredAppearance();
    applyTheme(savedAppearance);

    mediaQuery()?.addEventListener('change', handleSystemThemeChange);
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<Appearance>(() => getStoredAppearance());

    const updateAppearance = useCallback((mode: Appearance) => {
        setAppearance(mode);

        try {
            // Keep both keys in sync for complete consistency across app
            localStorage.setItem('appearance', mode);
            localStorage.setItem('app-mode', mode === 'dark' ? 'dark' : 'light');
        } catch (e) {}

        setCookie('appearance', mode);
        applyTheme(mode);
    }, []);

    useEffect(() => {
        const saved = getStoredAppearance();
        updateAppearance(saved);

        const mq = mediaQuery();
        mq?.addEventListener('change', handleSystemThemeChange);

        return () => mq?.removeEventListener('change', handleSystemThemeChange);
    }, [updateAppearance]);

    return { appearance, updateAppearance } as const;
}
