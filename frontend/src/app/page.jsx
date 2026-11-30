'use client';

import { useState, useEffect, useCallback } from 'react';
import { Radar, MessageSquareWarning } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { NoticeBanner } from '@/components/dashboard/NoticeBanner';
import { SecurityCards } from '@/components/dashboard/SecurityCards';
import { ThreatPatternsView } from '@/components/dashboard/ThreatPatternsView';
import { ArchitectureView } from '@/components/dashboard/ArchitectureView';
import { UrlScannerForm } from '@/components/scanner/UrlScannerForm';
import { RiskAnalysisPanel } from '@/components/scanner/RiskAnalysisPanel';
import { RecentScans } from '@/components/scanner/RecentScans';
import { MessageScannerForm } from '@/components/message/MessageScannerForm';
import { MessageAnalysisPanel } from '@/components/message/MessageAnalysisPanel';
import { RecentMessages } from '@/components/message/RecentMessages';
import {
  scanUrlApi,
  analyzeMessageApi,
  checkBackendHealth,
  BackendConnectionError,
} from '@/lib/api';

function computeMetrics(history) {
  return {
    totalScans: history.length,
    highRiskCount: history.filter((item) => item.risk_level === 'high').length,
    suspiciousCount: history.filter((item) => item.risk_level === 'suspicious').length,
    lowRiskCount: history.filter((item) => item.risk_level === 'low').length,
  };
}

export default function DashboardPage() {
  const [currentTab, setCurrentTab] = useState('scanner');

  // URL Scanner state
  const [currentUrlResult, setCurrentUrlResult] = useState(null);
  const [isUrlLoading, setIsUrlLoading] = useState(false);
  const [urlHistory, setUrlHistory] = useState([]);
  const [urlResultCache, setUrlResultCache] = useState({});
  const [prefilledUrl, setPrefilledUrl] = useState('');
  const [prefillVersion, setPrefillVersion] = useState(0);

  // Message Scanner state
  const [currentMessageResult, setCurrentMessageResult] = useState(null);
  const [isMessageLoading, setIsMessageLoading] = useState(false);
  const [messageHistory, setMessageHistory] = useState([]);
  const [messageResultCache, setMessageResultCache] = useState({});

  // Backend connection and error state
  const [backendOnline, setBackendOnline] = useState(null);
  const [connectionError, setConnectionError] = useState(null);
  const [urlServerError, setUrlServerError] = useState(null);
  const [messageServerError, setMessageServerError] = useState(null);

  const verifyHealth = useCallback(async () => {
    const health = await checkBackendHealth();
    if (health && health.status === 'healthy') {
      setBackendOnline(true);
      setConnectionError(null);
    } else {
      setBackendOnline(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    checkBackendHealth().then((health) => {
      if (!isMounted) return;
      if (health && health.status === 'healthy') {
        setBackendOnline(true);
        setConnectionError(null);
      } else {
        setBackendOnline(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const urlMetrics = computeMetrics(urlHistory);
  const messageMetrics = computeMetrics(messageHistory);

  const handleUrlScan = async (url) => {
    setIsUrlLoading(true);
    setUrlServerError(null);
    setConnectionError(null);

    try {
      const apiResponse = await scanUrlApi(url);
      const result = {
        ...apiResponse,
        id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      };

      setCurrentUrlResult(result);
      setBackendOnline(true);
      setUrlResultCache((prev) => ({ ...prev, [result.id]: result }));

      const historyItem = {
        id: result.id,
        url: result.url,
        hostname: result.hostname,
        timestamp: result.timestamp,
        risk_level: result.risk_level,
        risk_score: result.risk_score,
      };

      setUrlHistory((prev) => [historyItem, ...prev.filter((item) => item.url !== result.url)]);
    } catch (err) {
      if (err instanceof BackendConnectionError) {
        setBackendOnline(false);
        setConnectionError(err.message);
        setUrlServerError(err.message);
      } else if (err instanceof Error) {
        setUrlServerError(err.message);
      } else {
        setUrlServerError('An unknown error occurred while scanning the URL.');
      }
    } finally {
      setIsUrlLoading(false);
    }
  };

  const handleSelectHistoricalUrl = (item) => {
    if (urlResultCache[item.id]) {
      setCurrentUrlResult(urlResultCache[item.id]);
      setUrlServerError(null);
    }
  };

  const handleClearUrlHistory = () => {
    setUrlHistory([]);
    setUrlResultCache({});
  };

  const handleMessageScan = async (messageText) => {
    setIsMessageLoading(true);
    setMessageServerError(null);
    setConnectionError(null);

    try {
      const apiResponse = await analyzeMessageApi(messageText);
      const snippet =
        messageText.length > 90 ? `${messageText.substring(0, 87)}...` : messageText;
      const result = {
        ...apiResponse,
        id: `msg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        messageSnippet: snippet,
      };

      setCurrentMessageResult(result);
      setBackendOnline(true);
      setMessageResultCache((prev) => ({ ...prev, [result.id]: result }));

      const historyItem = {
        id: result.id,
        snippet,
        timestamp: result.timestamp,
        risk_level: result.risk_level,
        risk_score: result.risk_score,
      };

      setMessageHistory((prev) => [
        historyItem,
        ...prev.filter((item) => item.snippet !== snippet),
      ]);
    } catch (err) {
      if (err instanceof BackendConnectionError) {
        setBackendOnline(false);
        setConnectionError(err.message);
        setMessageServerError(err.message);
      } else if (err instanceof Error) {
        setMessageServerError(err.message);
      } else {
        setMessageServerError('An unknown error occurred while analyzing the message.');
      }
    } finally {
      setIsMessageLoading(false);
    }
  };

  const handleSelectHistoricalMessage = (item) => {
    if (messageResultCache[item.id]) {
      setCurrentMessageResult(messageResultCache[item.id]);
      setMessageServerError(null);
    }
  };

  const handleClearMessageHistory = () => {
    setMessageHistory([]);
    setMessageResultCache({});
  };

  const handleInspectExtractedUrl = (url) => {
    setPrefilledUrl(url);
    setPrefillVersion((prev) => prev + 1);
    setCurrentTab('scanner');
  };

  return (
    <div className="app-shell">
      <Navbar backendOnline={backendOnline} />

      <main className="main-container">
        <NoticeBanner backendOnline={backendOnline} />

        <div className="dashboard-layout">
          <Sidebar
            currentTab={currentTab}
            onSelectTab={setCurrentTab}
            backendOnline={backendOnline}
          />

          <div className="workspace">
            <div className="tab-switcher" role="tablist" aria-label="Primary scanners">
              <button
                type="button"
                role="tab"
                aria-selected={currentTab === 'scanner'}
                onClick={() => setCurrentTab('scanner')}
                className={`tab-btn ${currentTab === 'scanner' ? 'tab-btn-active' : ''}`}
              >
                <Radar className="icon-sm" aria-hidden="true" />
                <span>URL Heuristic Scanner</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={currentTab === 'sms'}
                onClick={() => setCurrentTab('sms')}
                className={`tab-btn ${currentTab === 'sms' ? 'tab-btn-active' : ''}`}
              >
                <MessageSquareWarning className="icon-sm" aria-hidden="true" />
                <span>SMS &amp; Scam Message Classifier</span>
              </button>
            </div>

            {currentTab === 'scanner' && (
              <div className="workspace-stack">
                <SecurityCards metrics={urlMetrics} itemLabel="URLs" />
                <UrlScannerForm
                  key={prefillVersion}
                  onScan={handleUrlScan}
                  isLoading={isUrlLoading}
                  serverError={urlServerError}
                  onClearServerError={() => setUrlServerError(null)}
                  initialUrl={prefilledUrl}
                />
                <RiskAnalysisPanel
                  result={currentUrlResult}
                  isLoading={isUrlLoading}
                  connectionError={connectionError}
                  onRetry={verifyHealth}
                />
                <RecentScans
                  history={urlHistory}
                  onSelectScan={handleSelectHistoricalUrl}
                  onClearHistory={handleClearUrlHistory}
                />
              </div>
            )}

            {currentTab === 'sms' && (
              <div className="workspace-stack">
                <SecurityCards metrics={messageMetrics} itemLabel="Messages" />
                <MessageScannerForm
                  onAnalyze={handleMessageScan}
                  isLoading={isMessageLoading}
                  serverError={messageServerError}
                  onClearServerError={() => setMessageServerError(null)}
                />
                <MessageAnalysisPanel
                  result={currentMessageResult}
                  isLoading={isMessageLoading}
                  connectionError={connectionError}
                  onRetry={verifyHealth}
                  onInspectUrl={handleInspectExtractedUrl}
                />
                <RecentMessages
                  history={messageHistory}
                  onSelectMessage={handleSelectHistoricalMessage}
                  onClearHistory={handleClearMessageHistory}
                />
              </div>
            )}

            {currentTab === 'threat-feed' && <ThreatPatternsView />}
            {currentTab === 'architecture' && <ArchitectureView />}
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <p>
            <strong>BanglaShield</strong> — Cybersecurity Heuristic Analysis Portfolio Project.
          </p>
          <p className="footer-subtext">
            URL Scanner &amp; Bangla/Banglish Scam Message Classifier • Offline Heuristic Engine
          </p>
        </div>
      </footer>
    </div>
  );
}
