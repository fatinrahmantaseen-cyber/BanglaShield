'use client';

import { ShieldCheck, ShieldAlert, AlertTriangle, Activity } from 'lucide-react';

export function SecurityCards({ metrics, itemLabel = 'Items' }) {
  const cards = [
    {
      title: 'Session Scans',
      value: metrics.totalScans,
      description: `${itemLabel} evaluated in current browser session`,
      icon: Activity,
      tone: 'cyan',
      badge: 'Local Session',
    },
    {
      title: 'High Risk Flags',
      value: metrics.highRiskCount,
      description: 'Heuristic risk score >= 50 (severe indicators)',
      icon: ShieldAlert,
      tone: 'high',
      badge: 'Score >= 50',
    },
    {
      title: 'Suspicious Flags',
      value: metrics.suspiciousCount,
      description: 'Heuristic risk score 16 - 49 (anomalies observed)',
      icon: AlertTriangle,
      tone: 'suspicious',
      badge: 'Score 16-49',
    },
    {
      title: 'Low Risk Baseline',
      value: metrics.lowRiskCount,
      description: 'Heuristic risk score 0 - 15 (no severe flags)',
      icon: ShieldCheck,
      tone: 'low',
      badge: 'Score 0-15',
    },
  ];

  return (
    <section className="metrics-grid" aria-label="Session statistics">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.title} className="metric-card">
            <div className="metric-card-top">
              <span className="metric-title">{card.title}</span>
              <div className={`metric-icon-box metric-icon-${card.tone}`}>
                <Icon className="icon-sm" aria-hidden="true" />
              </div>
            </div>

            <div className="metric-value-row">
              <span className="metric-value mono">{card.value}</span>
              <span className="metric-badge">{card.badge}</span>
            </div>

            <p className="metric-desc">{card.description}</p>
          </div>
        );
      })}
    </section>
  );
}
