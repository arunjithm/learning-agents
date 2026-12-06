// Wraps an uppercase WHY / WHAT / HOW inside lesson headings in a coloured pill.
type Node = { type: string; tagName?: string; value?: string; properties?: Record<string, unknown>; children?: Node[] };

export default function rehypePhase() {
  return (tree: Node) => {
    const walk = (n: Node, inHeading: boolean) => {
      if (!n.children) return;
      const heading = inHeading || (n.type === "element" && (n.tagName === "h2" || n.tagName === "h3"));
      const out: Node[] = [];
      for (const c of n.children) {
        if (heading && c.type === "text" && /\b(WHY|WHAT|HOW)\b/.test(c.value ?? "")) {
          const parts = (c.value ?? "").split(/\b(WHY|WHAT|HOW)\b/);
          parts.forEach((p, i) => {
            if (!p) return;
            if (i % 2 === 1) {
              out.push({ type: "element", tagName: "span", properties: { className: ["phase", `phase-${p.toLowerCase()}`] }, children: [{ type: "text", value: p }] });
            } else out.push({ type: "text", value: p });
          });
        } else {
          walk(c, heading);
          out.push(c);
        }
      }
      n.children = out;
    };
    walk(tree, false);
  };
}
