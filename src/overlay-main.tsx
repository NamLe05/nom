import React from 'react';
import ReactDOM from 'react-dom/client';
import { OverlayWindow } from './components/overlay/Overlay';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <OverlayWindow />
  </React.StrictMode>
);
