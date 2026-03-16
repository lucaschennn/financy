'use client';

import { useState, useEffect } from 'react';

export function useDarkMode() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Check current dark mode state from localStorage
    const stored = localStorage.getItem('darkMode');
    const isDarkMode = stored === 'true';

    setIsDark(isDarkMode);
    setMounted(true);
  }, []);

  const toggleDarkMode = () => {
    const html = document.documentElement;
    const newIsDark = !isDark;

    if (newIsDark) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }

    localStorage.setItem('darkMode', String(newIsDark));
    setIsDark(newIsDark);
  };

  return { isDark, toggleDarkMode, mounted };
}
