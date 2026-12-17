const vm = require('vm');
const yaml = require('js-yaml');

/**
 * Process MDX content and convert to clean markdown
 */
async function processMarkdownFile(content, constants = {}, sourceDir, options = {}) {
  const { siteBase = '' } = options;
  const { masked, restore } = maskCode(content);
  let result = masked;

  // Step 1: Remove import statements
  result = removeImports(result);

  // Step 2: Remove frontmatter (will be added back with minimal info)
  const { frontmatter, body } = extractFrontmatter(result);
  result = body;

  // Step 3: Convert or strip JSX components and directives, keeping their inner content
  result = stripJSX(result, siteBase);

  // Step 4: Point site-relative images at the deployed site
  result = resolveImages(result, siteBase);

  // Step 5: Clean up excessive whitespace
  result = restore(cleanupWhitespace(result));

  // Add back minimal frontmatter if title exists
  if (frontmatter.title) {
    const minimalFrontmatter = yaml.dump({ title: restore(frontmatter.title) });
    result = `---\n${minimalFrontmatter}---\n\n${result}`;
  }

  return result;
}

// Swap fenced blocks and inline code for placeholders so later passes leave them untouched.
function maskCode(content) {
  const saved = [];
  const hold = (text) => `\u0000${saved.push(text) - 1}\u0000`;
  const lines = content.split('\n');
  const out = [];
  let fence = null;
  let block = [];
  for (const line of lines) {
    const m = line.match(/^\s*(`{3,}|~{3,})/);
    if (fence) {
      block.push(line);
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length && line.trim() === m[1]) {
        out.push(hold(block.join('\n')));
        fence = null;
        block = [];
      }
    } else if (m) {
      fence = m[1];
      block = [line];
    } else {
      out.push(line.replace(/(?<!`)(`+)(?!`)[^\n]*?(?<!`)\1(?!`)/g, hold));
    }
  }
  if (fence) out.push(hold(block.join('\n')));
  const restore = (text) => text.replace(/\u0000(\d+)\u0000/g, (_, i) => saved[Number(i)]);
  return { masked: out.join('\n'), restore };
}

function extractFrontmatter(content) {
  const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n/);
  if (!frontmatterMatch) {
    return { frontmatter: {}, body: content };
  }

  const frontmatterBlock = frontmatterMatch[1];
  const frontmatter = {};

  // Parse simple key: value pairs
  const titleMatch = frontmatterBlock.match(/title:\s*(.+)/);
  if (titleMatch) {
    frontmatter.title = titleMatch[1].trim().replace(/^['"](.*)['"]$/, '$1');
  }

  const body = content.slice(frontmatterMatch[0].length);
  return { frontmatter, body };
}

function removeImports(content) {
  return content
    .replace(/^import\s+[\w*{}\s,$]+?\s+from\s+['"][^'"\n]+['"];?[ \t]*$/gm, '')
    .replace(/^import\s+['"][^'"\n]+['"];?[ \t]*$/gm, '');
}

function toSiteUrl(target, siteBase) {
  return target.startsWith('/') && !target.startsWith('//') ? siteBase + target : target;
}

function resolveImages(content, siteBase) {
  return content.replace(/(!\[[^\]]*\]\()([^)\s]+)/g, (_, head, target) => head + toSiteUrl(target, siteBase));
}

// Reads a JSX opening tag starting at `start` (the `<`). Returns its name, raw attributes and end index.
function readOpeningTag(content, start) {
  const nameMatch = /^<([A-Z][\w.]*)/.exec(content.slice(start));
  if (!nameMatch) return null;
  let i = start + nameMatch[0].length;
  const attrs = {};
  while (i < content.length) {
    const rest = content.slice(i);
    const ws = /^\s*/.exec(rest)[0];
    i += ws.length;
    if (content.startsWith('/>', i)) return { name: nameMatch[1], attrs, end: i + 2, selfClosing: true };
    if (content[i] === '>') return { name: nameMatch[1], attrs, end: i + 1, selfClosing: false };
    const attr = /^([\w-]+)(\s*=\s*)?/.exec(content.slice(i));
    if (!attr) return null;
    i += attr[0].length;
    if (!attr[2]) {
      attrs[attr[1]] = 'true';
      continue;
    }
    const q = content[i];
    if (q === '"' || q === "'") {
      const close = content.indexOf(q, i + 1);
      if (close < 0) return null;
      attrs[attr[1]] = JSON.stringify(content.slice(i + 1, close));
      i = close + 1;
    } else if (q === '{') {
      const close = matchBrace(content, i);
      if (close < 0) return null;
      attrs[attr[1]] = content.slice(i + 1, close);
      i = close + 1;
    } else {
      return null;
    }
  }
  return null;
}

function matchBrace(content, open) {
  let depth = 0;
  let quote = null;
  for (let i = open; i < content.length; i++) {
    const c = content[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
    } else if (c === '"' || c === "'" || c === '`') {
      quote = c;
    } else if (c === '{') {
      depth++;
    } else if (c === '}' && --depth === 0) {
      return i;
    }
  }
  return -1;
}

function evalAttr(expr) {
  try {
    return vm.runInNewContext(`(${expr})`, {}, { timeout: 100 });
  } catch {
    return undefined;
  }
}

const COMPONENT_MARKDOWN = {
  StartHere({ items }, siteBase) {
    if (!Array.isArray(items)) return '';
    return items.map((item) => `- [${item.title}](${toSiteUrl(item.to, siteBase)}): ${item.text}`).join('\n');
  },
  Graph({ label, nodes, edges }) {
    if (!Array.isArray(nodes) || !Array.isArray(edges)) return '';
    const names = new Map(
      nodes.map((n) => [n.id, n.sub ? `${n.title} (${[].concat(n.sub).join(', ')})` : n.title])
    );
    const lines = edges.map((e) => {
      const from = names.get(e.from) || e.from;
      const to = names.get(e.to) || e.to;
      return e.label ? `- ${from} → ${e.label} → ${to}` : `- ${from} → ${to}`;
    });
    return (label ? `${label}:\n\n` : '') + lines.join('\n');
  },
};

function componentToMarkdown(tag, siteBase) {
  const convert = COMPONENT_MARKDOWN[tag.name];
  if (!convert) return '';
  const props = {};
  for (const [key, expr] of Object.entries(tag.attrs)) props[key] = evalAttr(expr);
  return convert(props, siteBase);
}

function stripComponents(content, siteBase) {
  let result = content;
  let from = 0;
  for (;;) {
    const open = result.slice(from).search(/<[A-Z]/);
    if (open < 0) break;
    const start = from + open;
    const tag = readOpeningTag(result, start);
    if (!tag) {
      from = start + 1;
      continue;
    }
    if (tag.selfClosing) {
      const replacement = componentToMarkdown(tag, siteBase);
      result = result.slice(0, start) + replacement + result.slice(tag.end);
      from = start + replacement.length;
      continue;
    }
    const close = findClosingTag(result, tag.name, tag.end);
    if (close) {
      result = result.slice(0, start) + result.slice(tag.end, close.start) + result.slice(close.end);
    } else {
      result = result.slice(0, start) + result.slice(tag.end);
    }
    from = start;
  }
  return result.replace(/<\/[A-Z][\w.]*\s*>/g, '');
}

function findClosingTag(content, name, from) {
  const escaped = name.replace(/\./g, '\\.');
  const re = new RegExp(`<${escaped}(?=[\\s/>])|<\\/${escaped}\\s*>`, 'g');
  re.lastIndex = from;
  let depth = 1;
  let m;
  while ((m = re.exec(content))) {
    if (m[0][1] !== '/') {
      const inner = readOpeningTag(content, m.index);
      if (inner && !inner.selfClosing) depth++;
      continue;
    }
    if (--depth === 0) return { start: m.index, end: m.index + m[0].length };
  }
  return null;
}

function stripJSX(content, siteBase) {
  let result = content;

  // Docusaurus admonitions: drop the fences, keep a title as a bold line
  result = result.replace(/^:::[a-z]+[ \t]*(?:\[([^\]\n]*)\]|([^\n]*?))[ \t]*$/gm, (_, bracketTitle, plainTitle) => {
    const title = (bracketTitle || plainTitle || '').trim();
    return title ? `**${title}**\n` : '';
  });
  result = result.replace(/^:::\s*$/gm, '');

  result = stripComponents(result, siteBase);

  // Remove div/span tags with classNames but keep content
  result = result.replace(/<(div|span)[^>]*>([\s\S]*?)<\/\1>/g, '$2');

  // Remove HTML comments
  result = result.replace(/<!--[\s\S]*?-->/g, '');

  return result;
}

function cleanupWhitespace(content) {
  let result = content;

  // Remove excessive blank lines
  result = result.replace(/\n{3,}/g, '\n\n');

  // Remove trailing whitespace from lines
  result = result.replace(/[ \t]+$/gm, '');

  return result.trim() + '\n';
}

module.exports = {
  processMarkdownFile,
};
