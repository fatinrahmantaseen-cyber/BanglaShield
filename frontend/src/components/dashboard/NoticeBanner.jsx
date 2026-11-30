'use client';

import { useState } from 'react';
import { ChevronDown, ChevronUp, Server } from 'lucide-react';

export function NoticeBanner({ backendOnline }) {
  const [expanded, setExpanded] = useState(false);

  const badgeClass =
    backendOnline === true
      ? 'status-badge status-badge-online mono'
      : backendOnline === false
      ? 'status-badge status-badge-offline mono'
      : 'status-badge status-badge-checking mono';

  const dotClass =
    backendOnline === true
      ? 'status-dot dot-online'
      : backendOnline === false
      ? 'status-dot dot-offline'
      : 'status-dot dot-checking';

  const statusLabel =
    backendOnline === true
      ? 'Backend Connected'
      : backendOnline === false
      ? 'Backend Offline'
      : 'Connecting...';

  return (
    <section className="notice-banner">
      <div className="notice-row">
        <div className="notice-icon-box">
          <Server className="icon-md text-cyan" aria-hidden="true" />
        </div>

        <div className="notice-content">
          <div className="notice-top">
            <div className="notice-title-group">
              <h2 className="notice-title">FastAPI Heuristic Analysis Engine Active</h2>
              <span className={badgeClass}>
                <span className={dotClass} />
                {statusLabel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="btn-link"
              aria-expanded={expanded}
            >
              <span>{expanded ? 'Less details' : 'How the backend works'}</span>
              {expanded ? (
                <ChevronUp className="icon-xs" aria-hidden="true" />
              ) : (
                <ChevronDown className="icon-xs" aria-hidden="true" />
              )}
            </button>
          </div>

          <p className="notice-text">
            Scans are evaluated by the deterministic Python FastAPI backend. The engine analyzes URL
            lexical structure, scheme encryption, and regional lure patterns without ever connecting
            to the submitted address. It does <strong>not</strong> use machine learning models or
            external threat feeds.
          </p>

          {expanded && (
            <div className="notice-details-grid">
              <div className="notice-detail-card">
                <span className="notice-detail-title">Zero External Traffic</span>
                URLs are parsed strictly using offline string parsing. The backend never performs DNS
                queries, socket connections, or HTTP requests to the target.
              </div>
              <div className="notice-detail-card">
                <span className="notice-detail-title">Deterministic Scoring</span>
                Scores are derived purely from additive rule weights (0-100 scale), ensuring
                identical inputs always yield identical results.
              </div>
              <div className="notice-detail-card">
                <span className="notice-detail-title">No Input Logging</span>
                The FastAPI service logs operational metadata (input length and risk level) but never
                logs or stores raw submitted URLs or message texts.
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
