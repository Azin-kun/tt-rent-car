import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import '@fontsource-variable/plus-jakarta-sans';
import './styles/theme.css'; // meng-import base.css di dalamnya
import './i18n';

import App from './App.tsx';

const container = document.getElementById('root');
if (!container) throw new Error('Elemen #root tidak ditemukan di index.html');

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
