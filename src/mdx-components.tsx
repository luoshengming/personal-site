import type { MDXComponents } from "mdx/types";
import type { ComponentPropsWithoutRef } from "react";

const components: MDXComponents = {
  // Wide code blocks must scroll with the keyboard before any script runs.
  pre: ({ children, ...props }: ComponentPropsWithoutRef<"pre">) => (
    <>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: wide code blocks scroll with the keyboard before scripts run */}
      <pre tabIndex={0} {...props}>
        {children}
      </pre>
    </>
  ),
};

export function useMDXComponents(): MDXComponents {
  return components;
}
