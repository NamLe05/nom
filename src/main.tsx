import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ClerkProviderWrapper } from './lib/clerk';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ClerkProviderWrapper>
      <App />
    </ClerkProviderWrapper>
  </React.StrictMode>
);
