// Everything you are likely to change lives here.
// After editing, run `npm run build` and commit the result.

export const SITE = 'https://synthesisbioconsulting.com';
export const EMAIL = 'sam@synthesisbioconsulting.com';

// CONTACT FORM ENDPOINT
// Create a form at https://formspree.io and paste its URL here,
// e.g. 'https://formspree.io/f/abcdwxyz'. This URL is public, not a secret.
// While it is empty the form can't send: visitors are offered their answers as a
// ready-written email instead.
export const FORM_ENDPOINT = '';
// Named on the privacy page as the company that handles form submissions.
export const FORM_PROCESSOR = 'Formspree';

// BOOKING LINK
// Paste your Cal.com or Calendly URL here, e.g. 'https://cal.com/your-name/intro'.
// While it is empty the "Book a 20-minute intro call" button is left out of the site.
export const BOOKING_URL = '';

// REGULATORY FRAMEWORKS, shown on the homepage
// CONFIRM BEFORE SHIPPING: this is a placeholder list. Edit it, then set
// REGULATORY_CONFIRMED to true to silence the build reminder.
export const REGULATORY_CONFIRMED = false;
export const REGULATORY_FRAMEWORKS = [
  'FDA 510(k)',
  'De Novo',
  'PCCP',
  'EU MDR',
  'UK MHRA',
  'ISO 13485',
  'HIPAA',
  'GDPR',
];
