import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { resolveMode } from './config/runtime.js';
import './styles.css';
class ErrorBoundary extends React.Component {
    state = { failed: false };
    static getDerivedStateFromError() {
        return { failed: true };
    }
    render() {
        return this.state.failed ? <main role="alert">
            <h1>Something went wrong.</h1>
            <button onClick={() => location.reload()}>Reload page</button>
        </main> : this.props.children;
    }
}
const mode = resolveMode(import.meta.env);
createRoot(document.getElementById('root')).render(<ErrorBoundary>
    {mode === 'demo' ? <BrowserRouter>
        <App />
    </BrowserRouter> : <main>
        <h1>Pixel Arena is not configured.</h1>
        <p>Live API integration is not available. For an explicitly labeled demo build, set VITE_APP_MODE=demo.</p>
    </main>}
</ErrorBoundary>);
