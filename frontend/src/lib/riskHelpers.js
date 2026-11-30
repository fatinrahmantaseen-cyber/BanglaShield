import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react';

const RISK_META = {
  high: {
    label: 'High Risk',
    urlTitle: 'High Risk (Heuristic Flags)',
    messageTitle: 'High Risk Scam Indicators',
    tone: 'high',
    icon: ShieldAlert,
  },
  suspicious: {
    label: 'Suspicious',
    urlTitle: 'Suspicious (Heuristic Flags)',
    messageTitle: 'Suspicious Indicators Observed',
    tone: 'suspicious',
    icon: AlertTriangle,
  },
  low: {
    label: 'Low Risk',
    urlTitle: 'Low Risk (Baseline Passed)',
    messageTitle: 'Low Risk (Standard Baseline)',
    tone: 'low',
    icon: ShieldCheck,
  },
};

export function getRiskMeta(riskLevel) {
  return RISK_META[riskLevel] || RISK_META.low;
}
