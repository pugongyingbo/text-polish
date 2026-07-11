"use client";

import { Highlighter, Lightbulb, BarChart3, Minus, ListChecks, Star, Flame, ArrowRight, Circle, Heart } from "lucide-react";

interface MarkdownEditorProps {
  content: string;
  setContent: (content: string) => void;
}

const INSERT_BUTTONS = [
  { label: "金句", icon: Highlighter, template: "\n:::highlight\n在这里写一句打动读者的金句\n:::\n" },
  { label: "提示", icon: Lightbulb, template: "\n:::tip\n这是一个补充提示或建议\n:::\n" },
  { label: "数据", icon: BarChart3, template: "\n:::data\n80%\n:::\n" },
  { label: "分隔", icon: Minus, template: "\n```divider\n```\n" },
];

const LIST_ICONS = [
  { label: "对勾", icon: ListChecks, value: "check" },
  { label: "星星", icon: Star, value: "star" },
  { label: "火焰", icon: Flame, value: "flame" },
  { label: "箭头", icon: ArrowRight, value: "arrow" },
  { label: "圆点", icon: Circle, value: "dot" },
  { label: "爱心", icon: Heart, value: "heart" },
];

export default function MarkdownEditor({ content, setContent }: MarkdownEditorProps) {
  const insertAtCursor = (template: string) => {
    const textarea = document.getElementById("markdown-editor") as HTMLTextAreaElement;
    if (!textarea) {
      setContent(content + template);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = content.slice(0, start);
    const after = content.slice(end);
    setContent(before + template + after);

    setTimeout(() => {
      textarea.focus();
      const newCursor = start + template.length;
      textarea.setSelectionRange(newCursor, newCursor);
    }, 0);
  };

  const insertListIcon = (value: string) => {
    insertAtCursor(`\n<!-- list-icon: ${value} -->\n- 项目一\n- 项目二\n`);
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">编辑区域</h2>
      </div>

      <div className="px-4 py-2 border-b border-gray-100 bg-white flex flex-wrap gap-2">
        <span className="text-xs text-gray-400 self-center mr-1">插入:</span>
        {INSERT_BUTTONS.map((btn) => (
          <button
            key={btn.label}
            onClick={() => insertAtCursor(btn.template)}
            className="flex items-center gap-1 px-2 py-1 text-xs bg-purple-50 text-purple-700 rounded hover:bg-purple-100 transition-colors"
          >
            <btn.icon size={12} />
            {btn.label}
          </button>
        ))}

        <div className="w-px h-5 bg-gray-200 self-center mx-1" />

        <span className="text-xs text-gray-400 self-center mr-1">列表:</span>
        {LIST_ICONS.map((btn) => (
          <button
            key={btn.value}
            onClick={() => insertListIcon(btn.value)}
            className="flex items-center gap-1 px-2 py-1 text-xs bg-green-50 text-green-700 rounded hover:bg-green-100 transition-colors"
            title={btn.label}
          >
            <btn.icon size={12} />
          </button>
        ))}
      </div>

      <textarea
        id="markdown-editor"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="flex-1 p-6 font-mono text-sm resize-none focus:outline-none focus:ring-0 border-none"
        placeholder="在此输入 Markdown 内容..."
      />
    </div>
  );
}
