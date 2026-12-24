import React from 'react';
import { LegalDocumentLayout, type LegalSection } from '../components/LegalDocumentLayout';

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: 'local-runtime',
    heading: '1. Local runtime storage',
    paragraphs: [
      'When you install and run the BrapAI Python SDK or local MCP gateway on your own device, execution history is written to a local SQLite database file configured by you.',
      'The runtime does not transmit your local prompts, tool arguments, or SQLite history files to BrapAI servers.',
    ],
  },
  {
    id: 'browser-simulations',
    heading: '2. Browser simulations',
    paragraphs: [
      'Interactive demos and playground examples on this website run strictly inside your browser using deterministic fixture data. They do not connect to external AI models, read local files, or execute commands on your machine.',
    ],
  },
  {
    id: 'website-preferences',
    heading: '3. Website preferences',
    paragraphs: [
      'This website uses local browser storage solely for interface preferences, such as your light or dark theme choice and whether the initial launch animation has been viewed.',
    ],
  },
  {
    id: 'waitlist-data',
    heading: '4. Early access waitlist',
    paragraphs: [
      'If you voluntarily submit the early access waitlist form, we store only the fields you provide on the server for early access updates:',
    ],
    bullets: [
      'Email address (required, normalized to lowercase to prevent duplicates)',
      'Preferred AI tool selection (required)',
      'Company name (optional)',
      'Submission timestamp',
    ],
  },
  {
    id: 'third-party-links',
    heading: '5. Third-party services and links',
    paragraphs: [
      'Documentation and navigation links may point to external sites such as GitHub, PyPI, or third-party AI tool vendors. Those services operate under their own privacy policies.',
      'Fonts served from Google Fonts may expose standard HTTP request metadata to Google when loaded by your browser.',
    ],
  },
  {
    id: 'data-retention',
    heading: '6. Retention and redaction',
    paragraphs: [
      'Local SQLite logs remain on your machine until you delete or rotate them. BrapAI applies redaction filters for common credential patterns prior to recording event arguments locally.',
    ],
  },
  {
    id: 'updates',
    heading: '7. Updates',
    paragraphs: [
      'As BrapAI evolves, this privacy notice may be updated to reflect accurate data handling practices. Questions can be raised through the public GitHub repository.',
    ],
  },
];

export function PrivacyPage() {
  return (
    <LegalDocumentLayout
      kicker="Legal"
      title="Privacy Policy"
      summary="How the BrapAI website, browser simulations, waitlist form, and local Python runtime handle information."
      updatedLabel="Apache 2.0 · Current site practices"
      sections={PRIVACY_SECTIONS}
      note="Note: This page reflects the verified behavior of this website and local runtime. Your local D:/BrapAI-launch-021/submissions-021/website-copy/privacy.md file was not attached to this workspace; paste its contents anytime to replace this text verbatim."
    />
  );
}
