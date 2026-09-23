"use client";

import { useState } from "react";
import MarkdownEditor from "@/components/MarkdownEditor";
import Toolbar from "@/components/Toolbar";
import Preview from "@/components/Preview";
import ArticleMetaEditor from "@/components/ArticleMetaEditor";
import { ArticleMeta, defaultMeta } from "@/types/article";

export default function Home() {
  const [content, setContent] = useState(`# 欢迎使用 Markdown 编辑器

这是一个功能强大的 Markdown 编辑器，具有以下功能：

## 核心功能

1. **公众号导出** - 一键导出适合微信公众号的样式

## 快速开始

在左侧编辑区域输入您的 Markdown 内容，右侧会实时预览效果。

\`\`\`javascript
console.log("支持代码高亮");
\`\`\`

> 支持引用块

- 支持列表
- 支持**粗体**和*斜体*
`);

  const [themeColor, setThemeColor] = useState("#2BAE85");
  const [themeStyle, setThemeStyle] = useState("refined");
  const [markerStyle, setMarkerStyle] = useState("underline");
  const [meta, setMeta] = useState<ArticleMeta>(defaultMeta);
  const [device, setDevice] = useState<"desktop" | "mobile">("mobile");
  const [fontScale, setFontScale] = useState(16);

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">公众号排版编辑器</h1>
          <Toolbar
            content={content}
            setContent={setContent}
            themeColor={themeColor}
            setThemeColor={setThemeColor}
            themeStyle={themeStyle}
            setThemeStyle={setThemeStyle}
            markerStyle={markerStyle}
            setMarkerStyle={setMarkerStyle}
            meta={meta}
            device={device}
            setDevice={setDevice}
            fontScale={fontScale}
            setFontScale={setFontScale}
          />
        </div>
      </header>

      <ArticleMetaEditor meta={meta} setMeta={setMeta} />

      <div className="flex-1 flex overflow-hidden">
        <div className="w-1/2 border-r border-gray-200">
          <MarkdownEditor content={content} setContent={setContent} />
        </div>
        <div className="w-1/2">
          <Preview
            content={content}
            themeColor={themeColor}
            themeStyle={themeStyle}
            markerStyle={markerStyle}
            meta={meta}
            device={device}
            fontScale={fontScale}
          />
        </div>
      </div>
    </div>
  );
}
