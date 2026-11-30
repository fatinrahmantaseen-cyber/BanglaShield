'use client';

import { useState } from 'react';
import { MessageSquareWarning, Loader2, Sparkles, Shield, AlertCircle } from 'lucide-react';

const MESSAGE_PRESETS = [
  {
    label: 'Bangla Lottery Lure',
    language: 'বাংলা',
    message: 'অভিনন্দন! আপনি ৫০,০০০ টাকা লটারি জিতেছেন। প্রসেসিং ফি বাবদ ১,০০০ টাকা পাঠান।',
    note: 'Advance-fee prize scam in Bangla script',
  },
  {
    label: 'Bangla Threat & OTP Demand',
    language: 'বাংলা',
    message: 'বিকাশ হেল্পডেস্ক: আপনার অ্যাকাউন্ট স্থগিত করা হয়েছে। অবিলম্বে চালু করতে পিন ও ওটিপি দিন।',
    note: 'Urgent threat + credential harvesting',
  },
  {
    label: 'Banglish Urgent Link Phish',
    language: 'Banglish',
    message:
      'Apnar bkash account 24 ghontar moddhe bondho hobe. Verify korte ei link e click korun: http://bkash-verify.xyz ebong otp din.',
    note: 'Banglish transliteration + phishing link',
  },
  {
    label: 'English Prize Scam',
    language: 'English',
    message:
      'Congratulations! You have won $10,000 cash prize. Please send $50 processing fee to claim your prize.',
    note: 'Advance-fee 419 lottery lure',
  },
  {
    label: 'Legitimate Receipt (Safe)',
    language: 'English',
    message:
      'You have received Tk 1,500.00 from 01712345678. Fee Tk 0.00. Balance Tk 2,350.00. TrxID 9H7B6K2.',
    note: 'Standard genuine mobile banking receipt',
  },
  {
    label: 'Legitimate OTP Notice (Safe)',
    language: 'English',
    message: 'Your Nagad OTP is 492019. Do not share this OTP with anyone. Valid for 2 mins.',
    note: 'Authentic authentication code with defensive warning',
  },
];

export function MessageScannerForm({
  onAnalyze,
  isLoading,
  serverError,
  onClearServerError,
}) {
  const [inputMessage, setInputMessage] = useState('');
  const [validationError, setValidationError] = useState(null);

  const activeError = validationError || serverError;

  const clearErrors = () => {
    if (validationError) setValidationError(null);
    if (onClearServerError) onClearServerError();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearErrors();

    const trimmed = inputMessage.trim();
    if (!trimmed) {
      setValidationError('Please enter a message or paste SMS text to evaluate.');
      return;
    }

    if (trimmed.length > 4096) {
      setValidationError('Message exceeds the maximum limit of 4096 characters.');
      return;
    }

    try {
      await onAnalyze(trimmed);
    } catch (err) {
      setValidationError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred while analyzing the message.'
      );
    }
  };

  const handleSelectPreset = (text) => {
    setInputMessage(text);
    clearErrors();
  };

  return (
    <section className="panel panel-padded">
      <div className="section-header">
        <div className="section-title-row">
          <MessageSquareWarning className="icon-md text-cyan" aria-hidden="true" />
          <h2>Inspect SMS &amp; Scam Messages</h2>
        </div>
        <p className="section-subtitle">
          Evaluates suspicious text messages in Bangla, Banglish, English, or mixed languages against
          common social-engineering vectors.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="form-stack" noValidate>
        <div>
          <label htmlFor="message-input" className="sr-only">
            Message text to evaluate
          </label>
          <div className="input-wrapper">
            <textarea
              id="message-input"
              rows={4}
              value={inputMessage}
              onChange={(e) => {
                setInputMessage(e.target.value);
                clearErrors();
              }}
              placeholder="Paste suspicious SMS, WhatsApp notice, or reward claim here... (Bangla script, Banglish, or English supported)"
              disabled={isLoading}
              className={`textarea-input ${activeError ? 'input-error' : ''}`}
              aria-invalid={activeError ? 'true' : 'false'}
              aria-describedby={activeError ? 'message-error' : undefined}
            />
            {inputMessage && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  setInputMessage('');
                  clearErrors();
                }}
                className="btn-textarea-clear"
                aria-label="Clear message"
              >
                Clear
              </button>
            )}
          </div>
          <div className="textarea-meta">
            <span>Supports Bangla, Banglish transliteration, and English</span>
            <span>{inputMessage.length} / 4096</span>
          </div>
        </div>

        <div className="form-actions-end">
          <button
            type="submit"
            disabled={isLoading || !inputMessage.trim()}
            className="btn-primary"
          >
            {isLoading ? (
              <>
                <Loader2 className="icon-sm spin" aria-hidden="true" />
                <span>Evaluating Message...</span>
              </>
            ) : (
              <>
                <Shield className="icon-sm" aria-hidden="true" />
                <span>Analyze Message</span>
              </>
            )}
          </button>
        </div>

        {activeError && (
          <div id="message-error" role="alert" className="alert-error">
            <AlertCircle className="icon-sm text-rose shrink-0" aria-hidden="true" />
            <span>{activeError}</span>
          </div>
        )}
      </form>

      <div className="presets-section">
        <div className="presets-label">
          <Sparkles className="icon-xs text-cyan" aria-hidden="true" />
          <span>Quick test presets:</span>
        </div>
        <div className="presets-list">
          {MESSAGE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleSelectPreset(preset.message)}
              disabled={isLoading}
              className="btn-preset"
              title={preset.note}
            >
              <span className="preset-lang mono">[{preset.language}]</span>
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <p className="form-footnote">
        <strong>Privacy Assured:</strong> BanglaShield inspects message text safely using the
        FastAPI server. Content is never sent to third-party services or written to log files.
      </p>
    </section>
  );
}
