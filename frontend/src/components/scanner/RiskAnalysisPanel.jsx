'use client';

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

const URL_EMPTY_STEPS = [
  {
    title: '1. Protocol & IP Host',
    description: 'Checks encryption status and detects raw numeric IP destinations.',
  },
  {
    title: '2. Regional Lures',
    description: 'Detects bKash, Nagad, and telecom keywords on unofficial hosts.',
  },
  {
    title: '3. TLD & Subdomains',
    description: 'Flags high-abuse TLDs and suspicious subdomain stacking.',
  },
];

export function RiskAnalysisPanel({ result, isLoading, connectionError, onRetry }) {
  if (isLoading) {
    return (
      <AnalysisLoadingState
        title="FastAPI Heuristic Engine Analyzing..."
        description="Statically evaluating URL lexical structure, scheme encryption, IP-host literals, and regional brand lure patterns..."
        endpointLabel="POST /api/v1/scan-url (Zero Network Sandbox)"
      />
    );
  }

  if (connectionError && !result) {
    return <BackendOfflineState connectionError={connectionError} onRetry={onRetry} />;
  }

  if (!result) {
    return (
      <AnalysisEmptyState
        title="No URL Analyzed Yet"
        description="Submit an address above or choose a preset to inspect its structural indicators via the BanglaShield FastAPI backend."
        steps={URL_EMPTY_STEPS}
      />
    );
  }

  const riskMeta = getRiskMeta(result.risk_level);

  return (
    <section className={`panel result-panel result-border-${riskMeta.tone}`}>
      <AnalysisSummaryHeader
        riskLevel={result.risk_level}
        badgeTitle={riskMeta.urlTitle}
        engineLabel="FastAPI Backend Engine"
        summary={result.summary}
        riskScore={result.risk_score}
        maxRiskScore={result.max_risk_score}
      >
        <div className="target-preview-box">
          <div className="target-preview-meta">
            <span className="target-preview-label">Target Inspected (Local Sandbox):</span>
            <span className="target-preview-time mono">{result.timestamp}</span>
          </div>
          <div className="target-preview-url mono">{result.url}</div>
        </div>
      </AnalysisSummaryHeader>

      <IndicatorList
        heading="Detected Indicators"
        scoreMeaning={result.score_meaning}
        indicators={result.indicators}
        disclaimer={result.disclaimer}
        footerTag="Zero Outbound Traffic"
      />
    </section>
  );
}
