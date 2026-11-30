'use client';

import { RecentHistoryList } from '@/components/common/RecentHistoryList';

export function RecentScans({ history, onSelectScan, onClearHistory }) {
  return (
    <RecentHistoryList
      title="Session Scan History"
      emptyMessage="No URLs have been evaluated yet in this session. Submit an address above to analyze it with the FastAPI backend."
      footerNote="Session memory only: URLs are processed in memory and never stored in a permanent database or logged."
      items={history}
      onSelectItem={onSelectScan}
      onClearHistory={onClearHistory}
      renderItemContent={(item) => (
        <>
          <div className="history-primary-row">
            <p className="history-primary mono">{item.hostname}</p>
            <span className="history-score mono">Score: {item.risk_score}</span>
          </div>
          <p className="history-secondary mono">{item.url}</p>
        </>
      )}
    />
  );
}
