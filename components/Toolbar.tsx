"use client";

import { useState } from "react";
import { AlignLeft, Download, Palette } from "lucide-react";
import { ArticleMeta } from "@/types/article";
import {
  convertStylesToInline,
  applyThemeInlineStyles,
  applySpecialBlockInlineStyles,
  applyListIconInlineStyles,
  applyArticleHeaderInlineStyles,
  normalizeTextWhitespace,
  fixInlineLabelColons,
  cleanInlineElementStyles,
  copyToClipboard,
} from "@/lib/export-utils";

interface ToolbarProps {
  content: string;
  setContent: (content: string) => void;
  themeColor: string;
  setThemeColor: (color: string) => void;
  themeStyle: string;
  setThemeStyle: (style: string) => void;
  meta: ArticleMeta;
}

export default function Toolbar({ content, setContent, themeColor, setThemeColor, themeStyle, setThemeStyle, meta }: ToolbarProps) {
  const [isFormatting, setIsFormatting] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const formatText = () => {
    setIsFormatting(true);
    setTimeout(() => {
      let formatted = content;
      formatted = formatted.replace(/\n{3,}/g, "\n\n");
      formatted = formatted.replace(/([a-zA-Z0-9])([\u4e00-\u9fa5])/g, "$1 $2");
      formatted = formatted.replace(/([\u4e00-\u9fa5])([a-zA-Z0-9])/g, "$1 $2");
      formatted = formatted.replace(/ +$/gm, "");
      setContent(formatted);
      setIsFormatting(false);
    }, 800);
  };

  const exportToWechat = () => {
    const previewContent = document.getElementById("preview-content");
    if (!previewContent) {
      alert('预览内容不存在，请先输入内容');
      return;
    }

    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    tempDiv.style.width = '677px';
    tempDiv.style.visibility = 'hidden';
    document.body.appendChild(tempDiv);

    const clonedContent = previewContent.cloneNode(true) as HTMLElement;
    tempDiv.appendChild(clonedContent);

    requestAnimationFrame(() => {
      convertStylesToInline(clonedContent);

      clonedContent.querySelectorAll('span[style*="position: absolute"]').forEach(dec => {
        const parent = dec.parentElement;
        if (parent && dec.getBoundingClientRect().width < 20) {
          dec.remove();
        }
      });

      let htmlContent = clonedContent.innerHTML;
      document.body.removeChild(tempDiv);

      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = htmlContent;

      tempContainer.querySelectorAll('[style*="position: absolute"]').forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.width < 20 && rect.height < 20) {
          el.remove();
        }
      });

      applyThemeInlineStyles(tempContainer, themeStyle, themeColor);
      applySpecialBlockInlineStyles(tempContainer, themeColor);
      applyListIconInlineStyles(tempContainer, themeColor);
      applyArticleHeaderInlineStyles(tempContainer, meta, themeColor);
      cleanInlineElementStyles(tempContainer);
      normalizeTextWhitespace(tempContainer);
      fixInlineLabelColons(tempContainer);

      htmlContent = tempContainer.innerHTML.trim();
      copyToClipboard(htmlContent);
    });
  };

  const themeColors = [
    { id: "#2BAE85", name: "绿色", color: "#2BAE85" },
    { id: "#3B82F6", name: "蓝色", color: "#3B82F6" },
    { id: "#F97316", name: "橙色", color: "#F97316" },
    { id: "#EF4444", name: "红色", color: "#EF4444" },
    { id: "#1E40AF", name: "深蓝", color: "#1E40AF" },
    { id: "#D97706", name: "金色", color: "#D97706" },
    { id: "#374151", name: "深灰", color: "#374151" },
    { id: "#2563EB", name: "亮蓝", color: "#2563EB" },
  ];

  const themeStyles = [
    { id: "simple", name: "简约" },
    { id: "focus", name: "聚焦" },
    { id: "refined", name: "精致" },
    { id: "striking", name: "醒目" },
    { id: "magazine", name: "杂志" },
    { id: "warm", name: "温润" },
    { id: "numbered", name: "编号" },
    { id: "marker", name: "便签" },
    { id: "business", name: "商务" },
    { id: "chinese", name: "国风" },
  ];

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <button onClick={() => setShowThemeMenu(!showThemeMenu)} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
          <Palette size={18} />
          <span>主题</span>
        </button>
        {showThemeMenu && (
          <div className="absolute right-0 mt-2 w-[420px] bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-20">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">主题色</h3>
              <div className="grid grid-cols-4 gap-3 mb-4">
                {themeColors.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setThemeColor(color.id)}
                    className={`w-10 h-10 rounded-lg border-2 transition-all ${
                      themeColor === color.id ? "border-blue-500 scale-110" : "border-gray-300 hover:border-gray-400"
                    }`}
                    style={{ backgroundColor: color.color }}
                    title={color.name}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Palette size={14} />
                <span>自定义</span>
                <input
                  type="color"
                  value={themeColor}
                  onChange={(e) => setThemeColor(e.target.value)}
                  className="w-8 h-8 rounded border border-gray-300 cursor-pointer"
                />
                <span className="text-xs text-gray-500">{themeColor}</span>
              </div>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">风格</h3>
              <div className="grid grid-cols-5 gap-2">
                {themeStyles.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => { setThemeStyle(style.id); setShowThemeMenu(false); }}
                    className={`p-2 rounded-lg border-2 transition-all ${
                      themeStyle === style.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                    title={style.name}
                  >
                    <div className="flex flex-col gap-1">
                      {style.id === "simple" && (
                        <>
                          <div className="h-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "focus" && (
                        <>
                          <div className="h-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "refined" && (
                        <>
                          <div className="flex items-center gap-1">
                            <div className="w-1 h-1 rounded-full" style={{ backgroundColor: themeColor }}></div>
                            <div className="h-0.5 flex-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          </div>
                          <div className="h-0.5 bg-gray-300 rounded ml-2"></div>
                        </>
                      )}
                      {style.id === "striking" && (
                        <>
                          <div className="h-1.5 rounded" style={{ backgroundColor: themeColor }}></div>
                          <div className="flex gap-1">
                            <div className="w-0.5 rounded" style={{ backgroundColor: themeColor }}></div>
                            <div className="h-0.5 flex-1 bg-gray-300 rounded"></div>
                          </div>
                        </>
                      )}
                      {style.id === "magazine" && (
                        <>
                          <div className="text-center">
                            <div className="h-0.5 bg-gray-800 rounded mx-auto w-3/4 mb-0.5"></div>
                            <div className="h-0.5 rounded mx-auto w-4" style={{ backgroundColor: themeColor }}></div>
                          </div>
                          <div className="h-px" style={{ backgroundColor: themeColor }}></div>
                        </>
                      )}
                      {style.id === "warm" && (
                        <>
                          <div className="flex justify-center">
                            <div className="px-1.5 py-0.5 rounded-full text-white text-[8px]" style={{ backgroundColor: themeColor }}>标题</div>
                          </div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "numbered" && (
                        <>
                          <div className="text-[9px] font-black text-center" style={{ color: themeColor, opacity: 0.4 }}>01</div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "marker" && (
                        <>
                          <div className="h-1 rounded" style={{ background: `linear-gradient(180deg, transparent 40%, ${themeColor} 40%)`, opacity: 0.5 }}></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "business" && (
                        <>
                          <div className="h-0.5 bg-gray-400 rounded"></div>
                          <div className="h-3 border border-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "chinese" && (
                        <>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                          <div className="flex justify-center">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: themeColor }}></div>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="text-[10px] text-center mt-1 text-gray-600">{style.name}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <button onClick={formatText} disabled={isFormatting} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed">
        <AlignLeft size={18} />
        <span>{isFormatting ? "排版中..." : "智能排版"}</span>
      </button>
      <button onClick={exportToWechat} className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
        <Download size={18} />
        <span>导出公众号</span>
      </button>
    </div>
  );
}
