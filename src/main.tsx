import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './app/App';
import ErrorBoundary from './app/ErrorBoundary';
import './styles.css';

const root = document.getElementById('root');

if (!root) {
  console.error('[BEE LAB] Startup failed: #root was not found in index.html.');
  throw new Error('Could not find the application root element.');
}

console.info('[BEE LAB] Starting React application.');
createRoot(root).render(<ErrorBoundary><React.StrictMode><HashRouter><App /></HashRouter></React.StrictMode></ErrorBoundary>);
