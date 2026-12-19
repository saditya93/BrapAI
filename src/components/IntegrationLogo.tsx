import React, { useId } from 'react';
import {
  siClaudecode,
  siCrewai,
  siCursor,
  siGithubcopilot,
  siGooglegemini,
  siLangchain,
  siLanggraph,
  siPydantic,
} from 'simple-icons';

interface IntegrationLogoProps {
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: { box: 'h-6 w-6 rounded-md', icon: 'h-3.5 w-3.5' },
  sm: { box: 'h-8 w-8 rounded-lg', icon: 'h-[18px] w-[18px]' },
  md: { box: 'h-10 w-10 rounded-xl', icon: 'h-[22px] w-[22px]' },
  lg: { box: 'h-11 w-11 rounded-xl', icon: 'h-6 w-6' },
} as const;

/**
 * Renders the original full-color brand mark for each supported client or
 * Python framework. Each mark sits inside a clean high-contrast icon tile
 * so dark, light, and multi-color logos stay legible on both light and dark UI.
 */
export function IntegrationLogo({
  name,
  size = 'md',
  className = '',
}: IntegrationLogoProps) {
  const uid = useId().replace(/:/g, '');
  const { box, icon } = SIZE_MAP[size];

  // Default tile is crisp white (like native app icon tiles) so authentic
  // brand colors—including Cursor black and Google multi-color—remain sharp
  // in both dark and light modes.
  let tileClass =
    'bg-white ring-1 ring-black/[0.08] shadow-[0_1px_2px_rgba(0,0,0,0.06)]';
  let glyph: React.ReactNode;

  switch (name) {
    case 'Claude Code':
      tileClass =
        'bg-[#FAF6F0] ring-1 ring-[#D97757]/20 shadow-[0_1px_2px_rgba(0,0,0,0.05)]';
      glyph = (
        <svg viewBox="0 0 24 24" fill="#D97757" aria-hidden="true" className={icon}>
          <path d={siClaudecode.path} />
        </svg>
      );
      break;

    case 'Cursor':
      glyph = (
        <svg viewBox="0 0 24 24" fill="#000000" aria-hidden="true" className={icon}>
          <path d={siCursor.path} />
        </svg>
      );
      break;

    case 'GitHub Copilot':
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <defs>
            <linearGradient id={`copilot-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1F2328" />
              <stop offset="55%" stopColor="#4B3B96" />
              <stop offset="100%" stopColor="#0969DA" />
            </linearGradient>
          </defs>
          <path fill={`url(#copilot-${uid})`} d={siGithubcopilot.path} />
        </svg>
      );
      break;

    case 'Gemini CLI':
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <defs>
            <linearGradient id={`gemini-${uid}`} x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#1C7ED6" />
              <stop offset="48%" stopColor="#4E82EE" />
              <stop offset="78%" stopColor="#9B72CB" />
              <stop offset="100%" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path fill={`url(#gemini-${uid})`} d={siGooglegemini.path} />
        </svg>
      );
      break;

    case 'Google ADK':
      // Official 4-color Google G mark
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          />
        </svg>
      );
      break;

    case 'Antigravity':
      // Official Google Antigravity multi-color blended arch mark
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <defs>
            <linearGradient id={`ag-main-${uid}`} x1="15%" y1="100%" x2="85%" y2="0%">
              <stop offset="0%" stopColor="#3186FF" />
              <stop offset="42%" stopColor="#00B95C" />
              <stop offset="72%" stopColor="#FFE432" />
              <stop offset="100%" stopColor="#FC413D" />
            </linearGradient>
            <radialGradient id={`ag-glow-${uid}`} cx="25%" cy="30%" r="55%">
              <stop offset="0%" stopColor="#3186FF" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#3186FF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path
            fill={`url(#ag-main-${uid})`}
            d="M19.8 19.6c-1.4.95-2.65.15-3.65-1.1-1.3-1.6-2.4-4.1-4.15-4.1s-2.85 2.5-4.15 4.1c-1 1.25-2.25 2.05-3.65 1.1-.75-.5-.9-1.4-.35-2.25 2.1-3.3 4.35-10.35 5.45-12.1.75-1.2 1.65-1.75 2.7-1.75s1.95.55 2.7 1.75c1.1 1.75 3.35 8.8 5.45 12.1.55.85.4 1.75-.35 2.25z"
          />
          <path
            fill={`url(#ag-glow-${uid})`}
            d="M19.8 19.6c-1.4.95-2.65.15-3.65-1.1-1.3-1.6-2.4-4.1-4.15-4.1s-2.85 2.5-4.15 4.1c-1 1.25-2.25 2.05-3.65 1.1-.75-.5-.9-1.4-.35-2.25 2.1-3.3 4.35-10.35 5.45-12.1.75-1.2 1.65-1.75 2.7-1.75s1.95.55 2.7 1.75c1.1 1.75 3.35 8.8 5.45 12.1.55.85.4 1.75-.35 2.25z"
          />
        </svg>
      );
      break;

    case 'Kiro':
      // Official AWS Kiro violet tile with crisp white rounded ghost mark
      tileClass =
        'bg-[#8845F4] ring-1 ring-[#6D28D9]/30 shadow-[0_1px_2px_rgba(109,40,217,0.22)]';
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <path
            fill="#FFFFFF"
            d="M12 2.8c-4.35 0-7.45 3.1-7.45 7.35v8.2c0 1.22 1.38 1.94 2.4 1.24l2.12-1.46a1.15 1.15 0 0 1 1.31.01l.98.68c.38.27.9.27 1.28 0l.98-.68a1.15 1.15 0 0 1 1.31-.01l2.12 1.46c1.02.7 2.4-.02 2.4-1.24v-8.2c0-4.25-3.1-7.35-7.45-7.35z"
          />
          <ellipse cx="9.6" cy="10.2" rx="1.15" ry="1.85" fill="#1E1338" />
          <ellipse cx="14.4" cy="10.2" rx="1.15" ry="1.85" fill="#1E1338" />
        </svg>
      );
      break;

    case 'Codex':
      // OpenAI Codex — dark crisp slate/charcoal tile with white OpenAI mark
      tileClass =
        'bg-[#0F172A] ring-1 ring-black/10 shadow-[0_1px_2px_rgba(0,0,0,0.12)]';
      glyph = (
        <svg viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true" className={icon}>
          <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>
      );
      break;

    case 'OpenAI Agents SDK':
      // OpenAI signature emerald badge with white mark
      tileClass =
        'bg-[#10A37F] ring-1 ring-[#0E8E6E]/30 shadow-[0_1px_2px_rgba(16,163,127,0.25)]';
      glyph = (
        <svg viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true" className={icon}>
          <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>
      );
      break;

    case 'LangChain':
      // Official LangChain deep pine surface with sky-blue mark
      tileClass =
        'bg-[#1C3C3C] ring-1 ring-[#142C2C] shadow-[0_1px_2px_rgba(0,0,0,0.16)]';
      glyph = (
        <svg viewBox="0 0 24 24" fill="#7FC8FF" aria-hidden="true" className={icon}>
          <path d={siLangchain.path} />
        </svg>
      );
      break;

    case 'LangGraph':
      // Official LangGraph deep slate-teal surface with sky-blue node mark
      tileClass =
        'bg-[#0D2B38] ring-1 ring-[#091F29] shadow-[0_1px_2px_rgba(0,0,0,0.16)]';
      glyph = (
        <svg viewBox="0 0 24 24" fill="#7FC8FF" aria-hidden="true" className={icon}>
          <path d={siLanggraph.path} />
        </svg>
      );
      break;

    case 'CrewAI':
      glyph = (
        <svg viewBox="0 0 24 24" fill="#FF5A50" aria-hidden="true" className={icon}>
          <path d={siCrewai.path} />
        </svg>
      );
      break;

    case 'Microsoft Agent Framework':
      // Official 4-color Microsoft panes
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <rect x="2.5" y="2.5" width="9" height="9" fill="#F25022" />
          <rect x="12.5" y="2.5" width="9" height="9" fill="#7FBA00" />
          <rect x="2.5" y="12.5" width="9" height="9" fill="#00A4EF" />
          <rect x="12.5" y="12.5" width="9" height="9" fill="#FFB900" />
        </svg>
      );
      break;

    case 'Semantic Kernel':
      // Microsoft Semantic Kernel purple-blue crystalline kernel mark
      tileClass =
        'bg-[#F5F2FB] ring-1 ring-[#5C2D91]/18 shadow-[0_1px_2px_rgba(92,45,145,0.08)]';
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <defs>
            <linearGradient id={`sk-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8661C5" />
              <stop offset="55%" stopColor="#5C2D91" />
              <stop offset="100%" stopColor="#0078D4" />
            </linearGradient>
          </defs>
          <path
            fill={`url(#sk-${uid})`}
            d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7L12 2.2z"
          />
          <path
            fill="#FFFFFF"
            fillOpacity="0.92"
            d="M12 6.2 16.8 9v6L12 17.8 7.2 15V9L12 6.2zm0 2.5L9.5 10.1v3.8L12 15.3l2.5-1.4v-3.8L12 8.7z"
          />
        </svg>
      );
      break;

    case 'AutoGen':
      // Microsoft AutoGen blue-to-indigo dual-agent mark
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <defs>
            <linearGradient id={`autogen-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0078D4" />
              <stop offset="55%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#6264A7" />
            </linearGradient>
          </defs>
          <path
            fill="none"
            stroke={`url(#autogen-${uid})`}
            strokeWidth="2.1"
            strokeLinecap="round"
            d="M9.6 12h4.8M12 5.4v2.8M12 15.8v2.8"
          />
          <circle cx="6.2" cy="12" r="3.6" fill="#0078D4" />
          <circle cx="17.8" cy="12" r="3.6" fill="#6264A7" />
          <circle cx="6.2" cy="12" r="1.2" fill="#FFFFFF" />
          <circle cx="17.8" cy="12" r="1.2" fill="#FFFFFF" />
        </svg>
      );
      break;

    case 'LlamaIndex':
      // Official LlamaIndex 4-color gradient order: Orange -> Pink -> Purple -> Blue
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <defs>
            <linearGradient id={`llama-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEA13C" />
              <stop offset="35%" stopColor="#FE80C6" />
              <stop offset="70%" stopColor="#7391FD" />
              <stop offset="100%" stopColor="#63DFFA" />
            </linearGradient>
          </defs>
          <rect x="3" y="3" width="18" height="4.2" rx="2.1" fill={`url(#llama-${uid})`} />
          <rect x="3" y="9.9" width="13.5" height="4.2" rx="2.1" fill={`url(#llama-${uid})`} />
          <rect x="3" y="16.8" width="9" height="4.2" rx="2.1" fill="#FEA13C" />
          <circle cx="17.8" cy="18.9" r="2.6" fill="#63DFFA" />
        </svg>
      );
      break;

    case 'Pydantic AI':
      glyph = (
        <svg viewBox="0 0 24 24" fill="#E92063" aria-hidden="true" className={icon}>
          <path d={siPydantic.path} />
        </svg>
      );
      break;

    default:
      // Official two-color Python snake mark
      glyph = (
        <svg viewBox="0 0 24 24" aria-hidden="true" className={icon}>
          <path
            fill="#3776AB"
            d="M11.914 0C5.82 0 6.2 2.656 6.2 2.656l.007 2.752h5.814v.826H3.9S0 5.789 0 11.969c0 6.18 3.403 5.96 3.403 5.96h2.03v-2.867s-.109-3.42 3.35-3.42h5.766s3.24.052 3.24-3.148V3.202S18.28 0 11.914 0zm-3.206 1.849a1.045 1.045 0 1 1 0 2.09 1.045 1.045 0 0 1 0-2.09z"
          />
          <path
            fill="#FFD43B"
            d="M12.086 24c6.094 0 5.714-2.656 5.714-2.656l-.007-2.752h-5.814v-.826H20.1S24 18.211 24 12.031c0-6.18-3.403-5.96-3.403-5.96h-2.03v2.867s.109 3.42-3.35 3.42H9.45s-3.24-.052-3.24 3.148v5.292S5.72 24 12.086 24zm3.206-1.849a1.045 1.045 0 1 1 0-2.09 1.045 1.045 0 0 1 0 2.09z"
          />
        </svg>
      );
      break;
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${tileClass} ${box} ${className}`}
    >
      {glyph}
    </span>
  );
}
