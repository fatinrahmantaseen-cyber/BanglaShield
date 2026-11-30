'use client';

import { Server, Lock, Code2 } from 'lucide-react';
import { API_BASE_URL } from '@/lib/api';

export function ArchitectureView() {
  return (
    <div className="workspace-stack">
      <section className="panel panel-padded">
        <div className="section-header">
          <div className="section-title-row">
            <Server className="icon-md text-cyan" aria-hidden="true" />
            <h2>System Architecture &amp; API Reference</h2>
          </div>
          <p className="section-subtitle">
            BanglaShield separates the React/Next.js presentation layer from the Python FastAPI
            heuristic analysis engine using JSON over HTTP.
          </p>
        </div>

        <div className="arch-grid">
          <div className="arch-card">
            <div className="arch-card-title">
              <Code2 className="icon-sm text-cyan" aria-hidden="true" />
              <span>Frontend (Next.js + JavaScript)</span>
            </div>
            <p className="arch-card-text">
              Built with standard React JSX components, plain CSS custom properties, and the browser
              Fetch API. Stores recent session scans in React memory only.
            </p>
          </div>

          <div className="arch-card">
            <div className="arch-card-title">
              <Server className="icon-sm text-cyan" aria-hidden="true" />
              <span>Backend (FastAPI + Pydantic)</span>
            </div>
            <p className="arch-card-text">
              Validates incoming payloads with Pydantic schemas, runs offline URL and message
              heuristics, and returns explainable risk scores (0-100).
            </p>
          </div>

          <div className="arch-card">
            <div className="arch-card-title">
              <Lock className="icon-sm text-cyan" aria-hidden="true" />
              <span>Zero Outbound Requests</span>
            </div>
            <p className="arch-card-text">
              Target URLs are parsed statically with Python&apos;s urllib.parse and regular
              expressions. The backend never connects to or fetches submitted links.
            </p>
          </div>
        </div>

        <div className="endpoint-box">
          <h3 className="endpoint-heading">Active Backend Endpoints ({API_BASE_URL})</h3>
          <ul className="endpoint-list mono">
            <li>GET /health — Service health and version check</li>
            <li>POST /api/v1/scan-url — Static URL structural risk analysis</li>
            <li>POST /api/v1/analyze-message — Bangla, Banglish, and English scam message check</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
