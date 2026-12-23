/**
 * Mark fenced code blocks as keyboard focus targets so wide samples scroll with
 * the arrow keys before any client script runs (same contract as the .cn site).
 *
 * Kept as ESM because Next's MDX loader imports the plugin before TypeScript
 * compilation.
 *
 * @typedef {import('hast').Root} Root
 * @typedef {import('hast').Element} Element
 */

/**
 * @returns {(tree: Root) => void}
 */
export default function rehypeTabbablePre() {
  return (tree) => {
    /** @param {Root | Element} node */
    const visit = (node) => {
      if (node.type === 'element' && node.tagName === 'pre') {
        node.properties.tabIndex = 0;
      }
      for (const child of node.children) {
        if (child.type === 'element') visit(child);
      }
    };
    visit(tree);
  };
}
