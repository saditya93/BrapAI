import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { codeToHtml } from 'shiki';
import { useTheme } from '../context/ThemeContext';

interface CodeBlockProps {
  code: string;
  language: 'python' | 'bash' | 'json' | 'markdown' | 'xml' | 'text';
  filename?: string;
  className?: string;
}

export function CodeBlock({ code, language, filename, className = '' }: CodeBlockProps) {
  const { theme } = useTheme();
  const [html, setHtml] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    const shikiTheme = theme === 'dark' ? 'github-dark' : 'github-light';

    codeToHtml(code, {
      lang: language,
      theme: shikiTheme,
      colorReplacements:
        theme === 'dark'
          ? {
              '#24292e': 'transparent',
            }
          : {
              '#fff': 'transparent',
              '#ffffff': 'transparent',
            },
    })
      .then((out) => {
        if (active) setHtml(out);
      })
      .catch(() => {
        if (active) setHtml('');
      });

    return () => {
      active = false;
    };
  }, [code, language, theme]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const el = document.createElement('textarea');
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-secondary)] ${className}`}
    >
      <div className="flex items-center justify-between gap-4 border-b border-[var(--border-hairline)] px-4 py-2.5">
        <span className="truncate font-mono text-xs text-[var(--text-secondary)]">
          {filename || language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copied ? 'Copied code' : 'Copy code'}
          className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors duration-150 hover:bg-[var(--bg-interactive)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4 sm:p-5">
        {html ? (
          <div
            className="shiki-frame"
            // Shiki generates sanitized syntax-highlighted HTML from static local code strings
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <pre className="m-0 font-mono text-[13px] leading-[1.65] text-[var(--text-primary)]">
            <code>{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
