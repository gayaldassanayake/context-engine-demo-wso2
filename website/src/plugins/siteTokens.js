const TOKEN = /\{\{(\w+)\}\}/g;
const EXPRESSION_TOKEN = /^\{(\w+)\}$/;

function replaceTokens(value, tokens) {
  return value.replace(TOKEN, (match, name) => (name in tokens ? tokens[name] : match));
}

function walk(node, tokens) {
  if (!node.children) return;
  node.children = node.children.map((child) => {
    // MDX parses a bare {{name}} in prose as an expression whose value is "{name}".
    if (child.type === 'mdxTextExpression' || child.type === 'mdxFlowExpression') {
      const m = EXPRESSION_TOKEN.exec(child.value.trim());
      if (m && m[1] in tokens) return { type: 'text', value: tokens[m[1]], position: child.position };
      return child;
    }
    if (child.type === 'text' || child.type === 'inlineCode' || child.type === 'code') {
      child.value = replaceTokens(child.value, tokens);
    }
    if (child.type === 'link' || child.type === 'image' || child.type === 'definition') {
      child.url = replaceTokens(child.url, tokens);
    }
    walk(child, tokens);
    return child;
  });
}

function remarkSiteTokens(options) {
  return (tree) => walk(tree, options.tokens);
}

module.exports = remarkSiteTokens;
module.exports.replaceTokens = replaceTokens;
