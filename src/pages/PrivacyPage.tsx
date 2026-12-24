import React from 'react';
import { LegalDocumentLayout, type LegalSection } from '../components/LegalDocumentLayout';

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'local-runtime',
    heading: '1. Local runtime storage',
    paragraphs: [
      'When you install and run the BrapAI Python SDK or local MCP gateway on your own device, execution history is written to a local SQLite database file configured by you.',
      'The runtime does not transmit your local prompts, tool arguments, or SQLite history files to BrapAI servers. Common credential patterns are redacted prior to writing event arguments into local execution history.',
    ],
  },
  {
    id: 'browser-simulations',
    heading: '2. Browser simulations',
    paragraphs: [
      'Interactive demos and playground examples on this website run strictly inside your browser using deterministic sample data. They do not connect to external AI models, read local files, or execute commands on your machine.',
    ],
  },
  {
    id: 'website-preferences',
    heading: '3. Cookies and browser storage',
    paragraphs: [
      'This website uses an essential consent cookie (brapai_consent) and local browser storage (brapai-cookie-consent) to remember your cookie preferences for up to 180 days so the prompt does not reappear on every visit.',
      'Optional interface preferences store your light or dark theme choice and whether the opening launch animation has been viewed or skipped. An analytics toggle is also provided for transparency; no third-party analytics or advertising trackers are currently active on this site. You can update or withdraw optional preferences anytime via Cookie settings in the footer.',
    ],
  },
  {
    id: 'waitlist-data',
    heading: '4. Early access waitlist',
    paragraphs: [
      'If you voluntarily submit the early access waitlist form, we store only the information you provide in a private, non-public server-side data store used strictly for early access updates:',
    ],
    bullets: [
      'Email address (required, normalized to lowercase solely to prevent duplicate entries)',
      'Selected role (Personal, Creator, or Business)',
      'Generated invite code and optional referring invite code used during signup',
      'Submission timestamp (UTC) and verification status',
      'No public endpoint exposes submitted waitlist entries.',
    ],
  },
  {
    id: 'rate-limiting',
    heading: '5. Abuse prevention and rate limiting',
    paragraphs: [
      'To protect the waitlist endpoint from automated abuse, the server applies temporary, in-memory request rate limiting keyed by network IP address and ignores hidden honeypot form fields.',
      'Temporary rate-limit timestamps are automatically discarded from memory after a short rolling window and are not written to persistent storage.',
    ],
  },
  {
    id: 'data-retention',
    heading: '6. Retention and deletion requests',
    paragraphs: [
      'Waitlist entries are retained only while early access communications are active, until the waitlist closes, or until you request deletion. Local SQLite execution history stays solely on your machine until you delete or rotate it.',
      'To request access, correction, or deletion of a waitlist submission, contact the maintainers through the public Contact page or GitHub repository (github.com/BrapAi/brapai). Please avoid posting your email address publicly in an issue; reference the approximate submission date and maintainers will coordinate private verification before removing the record.',
    ],
  },
  {
    id: 'third-party-links',
    heading: '7. Third-party services and links',
    paragraphs: [
      'Documentation, navigation, and footer links connect to external services including GitHub, PyPI, the official Model Context Protocol Registry, and third-party AI tool vendors. Those services operate under their own privacy policies.',
      'Web fonts loaded from Google Fonts may expose standard HTTP request metadata to Google when fetched by your browser.',
    ],
  },
  {
    id: 'contact-and-updates',
    heading: '8. Contact and updates',
    paragraphs: [
      'For privacy questions or removal requests, reach the BrapAI maintainers via the GitHub repository (https://github.com/BrapAi/brapai/issues) or the Contact page below.',
      'This policy may be updated to reflect accurate data handling practices as the website and software evolve.',
    ],
  },
];

export function PrivacyPage() {
  return (
    <LegalDocumentLayout
      kicker="Legal"
      title="Privacy Policy"
      summary="How the BrapAI website, browser simulations, early access waitlist, and local Python runtime handle information."
      updatedLabel="Last updated: December 23, 2026"
      sections={PRIVACY_SECTIONS}
    />
  );
}
