import React from 'react';
import { Link } from 'react-router-dom';
import { CLIENT_INTEGRATIONS } from '../data/siteData';
import { IntegrationLogo } from './IntegrationLogo';

// Show only integrations with active configuration, connection testing, or
// tested direct tool-execution support (excluding items still under evaluation).
const SUPPORTED_ITEMS = CLIENT_INTEGRATIONS.filter(
  (item) => item.tier !== 'Under evaluation'
);

export function SupportedLogoMarquee() {
  return (
    <div className="mt-10 w-full max-w-[960px]">
      <div className="mb-5 text-[11px] font-medium tracking-[0.04em] text-[var(--text-secondary)]">
        Supported tools &amp; frameworks
      </div>

      <div className="marquee-mask relative w-full overflow-hidden py-2">
        <div className="marquee-track">
          {/* Primary accessible track */}
          <div className="flex shrink-0 items-center gap-10 pr-10 sm:gap-12 sm:pr-12">
            {SUPPORTED_ITEMS.map((item) => (
              <Link
                key={`primary-${item.name}`}
                to="/integrations"
                className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap"
              >
                <IntegrationLogo
                  name={item.name}
                  size="md"
                  className="transition-transform duration-200 group-hover:scale-110"
                />
                <span className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-secondary)] transition-colors duration-150 group-hover:text-[var(--text-primary)]">
                  {item.name}
                </span>
              </Link>
            ))}
          </div>

          {/* Seamless duplicate track for infinite loop */}
          <div
            aria-hidden="true"
            className="flex shrink-0 items-center gap-10 pr-10 sm:gap-12 sm:pr-12"
          >
            {SUPPORTED_ITEMS.map((item) => (
              <Link
                key={`clone-${item.name}`}
                to="/integrations"
                tabIndex={-1}
                className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap"
              >
                <IntegrationLogo
                  name={item.name}
                  size="md"
                  className="transition-transform duration-200 group-hover:scale-110"
                />
                <span className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-secondary)] transition-colors duration-150 group-hover:text-[var(--text-primary)]">
                  {item.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
