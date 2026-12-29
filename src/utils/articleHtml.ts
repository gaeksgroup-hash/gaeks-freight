import DOMPurify from 'dompurify';

const tags = ['p', 'br', 'div', 'h2', 'h3', 'h4', 'blockquote', 'strong', 'b', 'em', 'i', 'u', 's', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'span', 'hr', 'pre', 'code'];
const safeCss = new Set(['color', 'background-color', 'text-align', 'font-size', 'font-weight', 'font-style', 'text-decoration']);

export function isArticleHtml(content: string): boolean { return /^\s*<(?:p|div|h[2-4]|ul|ol|table|figure|blockquote|pre|img|strong|span|br)\b/i.test(content); }

export function legacyArticleHtml(content: string): string {
  const escape = (value: string) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
  return content.split(/\n\s*\n/).filter(Boolean).map((part) => `<p>${escape(part).replace(/\n/g, '<br>')}</p>`).join('');
}

export function sanitizeArticleHtml(content: string): string {
  const clean = DOMPurify.sanitize(content, { ALLOWED_TAGS: tags, ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'style', 'colspan', 'rowspan', 'width', 'height'], ALLOW_DATA_ATTR: false, ALLOW_ARIA_ATTR: false });
  const root = document.createElement('div');
  root.innerHTML = clean;
  root.querySelectorAll<HTMLElement>('*').forEach((el) => {
    const source = el.getAttribute('style') || '';
    el.removeAttribute('style');
    source.split(';').forEach((rule) => {
      const colon = rule.indexOf(':');
      if (colon < 0) return;
      const property = rule.slice(0, colon).trim().toLowerCase();
      const value = rule.slice(colon + 1).trim();
      if (safeCss.has(property) && /^[#(),.%\w\s-]{1,60}$/.test(value) && !/url|var|expression|behavior|position|import/i.test(value)) el.style.setProperty(property, value);
    });
    if (el.tagName === 'IMG') {
      const src = el.getAttribute('src') || '';
      if (!/^(https:\/\/|\/uploads\/)/i.test(src)) el.remove();
      else {
        for (const [attribute, fallback] of [['width', '1200'], ['height', '800']] as const) {
          const number = Number(el.getAttribute(attribute));
          el.setAttribute(attribute, Number.isInteger(number) && number > 0 && number <= 4000 ? String(number) : fallback);
        }
        el.setAttribute('loading', 'lazy'); el.setAttribute('decoding', 'async');
      }
    }
    if (el.tagName === 'A') {
      const href = el.getAttribute('href') || '';
      if (!/^(https:\/\/|mailto:|\/)/i.test(href)) el.removeAttribute('href');
      else if (href.startsWith('https://')) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
    }
  });
  Array.from(root.childNodes).forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE) return;
    if (!node.textContent?.trim()) { node.remove(); return; }
    const paragraph = document.createElement('p');
    root.replaceChild(paragraph, node);
    paragraph.appendChild(node);
  });
  return root.innerHTML;
}
