'use client';

import { ArrowRight, Link2 } from 'lucide-react';
import { getRiskMeta } from '@/lib/riskHelpers';
import {
  AnalysisEmptyState,
  AnalysisLoadingState,
  BackendOfflineState,
} from '@/components/common/AnalysisStates';
import {
  AnalysisSummaryHeader,
  IndicatorList,
} from '@/components/common/AnalysisResultParts';

const MESSAGE_EMPTY_STEPS = [
  {
    title: '1. Prize & Lottery Lures',
    description: 'Identifies fake Eid bonuses, lotteries, and advance-fee requests.',
  },
  {
    title: '2. Urgency & Credential Theft',
    description: 'Detects artificial suspension threats demanding OTPs or PINs.',
  },
  {
    title: '3. Non-Punitive Brand Context',
    description: 'Distinguishes authentic bank receipts from brand impersonation.',
  },
];

export function MessageAnalysisPanel({
  result,
  isLoading,
  connectionError,
  onRetry,
  onInspectUrl,
}) {
  if (isLoading) {
    return (
      <AnalysisLoadingState
        title="FastAPI Message Heuristic Engine Evaluating..."
        description="Analyzing social-engineering indicators across Bangla, Banglish, and English tokens..."
        endpointLabel="POST /api/v1/analyze-message (Local Privacy Sandbox)"
      />
    );
  }

  if (connectionError && !result) {
    return <BackendOfflineState connectionError={connectionError} onRetry={onRetry} />;
  }

  if (!result) {
    return (
      <AnalysisEmptyState
        title="No Message Analyzed Yet"
        description="Paste an SMS or choose one of the test presets above to inspect social-engineering indicators, urgency pressure, credential harvesting, or deceptive links."
        steps={MESSAGE_EMPTY_STEPS}
      />
    );
  }

  const riskMeta = getRiskMeta(result.risk_level);

  return (
    <section className={`panel result-panel result-border-${riskMeta.tone}`}>
      <AnalysisSummaryHeader
        riskLevel={result.risk_level}
        badgeTitle={riskMeta.messageTitle}
        engineLabel="FastAPI Heuristic Engine"
        summary={result.summary}
        riskScore={result.risk_score}
        maxRiskScore={result.max_risk_score}
      >
        <div className="target-preview-box">
          <div className="target-preview-meta">
            <span className="target-preview-label">Evaluated Message Snippet:</span>
            <span className="target-preview-time mono">
              {new Date(result.timestamp).toLocaleTimeString()}
            </span>
          </div>
          <p className="message-snippet">&quot;{result.messageSnippet}&quot;</p>
        </div>
      </AnalysisSummaryHeader>

      {result.extracted_urls && result.extracted_urls.length > 0 && (
        <div className="extracted-urls-box">
          <div className="extracted-urls-header">
            <div className="extracted-urls-title">
              <Link2 className="icon-sm text-amber shrink-0" aria-hidden="true" />
              <span>
                Found {result.extracted_urls.length} link
                {result.extracted_urls.length > 1 ? 's' : ''} in message:
              </span>
            </div>
            <span className="extracted-urls-note">Never automatically visited or fetched</span>
          </div>

          <div className="extracted-urls-list">
            {result.extracted_urls.map((url) => (
              <div key={url} className="extracted-url-row">
                <span className="extracted-url-text mono">{url}</span>
                {onInspectUrl && (
                  <button
                    type="button"
                    onClick={() => onInspectUrl(url)}
                    className="btn-inspect-url"
                    title="Send this URL to the URL Scanner tab for safe structural inspection"
                  >
                    <span>Inspect in URL Scanner</span>
                    <ArrowRight className="icon-xs" aria-hidden="true" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <IndicatorList
        heading="Detected Indicators & Correlation"
        scoreMeaning={result.score_meaning}
        indicators={result.indicators}
        disclaimer={result.disclaimer}
        footerTag="Local Execution Only"
      />
    </section>
  );
}
