"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArticleMeta } from "@/types/article";
import { parseSpecialBlocks, SpecialBlock } from "@/lib/remark-blocks";

interface PreviewProps {
  content: string;
  themeColor: string;
  themeStyle: string;
  markerStyle: string;
  meta: ArticleMeta;
  device: "desktop" | "mobile";
  fontScale: number;
}

const LIST_ICON_MAP: Record<string, string> = {
  check: "✓",
  star: "★",
  dot: "●",
  arrow: "▸",
  heart: "♥",
  flame: "🔥",
};

function nodeToText(children: React.ReactNode): string {
  if (children == null || children === false || children === true) return "";
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(nodeToText).join("");
  if (React.isValidElement(children)) {
    return nodeToText((children.props as { children?: React.ReactNode }).children);
  }
  return "";
}

// 渲染行内 Markdown（不包 <p>），用于列表项保留加粗/链接等
function InlineMarkdown({ text }: { text: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ p: ({ children }) => <>{children}</> }}>
      {text}
    </ReactMarkdown>
  );
}

function countWords(text: string): number {
  const chinese = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
  const english = (text.match(/[a-zA-Z0-9]+/g) || []).length;
  return chinese + english;
}

function estimateReadTime(words: number): number {
  return Math.max(1, Math.round(words / 300));
}

export default function Preview({ content, themeColor, themeStyle, markerStyle, meta, device, fontScale }: PreviewProps) {
  const style = { "--theme-color": themeColor } as React.CSSProperties;

  const { cleaned, blocks } = parseSpecialBlocks(content);

  const words = countWords(content);
  const readTime = estimateReadTime(words);

  const renderers = {
    p({ children, ...props }: React.ComponentPropsWithoutRef<"p">) {
      const text = nodeToText(children).trim();
      if (/^@@BLOCK\d+@@$/.test(text) && blocks.has(text)) {
        return <SpecialBlockRenderer block={blocks.get(text)!} themeColor={themeColor} />;
      }
      return <p {...props}>{children}</p>;
    },
  };

  const isMobile = device === "mobile";

  const articleBody = (
    <div
      id="preview-content"
      className="preview-article"
      data-theme-style={themeStyle}
      data-marker-style={markerStyle}
      data-device={device}
      style={{
        ...style,
        fontSize: `${fontScale}px`,
        padding: isMobile ? "1.25rem" : "2.5rem 3rem",
      }}
    >
      <ArticleHeader meta={meta} themeColor={themeColor} />
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={renderers}>
        {cleaned}
      </ReactMarkdown>
    </div>
  );

  return (
    <div className="h-full flex flex-col">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-700">
          预览 <span className="text-xs text-gray-400 ml-1">({isMobile ? "375px 手机" : "960px 桌面"})</span>
        </h2>
        <div className="text-xs text-gray-500">
          {words} 字 · 约 {readTime} 分钟
        </div>
      </div>
      <div className="flex-1 overflow-auto bg-gray-100">
        <div className="p-6 flex justify-center">
          {isMobile ? (
            <div className="w-[393px] bg-black rounded-[36px] p-2 shadow-xl">
              <div className="bg-white rounded-[28px] overflow-hidden">
                <div className="h-7 bg-black flex items-center justify-center">
                  <div className="w-20 h-5 bg-black rounded-b-2xl" />
                </div>
                {articleBody}
              </div>
            </div>
          ) : (
            <div className="w-full max-w-[960px] bg-white shadow-sm rounded-lg">
              {articleBody}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ArticleHeader({ meta, themeColor }: { meta: ArticleMeta; themeColor: string }) {
  if (!meta.title && !meta.summary && !meta.author && !meta.source && !meta.coverImage) return null;

  return (
    <div className="article-header" style={{ marginBottom: "2rem" }}>
      {meta.showCover && meta.coverImage && (
        <img
          src={meta.coverImage}
          alt={meta.title}
          style={{
            width: "100%",
            height: "auto",
            borderRadius: "8px",
            marginBottom: "1.25rem",
            display: "block",
          }}
        />
      )}

      {meta.title && (
        <h1
          style={{
            fontSize: "1.9rem",
            fontWeight: 800,
            lineHeight: 1.25,
            color: "#1a1a1a",
            marginBottom: "1rem",
          }}
        >
          {meta.title}
        </h1>
      )}

      {(meta.author || meta.source || meta.date) && (
        <div
          className="article-meta-row"
          style={{
            fontSize: "0.85rem",
            color: "#888",
            marginBottom: "1rem",
          }}
        >
          {meta.author && <span>{meta.author}</span>}
          {meta.source && <span style={{ color: themeColor }}>{meta.source}</span>}
          {meta.date && <span>{meta.date}</span>}
        </div>
      )}

      {meta.summary && (
        <div
          className="article-summary"
          style={{
            padding: "1rem 1.25rem",
            backgroundColor: "#f8f9fb",
            borderLeft: `3px solid ${themeColor}`,
            borderRadius: "0 6px 6px 0",
            color: "#555",
            fontSize: "0.95rem",
            lineHeight: 1.7,
          }}
        >
          {meta.summary}
        </div>
      )}
    </div>
  );
}

function SpecialBlockRenderer({ block, themeColor }: { block: SpecialBlock; themeColor: string }) {
  if (block.type === "highlight") {
    return (
      <div className="article-highlight" style={{ margin: "1.75rem 0", padding: "1.4rem 1.5rem", backgroundColor: "#f5f7fa", borderTop: `3px solid ${themeColor}`, borderRadius: "8px", textAlign: "center" }}>
        <p style={{ fontSize: "1.15rem", fontWeight: 700, color: "#1a1a1a", lineHeight: 1.8, margin: 0 }}>
          {block.content}
        </p>
      </div>
    );
  }

  if (block.type === "tip") {
    return (
      <div className="article-tip" style={{ margin: "1.25rem 0", padding: "1rem 1.25rem", backgroundColor: "#fff", border: "1px solid #e5e7eb", borderLeft: `4px solid ${themeColor}`, borderRadius: "0 8px 8px 0", display: "flex", gap: "0.75rem", alignItems: "flex-start" }}>
        <span style={{ color: themeColor, fontSize: "1.1rem", flexShrink: 0 }}>💡</span>
        <p style={{ margin: 0, color: "#444", lineHeight: 1.7, fontSize: "0.95rem" }}>
          {block.content}
        </p>
      </div>
    );
  }

  if (block.type === "data") {
    return (
      <div className="article-data" style={{ margin: "1.75rem 0", textAlign: "center", padding: "1.25rem", borderTop: `2px solid ${themeColor}`, borderBottom: `2px solid ${themeColor}` }}>
        <p style={{ fontSize: "2rem", fontWeight: 800, color: themeColor, margin: "0 0 0.25rem", lineHeight: 1.2 }}>
          {block.content}
        </p>
      </div>
    );
  }

  if (block.type === "list") {
    const glyph = LIST_ICON_MAP[block.icon || "dot"] || "●";
    return (
      <ul className="article-icon-list" data-list-icon={block.icon || "dot"}>
        {(block.items || []).map((item, i) => (
          <li key={i} data-icon={glyph}>
            <InlineMarkdown text={item} />
          </li>
        ))}
      </ul>
    );
  }

  return null;
}
