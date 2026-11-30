'use client';

import { Layers, ShieldAlert, MessageSquareWarning } from 'lucide-react';

const URL_RULES = [
  { id: 'proto-http-unencrypted', weight: '+25', detail: 'Plaintext http:// instead of https://' },
  { id: 'host-ip-address', weight: '+45', detail: 'Raw IPv4 or IPv6 address used as host' },
  { id: 'auth-userinfo-delimiter', weight: '+35', detail: '@ symbol in authority hiding real destination' },
  { id: 'regional-lure-mismatch', weight: '+40', detail: 'bKash, Nagad, Rocket, or telco keyword on unofficial domain' },
  { id: 'domain-high-abuse-tld', weight: '+20', detail: 'Disposable TLD such as .xyz, .top, .buzz, .click, .tk' },
  { id: 'struct-subdomain-depth', weight: '+15', detail: 'More than 4 dot-separated hostname labels' },
  { id: 'struct-non-standard-port', weight: '+15', detail: 'Explicit port other than 80 or 443' },
];

const MESSAGE_RULES = [
  { id: 'prize-advance-fee-lure', weight: '+55', detail: 'Lottery or bonus claim combined with fee/payment demand' },
  { id: 'brand-impersonation-risk', weight: '+25', detail: 'Financial/telecom brand paired with urgency, OTP request, or suspicious link' },
  { id: 'urgency-coercive-pressure', weight: '+30', detail: 'Account suspension threat combined with link or credential request' },
  { id: 'credential-harvesting-request', weight: '+40', detail: 'Requests PIN, OTP, or password without defensive warning' },
  { id: 'link-suspicious-present', weight: '+25', detail: 'Embedded HTTP or high-abuse TLD URL inside SMS text' },
  { id: 'standard-transaction-format', weight: '0', detail: 'Recognizes legitimate TrxID and balance receipt syntax' },
  { id: 'security-advisory-compliant', weight: '0', detail: 'Recognizes "Do not share OTP/PIN" safety advisories' },
];

export function ThreatPatternsView() {
  return (
    <div className="workspace-stack">
      <section className="panel panel-padded">
        <div className="section-header">
          <div className="section-title-row">
            <Layers className="icon-md text-cyan" aria-hidden="true" />
            <h2>Implemented Bangladesh Threat Patterns</h2>
          </div>
          <p className="section-subtitle">
            Deterministic rules currently evaluated by the FastAPI heuristic analyzers. Monitored
            brands include bKash, Nagad, Rocket, Upay, DBBL, Grameenphone, Robi, Banglalink, and Teletalk.
          </p>
        </div>

        <div className="pattern-sections">
          <div>
            <h3 className="pattern-group-title">
              <ShieldAlert className="icon-sm text-cyan" aria-hidden="true" />
              <span>URL Structural Heuristic Rules</span>
            </h3>
            <div className="pattern-list">
              {URL_RULES.map((rule) => (
                <div key={rule.id} className="pattern-row">
                  <div>
                    <span className="pattern-id mono">{rule.id}</span>
                    <p className="pattern-detail">{rule.detail}</p>
                  </div>
                  <span className="tag-points mono">{rule.weight} pts</span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="pattern-group-title">
              <MessageSquareWarning className="icon-sm text-cyan" aria-hidden="true" />
              <span>Bangla, Banglish &amp; English Message Rules</span>
            </h3>
            <div className="pattern-list">
              {MESSAGE_RULES.map((rule) => (
                <div key={rule.id} className="pattern-row">
                  <div>
                    <span className="pattern-id mono">{rule.id}</span>
                    <p className="pattern-detail">{rule.detail}</p>
                  </div>
                  <span className="tag-points mono">{rule.weight} pts</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
