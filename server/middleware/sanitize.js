import xss from 'xss';

// Strict XSS options for plain chat messages
const xssOptions = {
  whiteList: {}, // No HTML tags allowed in standard chat messages
  stripIgnoreTag: true,
  stripIgnoreTagBody: ['script', 'style', 'xml', 'iframe', 'object']
};

export function sanitizeText(text) {
  if (typeof text !== 'string') return '';
  return xss(text.trim(), xssOptions);
}
