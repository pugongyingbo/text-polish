"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface PreviewProps {
  content: string;
  themeColor: string;
  themeStyle: string;
}

export default function Preview({ content, themeColor, themeStyle }: PreviewProps) {
  const style = { "--theme-color": themeColor } as React.CSSProperties;

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <h2 className="text-sm font-semibold text-gray-700">预览</h2>
      </div>
      <div className="flex-1 overflow-auto bg-white">
        <div className="p-6">
          <div
            id="preview-content"
            className="preview-article"
            data-theme-style={themeStyle}
            style={style}
          >
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {content}
            </ReactMarkdown>
          </div>
        </div>
      </div>
    </div>
  );
}
