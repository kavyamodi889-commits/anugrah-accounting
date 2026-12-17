import React, { useRef } from 'react';

interface OtpSixSlotInputProps {
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}

export function OtpSixSlotInput({ value, onChange, disabled = false }: OtpSixSlotInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');

  const handleChange = (index: number, char: string) => {
    const clean = char.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      onChange(next.join(''));
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6);
      onChange(pasted);
      const focusIdx = Math.min(pasted.length, 5);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    onChange(next.join(''));
    if (index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <div className="flex items-center justify-between gap-2 sm:gap-3" role="group" aria-label="6-digit OTP">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputsRef.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={6}
          disabled={disabled}
          value={digit}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          aria-label={`OTP digit ${i + 1}`}
          className={`h-12 w-10 sm:h-14 sm:w-12 rounded-xl border text-center font-mono text-lg font-semibold transition-all duration-200 focus:outline-none focus:ring-2 ${
            digit
              ? 'border-burgundy bg-ivory text-burgundy focus:ring-burgundy/25'
              : 'border-hairline bg-white text-charcoal focus:border-burgundy focus:ring-burgundy/20'
          }`}
        />
      ))}
    </div>
  );
}
