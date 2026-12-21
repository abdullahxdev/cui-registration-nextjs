import 'server-only';
import sanitizeHtml from 'sanitize-html';

// Allow-list for teacher notes: simple formatting and https/mailto links only.
// Anything else (<script>, <img onerror>, <iframe>, style, javascript: URLs) is escaped,
// so it is shown as plain text and never runs.
const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ['p', 'br', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li', 'a'],
  allowedAttributes: { a: ['href'] },
  allowedSchemes: ['https', 'mailto'],
  allowProtocolRelative: false,
  disallowedTagsMode: 'escape',
  transformTags: { a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer nofollow', target: '_blank' }) },
};

export const sanitizeNote = (html: string) => sanitizeHtml(html, OPTIONS);
