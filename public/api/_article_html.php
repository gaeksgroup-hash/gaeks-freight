<?php
declare(strict_types=1);

function gaeks_article_is_html(string $value): bool {
    return preg_match('/^\s*<(?:p|div|h[2-4]|ul|ol|table|figure|blockquote|pre|img|strong|span|br)\b/i', $value) === 1;
}

function gaeks_article_html(string $value): string {
    if (!gaeks_article_is_html($value)) {
        $paragraphs = preg_split('/\n\s*\n/', $value) ?: [];
        return implode('', array_map(static fn(string $paragraph): string => '<p>' . nl2br(htmlspecialchars($paragraph, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')) . '</p>', array_filter($paragraphs, static fn(string $part): bool => trim($part) !== '')));
    }
    if (!class_exists('DOMDocument')) return '<p>' . htmlspecialchars(strip_tags($value), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8') . '</p>';
    $allowed = array_fill_keys(['p','br','div','h2','h3','h4','blockquote','strong','b','em','i','u','s','ul','ol','li','a','img','figure','figcaption','table','thead','tbody','tr','th','td','span','hr','pre','code'], true);
    $document = new DOMDocument('1.0', 'UTF-8');
    $before = libxml_use_internal_errors(true);
    $document->loadHTML('<?xml encoding="UTF-8"><div id="gaeks-article-root">' . $value . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD | LIBXML_NONET);
    libxml_clear_errors(); libxml_use_internal_errors($before);
    $root = $document->getElementById('gaeks-article-root');
    if (!$root) return '';
    $clean = static function (DOMNode $node) use (&$clean, $allowed): void {
        foreach (iterator_to_array($node->childNodes) as $child) {
            if (!$child instanceof DOMElement) { if ($child instanceof DOMComment) $node->removeChild($child); continue; }
            $tag = strtolower($child->tagName);
            if (!isset($allowed[$tag])) { $node->removeChild($child); continue; }
            foreach (iterator_to_array($child->attributes) as $attr) {
                $name = strtolower($attr->name);
                $value = trim($attr->value);
                $keep = false;
                if ($name === 'style') {
                    $safe = [];
                    foreach (explode(';', $value) as $rule) {
                        $parts = explode(':', $rule, 2);
                        if (count($parts) !== 2) continue;
                        $property = strtolower(trim($parts[0])); $css = trim($parts[1]);
                        if (in_array($property, ['color','background-color','text-align','font-size','font-weight','font-style','text-decoration'], true) && preg_match('/^[#(),.%\w\s-]{1,60}$/', $css) && !preg_match('/url|var|expression|behavior|position|import/i', $css)) $safe[] = $property . ':' . $css;
                    }
                    if ($safe) { $child->setAttribute('style', implode(';', $safe)); $keep = true; }
                } elseif ($tag === 'img' && $name === 'src') $keep = preg_match('~^(https://|/uploads/)~i', $value) === 1;
                elseif ($tag === 'img' && $name === 'alt') $keep = true;
                elseif ($tag === 'img' && in_array($name, ['width','height'], true)) $keep = preg_match('/^[1-9][0-9]{0,3}$/', $value) === 1 && (int)$value <= 4000;
                elseif ($tag === 'a' && $name === 'href') $keep = preg_match('~^(https://|mailto:|/)~i', $value) === 1;
                elseif (in_array($tag, ['td','th'], true) && in_array($name, ['colspan','rowspan'], true)) $keep = preg_match('/^[1-9][0-9]?$/', $value) === 1;
                if (!$keep) $child->removeAttributeNode($attr);
            }
            if ($tag === 'img' && !$child->hasAttribute('src')) { $node->removeChild($child); continue; }
            if ($tag === 'img') {
                if (!$child->hasAttribute('width')) $child->setAttribute('width', '1200');
                if (!$child->hasAttribute('height')) $child->setAttribute('height', '800');
                $child->setAttribute('loading', 'lazy'); $child->setAttribute('decoding', 'async');
            }
            if ($tag === 'a' && str_starts_with($child->getAttribute('href'), 'https://')) { $child->setAttribute('target', '_blank'); $child->setAttribute('rel', 'noopener noreferrer'); }
            $clean($child);
        }
    };
    $clean($root);
    $html = '';
    foreach ($root->childNodes as $child) $html .= $document->saveHTML($child);
    return $html;
}
