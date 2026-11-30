'use client';

import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';
import { getRiskMeta } from '@/lib/riskHelpers';

export function AnalysisSummaryHeader({
  riskLevel,
  badgeTitle,
  engineLabel,
  summary,
  riskScore,
  maxRiskScore,
  children,
}) {
  const riskMeta = getRiskMeta(riskLevel);
  const StatusIcon = riskMeta.icon;
  const barWidth = Math.min(100, Math.max(4, riskScore));

  return (
    <div className={`result-header result-header-${riskMeta.tone}`}>
      <div className="result-header-top">
        <div className="result-identity">
          <div className="result-icon-box">
            <StatusIcon className={`icon-lg risk-text-${riskMeta.tone}`} aria-hidden="true" />
          </div>
          <div>
            <div className="result-badges">
              <span className={`badge badge-${riskMeta.tone}`}>{badgeTitle}</span>
              <span className="pill pill-cyan mono">{engineLabel}</span>
            </div>
            <h3 className="result-summary">{summary}</h3>
          </div>
        </div>

        <div className="score-card">
          <span className="score-label">Heuristic Risk Score</span>
          <div className="score-value-row">
            <span className="score-value mono">{riskScore}</span>
            <span className="score-max mono">/ {maxRiskScore}</span>
          </div>
          <div className="score-track">
            <div
              className={`score-fill score-fill-${riskMeta.tone}`}
              style={{ width: `${barWidth}%` }}
            />
          </div>
        </div>
      </div>

      {children}
    </div>
  );
}

export function IndicatorList({
  heading,
  scoreMeaning,
  indicators,
  disclaimer,
  footerTag,
}) {
  return (
    <>
      <div className="score-meaning-bar">
        <Info className="icon-sm text-cyan shrink-0" aria-hidden="true" />
        <span>{scoreMeaning}</span>
      </div>

      <div className="result-body">
        <div className="indicator-header">
          <h4 className="indicator-heading">
            {heading} ({indicators.length})
          </h4>
          <span className="indicator-sublabel mono">Deterministic Rule Weighting</span>
        </div>

        <div className="indicator-list">
          {indicators.map((ind) => {
            const status = ind.status || 'passed';
            return (
              <div key={ind.id} className={`indicator-item indicator-${status}`}>
                <div className="indicator-row">
                  <div className="indicator-content">
                    {status === 'alert' && (
                      <XCircle className="icon-sm text-rose shrink-0" aria-hidden="true" />
                    )}
                    {status === 'warning' && (
                      <AlertTriangle className="icon-sm text-amber shrink-0" aria-hidden="true" />
                    )}
                    {(status === 'passed' || status === 'info') && (
                      <CheckCircle2 className="icon-sm text-emerald shrink-0" aria-hidden="true" />
                    )}

                    <div>
                      <div className="indicator-title-row">
                        <span className="indicator-title">{ind.title}</span>
                        <span className="tag-category mono">{ind.category}</span>
                        {ind.score_impact > 0 && (
                          <span className="tag-points mono">+{ind.score_impact} pts</span>
                        )}
                      </div>
                      <p className="indicator-desc">{ind.description}</p>
                    </div>
                  </div>

                  <span className={`status-pill status-${status}`}>{status}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="result-footer">
          <p>
            <strong>Safety Disclaimer:</strong> {disclaimer}
          </p>
          <span className="footer-tag mono">{footerTag}</span>
        </div>
      </div>
    </>
  );
}
