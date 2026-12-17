import React, { useRef } from 'react';
import '../../pages/Auth/AuthPages.css';

interface OtpInputGridProps {
  value: string[];
  onChange: (nextDigits: string[]) => void;
  ariaLabelPrefix?: string;
}

// Reusable 6-box numeric OTP input with auto-advance, Backspace jump, and paste support
export const OtpInputGrid: React.FC<OtpInputGridProps> = ({
  value,
  onChange,
  ariaLabelPrefix = 'OTP digit',
}) => {
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleDigitChange = (index: number, raw: string) => {
    const clean = raw.replace(/[^0-9]/g, '').slice(-1);
    const next = [...value];
    next[index] = clean;
    onChange(next);

    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !value[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData('text')
      .replace(/[^0-9]/g, '')
      .slice(0, 6);

    if (!pasted) return;

    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    onChange(next);

    const focusIdx = Math.min(pasted.length, 5);
    inputRefs.current[focusIdx]?.focus();
  };

  return (
    <div className="otp-grid" onPaste={handlePaste}>
      {Array.from({ length: 6 }).map((_, idx) => (
        <input
          key={idx}
          ref={(el) => {
            inputRefs.current[idx] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={1}
          required
          aria-label={`${ariaLabelPrefix} ${idx + 1}`}
          className="otp-box"
          value={value[idx] || ''}
          onChange={(e) => handleDigitChange(idx, e.target.value)}
          onKeyDown={(e) => handleKeyDown(idx, e)}
        />
      ))}
    </div>
  );
};
