import type { Root as HastRoot, Nodes } from "hast";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";

export type TocHeading = {
  depth: 2 | 3;
  slug: string;
  text: string;
};

const cache = new Map<string, TocHeading[]>();

function textContent(node: Nodes): string {
  if (node.type === "text") return node.value;
  if ("children" in node && Array.isArray(node.children)) {
    return node.children.map(textContent).join("");
  }
  return "";
}

function collect(node: Nodes, headings: TocHeading[]): void {
  if (node.type === "element") {
    if (node.tagName === "h2" || node.tagName === "h3") {
      const id = node.properties?.id;
      if (typeof id === "string") {
        headings.push({
          depth: node.tagName === "h2" ? 2 : 3,
          slug: id,
          text: textContent(node).trim(),
        });
      }
    }
  }
  if ("children" in node && Array.isArray(node.children)) {
    for (const child of node.children) collect(child, headings);
  }
}

export function getHeadings(body: string): TocHeading[] {
  const cached = cache.get(body);
  if (cached) return cached;

  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug);
  const tree = processor.runSync(processor.parse(body)) as HastRoot;

  const headings: TocHeading[] = [];
  collect(tree, headings);
  cache.set(body, headings);
  return headings;
}
