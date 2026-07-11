export type DirectiveType = "highlight" | "tip" | "data" | "divider";

export interface SpecialBlock {
  type: DirectiveType;
  content: string;
  label?: string;
}

export function parseSpecialBlocks(markdown: string): { cleaned: string; blocks: Map<string, SpecialBlock> } {
  const blocks = new Map<string, SpecialBlock>();
  let counter = 0;

  const cleaned = markdown
    .replace(/:::\s*(highlight|tip|data)\s*\n?([\s\S]*?):::/g, (_, type: string, content: string) => {
      const id = `__BLOCK_${counter++}__`;
      blocks.set(id, { type: type as DirectiveType, content: content.trim() });
      return `\n${id}\n`;
    })
    .replace(/```\s*divider\s*```/g, () => {
      const id = `__BLOCK_${counter++}__`;
      blocks.set(id, { type: "divider", content: "" });
      return `\n${id}\n`;
    });

  return { cleaned, blocks };
}
