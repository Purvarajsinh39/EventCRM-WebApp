/**
 * SEO & Canonical Metadata Configuration for EventCRM
 * Source of truth for domains, default meta tags, and structured data schemas.
 */

export const SITE_CONFIG = {
  name: 'EventCRM',
  legalName: 'EventCRM',
  canonicalOrigin: 'https://event-crm-web-app.vercel.app',
  defaultTitle: 'EventCRM — Event Management, Registration & QR Check-in Platform',
  titleTemplate: '%s | EventCRM',
  defaultDescription: 'Streamline event management, attendee registrations, digital ticketing, and sub-second QR code gate check-in with EventCRM. Built for modern event organizers.',
  author: 'Vaghela Purvarajsinh',
  themeColor: '#FEF0D1',
  ogImage: '/logo512.png',
  locale: 'en_US',
  social: {
    github: 'https://github.com/Purvarajsinh39/EventCRM-WebApp'
  }
};

/**
 * Route-specific Metadata Directory
 */
export const ROUTE_METADATA = {
  '/': {
    title: 'EventCRM — Event Management, Online Registration & QR Check-in Software',
    description: 'All-in-one event management software. Create and publish events, sell tickets, manage attendee registrations, and verify QR admissions instantly at the gate.',
    canonicalPath: '/',
    robots: 'index, follow',
    ogType: 'website'
  },
  '/about': {
    title: 'About EventCRM & Platform Architecture',
    description: 'Learn about EventCRM, its engineering architecture, MERN stack foundation, and creator Vaghela Purvarajsinh.',
    canonicalPath: '/about',
    robots: 'index, follow',
    ogType: 'profile'
  },
  '/contact': {
    title: 'Contact EventCRM Support & Enterprise Sales',
    description: 'Get in touch with the EventCRM team for enterprise event setup, gate scanner staff hardware guidance, custom pricing, and technical support.',
    canonicalPath: '/contact',
    robots: 'index, follow',
    ogType: 'website'
  },
  '/help': {
    title: 'Help Center & Frequently Asked Questions (FAQ)',
    description: 'Explore answers to common questions about ticket creation, pricing tiers, gate QR scanning, attendee management, and organizer accounts on EventCRM.',
    canonicalPath: '/help',
    robots: 'index, follow',
    ogType: 'website'
  },
  '/api-docs': {
    title: 'REST API & Webhook Documentation',
    description: 'Interactive API reference and integration schemas for EventCRM. Test organizer, ticketing, attendee, and scanning endpoints.',
    canonicalPath: '/api-docs',
    robots: 'index, follow',
    ogType: 'website'
  },
  '/privacy': {
    title: 'Privacy Policy',
    description: 'Review how EventCRM collects, protects, and processes organizer and attendee data in compliance with data privacy standards.',
    canonicalPath: '/privacy',
    robots: 'index, follow',
    ogType: 'website'
  },
  '/terms': {
    title: 'Terms of Service',
    description: 'Read the terms and conditions governing the use of the EventCRM event management platform, ticketing services, and gate scanning tools.',
    canonicalPath: '/terms',
    robots: 'index, follow',
    ogType: 'website'
  },
  '/login': {
    title: 'Sign In to EventCRM',
    description: 'Sign in to access your EventCRM organizer dashboard or gate scanner staff portal.',
    canonicalPath: '/login',
    robots: 'noindex, nofollow',
    ogType: 'website'
  },
  '/register': {
    title: 'Create an EventCRM Account',
    description: 'Register as an organization or scanner staff member on EventCRM to start organizing events or verifying attendees.',
    canonicalPath: '/register',
    robots: 'noindex, nofollow',
    ogType: 'website'
  },
  '/forgot-password': {
    title: 'Reset EventCRM Password',
    description: 'Request a secure one-time password (OTP) verification to reset your EventCRM account access credentials.',
    canonicalPath: '/forgot-password',
    robots: 'noindex, nofollow',
    ogType: 'website'
  },
  '/verify-otp': {
    title: 'Verify One-Time Password',
    description: 'Verify your email with the 6-digit verification code.',
    canonicalPath: '/verify-otp',
    robots: 'noindex, nofollow',
    ogType: 'website'
  },
  '/book': {
    title: 'Book Event Tickets',
    description: 'Secure event registration and instant digital QR ticket issuance.',
    canonicalPath: '/book',
    robots: 'noindex, nofollow',
    ogType: 'website'
  }
};
