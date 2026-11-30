'use client';

import { useState } from 'react';
import { Search, Loader2, Sparkles, Shield, AlertCircle } from 'lucide-react';
import { isValidUrl } from '@/lib/validators';

const DEMO_PRESETS = [
  {
    label: 'Safe Example (Official)',
    url: 'https://bangladesh.gov.bd',
    note: 'Official government portal using TLS/HTTPS',
  },
  {
    label: 'Regional Impersonation Test',
    url: 'http://bkash-eid-bonus.xyz/claim',
    note: 'bKash brand keyword on .xyz with unencrypted HTTP',
  },
  {
    label: 'Raw IP Host Test',
    url: 'http://192.168.1.1/admin',
    note: 'Direct IP destination bypassing domain reputation',
  },
];

export function UrlScannerForm({
  onScan,
  isLoading,
  serverError,
  onClearServerError,
  initialUrl = '',
}) {
  const [inputUrl, setInputUrl] = useState(initialUrl);
  const [validationError, setValidationError] = useState(null);

  const activeError = validationError || serverError;

  const clearErrors = () => {
    if (validationError) setValidationError(null);
    if (onClearServerError) onClearServerError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearErrors();

    const trimmed = inputUrl.trim();
    if (!trimmed) {
      setValidationError('Please enter a target URL to evaluate.');
      return;
    }

    if (!isValidUrl(trimmed)) {
      setValidationError(
        'Invalid URL format. Please include a complete web address starting with http:// or https://'
      );
      return;
    }

    try {
      await onScan(trimmed);
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while communicating with the scanner.'
      );
    }
  };

  const handleSelectPreset = (url) => {
    setInputUrl(url);
    clearErrors();
  };

  return (
    <section className="panel panel-padded">
      <div className="section-header">
        <div className="section-title-row">
          <Search className="icon-md text-cyan" aria-hidden="true" />
          <h2>Inspect Target URL</h2>
        </div>
        <p className="section-subtitle">
          Analyzes URL structure and regional deception patterns via the FastAPI heuristic engine.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="form-stack" noValidate>
        <div className="url-input-row">
          <div className="input-wrapper">
            <label htmlFor="url-input" className="sr-only">
              Target URL to analyze
            </label>
            <input
              id="url-input"
              type="text"
              value={inputUrl}
              onChange={(e) => {
                setInputUrl(e.target.value);
                clearErrors();
              }}
              placeholder="e.g. https://example.com/login or http://bkash-eid-bonus.xyz"
              disabled={isLoading}
              className={`text-input mono ${activeError ? 'input-error' : ''}`}
              aria-invalid={activeError ? 'true' : 'false'}
              aria-describedby={activeError ? 'url-error' : undefined}
            />
            {inputUrl && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  setInputUrl('');
                  clearErrors();
                }}
                className="btn-inline-clear"
                aria-label="Clear input"
              >
                Clear
              </button>
            )}
          </div>

          <button type="submit" disabled={isLoading} className="btn-primary">
            {isLoading ? (
              <>
                <Loader2 className="icon-sm spin" aria-hidden="true" />
                <span>Evaluating...</span>
              </>
            ) : (
              <>
                <Shield className="icon-sm" aria-hidden="true" />
                <span>Scan URL</span>
              </>
            )}
          </button>
        </div>

        {activeError && (
          <div id="url-error" role="alert" className="alert-error">
            <AlertCircle className="icon-sm text-rose shrink-0" aria-hidden="true" />
            <span>{activeError}</span>
          </div>
        )}
      </form>

      <div className="presets-section">
        <div className="presets-label">
          <Sparkles className="icon-xs text-cyan" aria-hidden="true" />
          <span>Quick test presets:</span>
        </div>
        <div className="presets-list">
          {DEMO_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleSelectPreset(preset.url)}
              disabled={isLoading}
              className="btn-preset"
              title={preset.note}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <p className="form-footnote">
        <strong>Safety Sandbox:</strong> BanglaShield inspects lexical structure safely through
        FastAPI. It never connects, fetches content, or pings the submitted URL.
      </p>
    </section>
  );
}
