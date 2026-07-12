export type DirectiveType = "highlight" | "tip" | "data" | "divider" | "list";

export interface SpecialBlock {
  type: DirectiveType;
  content: string;
  label?: string;
  icon?: string;
  items?: string[];
}

// 占位符不能用 __xxx__（会被 Markdown 解析成加粗），改用 @@BLOCKn@@ 这种
// 不会被 Markdown 处理、且能独立成段的安全标记。
export function parseSpecialBlocks(markdown: string): { cleaned: string; blocks: Map<string, SpecialBlock> } {
  const blocks = new Map<string, SpecialBlock>();
  let counter = 0;
  const makeId = () => `@@BLOCK${counter++}@@`;

  const cleaned = markdown
    // list-icon 注释 + 紧随其后的无序列表 —— 按块解析，避免注释漏出且支持多个不同图标
    .replace(
      /<!--\s*list-icon:\s*(\w+)\s*-->[ \t]*\r?\n((?:[ \t]*[-*+][ \t]+.+(?:\r?\n|$))+)/g,
      (_match, icon: string, listBlock: string) => {
        const items = listBlock
          .split(/\r?\n/)
          .map((line) => line.replace(/^[ \t]*[-*+][ \t]+/, "").trim())
          .filter((line) => line.length > 0);
        const id = makeId();
        blocks.set(id, { type: "list", content: "", icon, items });
        return `\n\n${id}\n\n`;
      }
    )
    // :::highlight / :::tip / :::data 块
    .replace(/:::[ \t]*(highlight|tip|data)[ \t]*\r?\n?([\s\S]*?):::/g, (_match, type: string, content: string) => {
      const id = makeId();
      blocks.set(id, { type: type as DirectiveType, content: content.trim() });
      return `\n\n${id}\n\n`;
    })
    // ```divider``` 分隔线
    .replace(/```\s*divider\s*```/g, () => {
      const id = makeId();
      blocks.set(id, { type: "divider", content: "" });
      return `\n\n${id}\n\n`;
    });

  return { cleaned, blocks };
}
