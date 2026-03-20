"use client";

interface MarkdownEditorProps {
  content: string;
  setContent: (content: string) => void;
}

export default function MarkdownEditor({ content, setContent }: MarkdownEditorProps) {
  return (
    <div className="h-full flex flex-col bg-white">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <h2 className="text-sm font-semibold text-gray-700">编辑区域</h2>
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="flex-1 p-6 font-mono text-sm resize-none focus:outline-none focus:ring-0 border-none"
        placeholder="在此输入 Markdown 内容..."
      />
    </div>
  );
}
