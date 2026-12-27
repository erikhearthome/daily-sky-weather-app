import { useEffect, useState } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const stored = localStorage.getItem('dailysky-theme');
    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;
    localStorage.setItem('dailysky-theme', theme);
  }, [theme]);

  const toggleTheme = () =>
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return { theme, toggleTheme };
}

export function useTempUnit() {
  const [unit, setUnit] = useState<'c' | 'f'>(() => {
    const stored = localStorage.getItem('dailysky-unit');
    return stored === 'f' ? 'f' : 'c';
  });

  useEffect(() => {
    localStorage.setItem('dailysky-unit', unit);
  }, [unit]);

  return {
    unit,
    setUnit,
    toggleUnit: () =>
      setUnit((u) => (u === 'c' ? 'f' : 'c')),
  };
}
