import React, { useEffect, useRef } from 'react';
export default function Modal({ title, close, children }) { useEffect(() => { const fn = e => { if (e.key === 'Escape')
    close(); }; window.addEventListener('keydown', fn); return () => window.removeEventListener('keydown', fn); }, [close]); return <div className="shade" onClick={close}><section className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}><div className="row"><h2>{title}</h2><button className="outline" onClick={close} aria-label="Close">×</button></div>{children}</section></div>; }
