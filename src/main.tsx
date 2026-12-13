import React from 'react';
import ReactDOM from 'react-dom/client';
import AppWithI18n from './AppWithI18n';

import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import '@mantine/dropzone/styles.css';
import { getStoredTheme } from './theme';
import { getStoredLocale, getTranslations, t } from './i18n';

// Set before first render so the page never flashes the wrong palette, text direction or title.
const storedLocale = getStoredLocale();
document.documentElement.setAttribute('data-nw-theme', getStoredTheme());
document.documentElement.setAttribute('dir', storedLocale === 'ur' ? 'rtl' : 'ltr');
const tr = getTranslations(storedLocale);
document.title = `${t(tr, 'appTitle')} - ${t(tr, 'appSubtitle')}`;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppWithI18n />
  </React.StrictMode>
);
