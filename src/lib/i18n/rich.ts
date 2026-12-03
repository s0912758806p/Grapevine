/**
 * Fills `{name}` placeholders in a dictionary string with React nodes (links,
 * code), so a sentence with a link in the middle stays one translatable string.
 * Each node is wrapped in a keyed Fragment; unknown placeholders stay as written.
 */
import { Fragment, createElement, type ReactNode } from "react";

export function rich(template: string, nodes: Record<string, ReactNode>): ReactNode[] {
  const out: ReactNode[] = [];
  let text = "";
  let last = 0;
  for (const m of template.matchAll(/\{(\w+)\}/g)) {
    text += template.slice(last, m.index);
    last = m.index + m[0].length;
    if (!(m[1] in nodes)) {
      text += m[0];
      continue;
    }
    if (text) out.push(text);
    text = "";
    out.push(createElement(Fragment, { key: out.length }, nodes[m[1]]));
  }
  text += template.slice(last);
  if (text) out.push(text);
  return out;
}
