'use client';

import { Radar, ServerCrash } from 'lucide-react';

export function AnalysisLoadingState({ title, description, endpointLabel }) {
  return (
    <div className="panel panel-loading">
      <div className="loading-orbit">
        <div className="loading-ring-outer" />
        <div className="loading-ring-inner" />
        <Radar className="loading-icon" aria-hidden="true" />
      </div>
      <h3 className="state-title">{title}</h3>
      <p className="state-description">{description}</p>
      <span className="pill pill-cyan mono">{endpointLabel}</span>
    </div>
  );
}

export function BackendOfflineState({ connectionError, onRetry }) {
  return (
    <div className="panel panel-error">
      <div className="error-layout">
        <div className="error-icon-box">
          <ServerCrash className="icon-lg text-rose" aria-hidden="true" />
        </div>
        <div className="error-body">
          <h3 className="error-title">FastAPI Backend Service Offline</h3>
          <p className="error-message">{connectionError}</p>
          <div className="troubleshoot-box">
            <span className="troubleshoot-heading">Troubleshooting Connection:</span>
            <p className="troubleshoot-text">
              If the backend is hosted on a free cloud tier (such as Render), it may take 30-60 seconds
              to wake up from an idle state. Click &ldquo;Retry Health Check&rdquo; once the server is ready.
            </p>
            <p className="troubleshoot-cmd mono">
              For local development:{' '}
              <span className="text-cyan">uvicorn backend.app.main:app --reload</span>
            </p>
          </div>
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn-secondary">
              Retry Health Check
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function AnalysisEmptyState({ title, description, steps }) {
  return (
    <div className="panel panel-empty">
      <div className="empty-icon-box">
        <Radar className="icon-xl text-cyan-muted" aria-hidden="true" />
      </div>
      <h3 className="state-title">{title}</h3>
      <p className="state-description">{description}</p>
      <div className="empty-steps-grid">
        {steps.map((step) => (
          <div key={step.title} className="empty-step-card">
            <span className="empty-step-title">{step.title}</span>
            <span className="empty-step-desc">{step.description}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
