'use client';

import { History, Trash2 } from 'lucide-react';
import { getRiskMeta } from '@/lib/riskHelpers';

export function RecentHistoryList({
  title,
  emptyMessage,
  footerNote,
  items,
  onSelectItem,
  onClearHistory,
  renderItemContent,
}) {
  return (
    <section className="panel panel-padded">
      <div className="history-header">
        <div className="history-title-group">
          <History className="icon-sm text-cyan" aria-hidden="true" />
          <h3 className="history-title">{title}</h3>
          <span className="count-pill mono">{items.length}</span>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="btn-clear-history"
            title="Clear in-memory session history"
          >
            <Trash2 className="icon-xs" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="history-empty">{emptyMessage}</div>
      ) : (
        <div className="history-list">
          {items.map((item) => {
            const riskMeta = getRiskMeta(item.risk_level);
            const Icon = riskMeta.icon;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item)}
                className="history-item"
              >
                <div className="history-item-left">
                  <Icon className="icon-sm text-muted shrink-0" aria-hidden="true" />
                  <div className="history-item-text">{renderItemContent(item)}</div>
                </div>

                <div className="history-item-right">
                  <span className="history-time mono">
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <span className={`history-badge mono badge-${riskMeta.tone}`}>
                    {riskMeta.label} ({item.risk_score})
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      <p className="history-footer-note">{footerNote}</p>
    </section>
  );
}
