"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, FileText } from "lucide-react";
import { ArticleMeta } from "@/types/article";

interface ArticleMetaEditorProps {
  meta: ArticleMeta;
  setMeta: (meta: ArticleMeta) => void;
}

export default function ArticleMetaEditor({ meta, setMeta }: ArticleMetaEditorProps) {
  const [expanded, setExpanded] = useState(false);

  const update = (key: keyof ArticleMeta, value: string | boolean) => {
    setMeta({ ...meta, [key]: value });
  };

  return (
    <div className="bg-white border-b border-gray-200">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
          <FileText size={16} />
          <span>文章信息</span>
        </div>
        {expanded ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
      </button>

      {expanded && (
        <div className="px-6 py-4 grid grid-cols-2 gap-4 border-t border-gray-100">
          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">文章标题</label>
            <input
              type="text"
              value={meta.title}
              onChange={(e) => update("title", e.target.value)}
              placeholder="输入文章标题（可覆盖 Markdown 中的 H1）"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">作者</label>
            <input
              type="text"
              value={meta.author}
              onChange={(e) => update("author", e.target.value)}
              placeholder="作者名"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">公众号 / 来源</label>
            <input
              type="text"
              value={meta.source}
              onChange={(e) => update("source", e.target.value)}
              placeholder="公众号名称"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">发布日期</label>
            <input
              type="date"
              value={meta.date}
              onChange={(e) => update("date", e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              id="showCover"
              type="checkbox"
              checked={meta.showCover}
              onChange={(e) => update("showCover", e.target.checked)}
              className="w-4 h-4 text-purple-600 border-gray-300 rounded"
            />
            <label htmlFor="showCover" className="text-sm text-gray-700">显示封面图</label>
          </div>

          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">封面图 URL</label>
            <input
              type="text"
              value={meta.coverImage}
              onChange={(e) => update("coverImage", e.target.value)}
              placeholder="https://example.com/cover.jpg"
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">摘要 / 导语</label>
            <textarea
              value={meta.summary}
              onChange={(e) => update("summary", e.target.value)}
              placeholder="一段吸引读者继续阅读的摘要"
              rows={3}
              className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
