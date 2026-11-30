'use client';

import { useState } from 'react';
import { ShieldAlert, Menu, X, Cpu } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export function Navbar({ backendOnline }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const statusClass =
    backendOnline === true
      ? 'status-badge status-badge-online'
      : backendOnline === false
      ? 'status-badge status-badge-offline'
      : 'status-badge status-badge-checking';

  const dotClass =
    backendOnline === true
      ? 'status-dot dot-online'
      : backendOnline === false
      ? 'status-dot dot-offline'
      : 'status-dot dot-checking';

  const statusText =
    backendOnline === true
      ? 'FastAPI Connected'
      : backendOnline === false
      ? 'FastAPI Disconnected'
      : 'Checking API Status...';

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand-group">
          <div className="brand-logo">
            <ShieldAlert className="icon-lg text-cyan" aria-hidden="true" />
          </div>
          <div>
            <div className="brand-title-row">
              <span className="brand-name">
                Bangla<span className="text-cyan">Shield</span>
              </span>
              <span className="version-badge">v0.2</span>
            </div>
            <p className="brand-subtitle">
              Heuristic Cyber Defense &amp; Regional Scam Analysis
            </p>
          </div>
        </div>

        <div className="navbar-status-group">
          <div className={statusClass}>
            <span className={dotClass} />
            <span>{statusText}</span>
          </div>

          <div className="engine-pill">
            <Cpu className="icon-xs text-cyan" aria-hidden="true" />
            <span>Deterministic Engine</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="mobile-menu-btn"
          aria-expanded={mobileMenuOpen}
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="icon-lg" /> : <Menu className="icon-lg" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="mobile-menu-drawer">
          <div className={statusClass}>
            <span className={dotClass} />
            <span>
              {backendOnline === true ? 'FastAPI Backend Online' : 'FastAPI Backend Offline'}
            </span>
          </div>
          <div className="mobile-api-url mono">Backend API: {API_BASE_URL}</div>
        </div>
      )}
    </header>
  );
}
