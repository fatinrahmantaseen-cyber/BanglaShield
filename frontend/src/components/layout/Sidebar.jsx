'use client';

import {
  Radar,
  MessageSquareWarning,
  Layers,
  Server,
  FileCode2,
} from 'lucide-react';

const NAV_ITEMS = [
  {
    id: 'scanner',
    label: 'URL Heuristics Scanner',
    icon: Radar,
    status: 'Live API',
    isLive: true,
  },
  {
    id: 'sms',
    label: 'SMS / Scam Message Classifier',
    icon: MessageSquareWarning,
    status: 'Live API',
    isLive: true,
  },
  {
    id: 'threat-feed',
    label: 'BD Threat Patterns',
    icon: Layers,
    status: 'Rules',
    isLive: false,
  },
  {
    id: 'architecture',
    label: 'Architecture & Docs',
    icon: Server,
    status: 'FastAPI',
    isLive: false,
  },
];

export function Sidebar({ currentTab = 'scanner', onSelectTab, backendOnline }) {
  return (
    <aside className="sidebar">
      <div className="panel sidebar-card">
        <div>
          <h2 className="sidebar-heading">Security Modules</h2>
          <nav className="sidebar-nav" aria-label="Modules navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isSelected = item.id === currentTab;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab && onSelectTab(item.id)}
                  className={`sidebar-link ${isSelected ? 'sidebar-link-active' : ''}`}
                  aria-current={isSelected ? 'page' : undefined}
                >
                  <span className="sidebar-link-left">
                    <Icon className="icon-sm" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  <span className={`sidebar-badge ${item.isLive ? 'sidebar-badge-live' : ''}`}>
                    {item.status}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="stack-box">
          <div className="stack-box-title">
            <FileCode2 className="icon-sm text-cyan" aria-hidden="true" />
            <span>Architecture Stack</span>
          </div>
          <p className="stack-box-desc">
            Decoupled Next.js client communicating with FastAPI heuristic analysis endpoints.
          </p>
          <div className="stack-meta mono">
            <div className="stack-meta-row">
              <span className="text-muted">Frontend:</span>
              <span>Next.js (JavaScript)</span>
            </div>
            <div className="stack-meta-row">
              <span className="text-muted">Backend:</span>
              <span className={backendOnline ? 'text-emerald' : 'text-amber'}>
                FastAPI {backendOnline ? '(Online)' : '(Offline)'}
              </span>
            </div>
            <div className="stack-meta-row">
              <span className="text-muted">Engine:</span>
              <span className="text-cyan">URL + SMS Heuristics</span>
            </div>
          </div>
        </div>

        <p className="sidebar-footnote">
          Academic cybersecurity portfolio project focusing on educational phishing awareness in Bangladesh.
        </p>
      </div>
    </aside>
  );
}
