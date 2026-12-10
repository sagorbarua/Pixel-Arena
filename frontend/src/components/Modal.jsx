import React, { useEffect } from 'react';
export default function Modal({ title, close, children }) {
    useEffect(() => {
        const handleKeyDown = event => {
            if (event.key === 'Escape') {
                close();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [close]);
    return <div className="shade" onClick={close}>
        <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={event => event.stopPropagation()}
        >
            <div className="row">
                <h2>
                    {title}
                </h2>
                <button className="outline" onClick={close} aria-label="Close">×</button>
            </div>
            {children}
        </section>
    </div>;
}
