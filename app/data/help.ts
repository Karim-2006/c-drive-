export interface FaqItem {
  id: string
  category: string
  question: string
  answer: string
}

export const faqCategories = ['Getting started', 'Analysis', 'Billing', 'Privacy'] as const

export const faqs: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'Getting started',
    question: 'How do I capture a good analysis clip?',
    answer:
      'Use a tripod or lean your phone against a stable surface 4–6 m from the contact zone. Film the full body from feet to racket tip, keep the player centred and use the frame-rate recommended for your sport (60 fps for tennis, 120 fps for badminton, table tennis and squash). The camera guide inside Analyze walks you through angle, distance and lighting for each sport.'
  },
  {
    id: 'faq-2',
    category: 'Getting started',
    question: 'Which sports are supported?',
    answer:
      'Tennis, badminton, table tennis, pickleball and squash. Each sport ships with its own stroke library, phase model, joint set and metrics, so reports reflect the mechanics that matter for that sport.'
  },
  {
    id: 'faq-3',
    category: 'Analysis',
    question: 'Is the analysis live in this build?',
    answer:
      'No. This is the Phase 01 frontend. The analyze pipeline, progress charts, leaderboard and coaching screens are fully built but currently run on clearly-labelled demonstration data. Once the analysis API is connected, the same screens consume real reports without layout changes.'
  },
  {
    id: 'faq-4',
    category: 'Analysis',
    question: 'How long does an analysis take?',
    answer:
      'The pipeline prepares the video, detects the player, extracts keypoints, tracks movement, segments stroke phases, computes metrics and generates coaching feedback. Processing time depends on clip length and queue priority; the processing screen shows the current stage and progress.'
  },
  {
    id: 'faq-5',
    category: 'Analysis',
    question: 'Can I analyze the same clip twice?',
    answer:
      'Yes — use “Retake or replace” on the review screen before submitting, or start a new analysis from the video library. Re-testing with identical capture conditions produces the most useful comparisons.'
  },
  {
    id: 'faq-6',
    category: 'Billing',
    question: 'How do analysis credits work?',
    answer:
      'Each completed analysis consumes one credit. Credits reset at the start of every billing cycle; unused credits do not roll over unless your plan states otherwise. Your remaining credits are always visible on the Dashboard and Subscription screens.'
  },
  {
    id: 'faq-7',
    category: 'Billing',
    question: 'Can I cancel at any time?',
    answer:
      'Yes. Open Subscription → Cancel plan. Access continues until the end of the current billing period. Payment processing is not connected in this build, so upgrades and cancellations only affect local demonstration state.'
  },
  {
    id: 'faq-8',
    category: 'Billing',
    question: 'Do you offer refunds?',
    answer:
      'Refund eligibility depends on your region and how much of the billing period has been used. Contact support with your invoice number and we will review the request. No real payments are taken in this build.'
  },
  {
    id: 'faq-9',
    category: 'Privacy',
    question: 'Who can see my videos and reports?',
    answer:
      'Only you by default. Public profile visibility, statistics sharing and leaderboard participation are separate opt-in settings under Settings → Privacy. Videos are never shared with other athletes.'
  },
  {
    id: 'faq-10',
    category: 'Privacy',
    question: 'How do I delete my account?',
    answer:
      'Settings → Danger zone → Delete account removes your profile, clips and reports. This action is permanent. In this frontend build the deletion clears local demonstration state only.'
  }
]

export const supportTopics = [
  { id: 'bug', label: 'Report a problem', description: 'Something is broken or behaving unexpectedly', icon: 'alert-triangle' },
  { id: 'billing-question', label: 'Billing question', description: 'Plans, credits, invoices or cancellations', icon: 'credit-card' },
  { id: 'analysis-question', label: 'Analysis question', description: 'Capture guidance, quality checks or reports', icon: 'scan' },
  { id: 'feedback', label: 'Feature request', description: 'Tell us what would make Rally Coach better', icon: 'sparkles' }
]

export interface LegalSection {
  heading: string
  paragraphs: string[]
}

export const termsSections: LegalSection[] = [
  {
    heading: '1. About Rally Coach',
    paragraphs: [
      'Rally Coach provides software-based motion analysis and training guidance for racket sports. This document is a Phase 01 frontend preview of the service terms and is not a final legal agreement.',
      'By creating an account you agree to use the service for personal, non-commercial training purposes unless a separate coaching licence has been agreed.'
    ]
  },
  {
    heading: '2. Accounts',
    paragraphs: [
      'You must provide accurate registration details and keep your credentials secure. You are responsible for activity performed through your account.',
      'Accounts are personal. Sharing analysis credits or reselling access is not permitted.'
    ]
  },
  {
    heading: '3. Analysis output',
    paragraphs: [
      'Analysis output is informational. It is not medical advice, diagnosis, or a substitute for a qualified coach. Seek professional guidance before changing training loads or technique if you have an injury.',
      'Demonstration data shown in this build does not represent a real measurement of your movement.'
    ]
  },
  {
    heading: '4. Subscriptions and billing',
    paragraphs: [
      'Paid plans renew automatically for the selected interval until cancelled. Prices and credit allowances are shown before purchase and are stored in the application configuration.',
      'In this frontend build no payment provider is connected and no charges are made.'
    ]
  },
  {
    heading: '5. Acceptable use',
    paragraphs: [
      'Do not upload content you do not have the right to use, or content involving other people without their consent. Do not attempt to reverse engineer, scrape or overload the service.'
    ]
  },
  {
    heading: '6. Changes',
    paragraphs: [
      'Features, plans and these terms may evolve as the product moves through development phases. Material changes will be communicated to the email address on your account.'
    ]
  }
]

export const privacySections: LegalSection[] = [
  {
    heading: '1. Data we collect',
    paragraphs: [
      'Account data (email, name, country), athlete profile data you choose to add (sport, experience, goals, height, weight), videos you upload, and the analysis results derived from them.',
      'Product telemetry such as page performance and error reports helps us keep the application stable.'
    ]
  },
  {
    heading: '2. How video is used',
    paragraphs: [
      'Videos are processed to extract body keypoints and stroke metrics. In this frontend preview, recorded clips stay in your browser session and are never uploaded.',
      'When the analysis API is connected, uploads will be encrypted in transit and retained according to your plan’s history window, then deleted.'
    ]
  },
  {
    heading: '3. Legal basis and retention',
    paragraphs: [
      'We process data to perform the service you requested and, for optional features such as public profiles, on the basis of your consent which you may withdraw at any time in Settings → Privacy.',
      'Analysis history follows your plan retention window; billing records are retained as required by tax law.'
    ]
  },
  {
    heading: '4. Your rights',
    paragraphs: [
      'You can access, correct, export or delete your data from Settings. Account deletion removes your profile and analysis history.',
      'For data requests, contact support. We respond within the period required by applicable law.'
    ]
  },
  {
    heading: '5. Sharing',
    paragraphs: [
      'We do not sell personal data. Processors (hosting, payments, email) act on our instructions under contract. Public profile visibility and leaderboard participation are opt-in.'
    ]
  },
  {
    heading: '6. Cookies',
    paragraphs: [
      'Rally Coach stores a small number of preferences in your browser: theme, onboarding draft, profile edits and notification read state. These are functional, not advertising, cookies or storage keys.',
      'Clearing site data removes them. No analytics or advertising scripts are loaded in this Phase 01 build.'
    ]
  }
]
