'use client';

import { RecentHistoryList } from '@/components/common/RecentHistoryList';

export function RecentMessages({ history, onSelectMessage, onClearHistory }) {
  return (
    <RecentHistoryList
      title="Session Message History"
      emptyMessage="No messages have been evaluated yet in this session. Paste an SMS or select a test preset above."
      footerNote="Session memory only: Message text is processed locally and never stored in a database or server log."
      items={history}
      onSelectItem={onSelectMessage}
      onClearHistory={onClearHistory}
      renderItemContent={(item) => (
        <>
          <p className="history-primary">{item.snippet}</p>
          <span className="history-score mono">Score: {item.risk_score}</span>
        </>
      )}
    />
  );
}
