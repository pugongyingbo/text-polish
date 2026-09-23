"use client";

import { useState } from "react";
import { Download, Palette, Monitor, Smartphone, Type, Minus, Plus } from "lucide-react";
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
  stripWechatIncompatible,
  normalizeWechatStyleValues,
} from "@/lib/export-utils";

interface ToolbarProps {
  content: string;
  setContent: (content: string) => void;
  themeColor: string;
  setThemeColor: (color: string) => void;
  themeStyle: string;
  setThemeStyle: (style: string) => void;
  markerStyle: string;
  setMarkerStyle: (style: string) => void;
  meta: ArticleMeta;
  device: "desktop" | "mobile";
  setDevice: (d: "desktop" | "mobile") => void;
  fontScale: number;
  setFontScale: (n: number) => void;
}

export default function Toolbar({
  content,
  setContent,
  themeColor,
  setThemeColor,
  themeStyle,
  setThemeStyle,
  markerStyle,
  setMarkerStyle,
  meta,
  device,
  setDevice,
  fontScale,
  setFontScale,
}: ToolbarProps) {
  const [showThemeMenu, setShowThemeMenu] = useState(false);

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
    // 公众号内容最终是在手机上被阅读的，所以导出一律以移动端版式为基准，
    // 无论当前预览切换到了哪个设备。
    clonedContent.setAttribute('data-device', 'mobile');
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

      applyThemeInlineStyles(tempContainer, themeStyle, themeColor, markerStyle);
      applySpecialBlockInlineStyles(tempContainer, themeColor);
      applyListIconInlineStyles(tempContainer, themeColor);
      applyArticleHeaderInlineStyles(tempContainer, meta, themeColor);
      cleanInlineElementStyles(tempContainer);
      // 必须放在所有 apply* 之后：前面的步骤会重新写入 transform / color-mix 等样式
      stripWechatIncompatible(tempContainer);
      // 必须在所有 apply* 之后：apply* 写入的是无单位 line-height，
      // 这里把它和 text-align 一起归一化成平台认可的确定值
      normalizeWechatStyleValues(tempContainer);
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
    { id: "refined", name: "精致" },
    { id: "marker", name: "便签" },
    { id: "newspaper", name: "小报" },
  ];

  const markerStyles = [
    { id: "underline", name: "荧光扫", desc: "底部高亮条" },
    { id: "slab", name: "马克笔", desc: "斜贴色块" },
    { id: "box", name: "便签框", desc: "边框便签" },
    { id: "fill", name: "纯色块", desc: "反白满色" },
  ];

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1 px-2 py-1 rounded-lg border border-gray-200 bg-white">
        <button
          onClick={() => setDevice("desktop")}
          className={`p-1.5 rounded transition-colors ${
            device === "desktop" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
          }`}
          title="桌面预览"
        >
          <Monitor size={16} />
        </button>
        <button
          onClick={() => setDevice("mobile")}
          className={`p-1.5 rounded transition-colors ${
            device === "mobile" ? "bg-blue-100 text-blue-700" : "text-gray-500 hover:bg-gray-100"
          }`}
          title="手机预览"
        >
          <Smartphone size={16} />
        </button>
        <div className="w-px h-5 bg-gray-200 mx-1" />
        <button
          onClick={() => setFontScale(Math.max(12, fontScale - 1))}
          className="p-1.5 rounded text-gray-500 hover:bg-gray-100 transition-colors"
          title="字号减小"
        >
          <Minus size={14} />
        </button>
        <span className="text-xs text-gray-600 w-8 text-center tabular-nums">{fontScale}</span>
        <button
          onClick={() => setFontScale(Math.min(22, fontScale + 1))}
          className="p-1.5 rounded text-gray-500 hover:bg-gray-100 transition-colors"
          title="字号增大"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="relative">
        <button onClick={() => setShowThemeMenu(!showThemeMenu)} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
          <Palette size={18} />
          <span>主题</span>
        </button>
        {showThemeMenu && (
          <div className="absolute right-0 mt-2 w-[320px] bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-20">
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">主题色</h3>
              <div className="grid grid-cols-5 gap-2 mb-3">
                {themeColors.map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setThemeColor(color.id)}
                    className={`w-8 h-8 rounded-lg border-2 transition-all ${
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
                  className="w-7 h-7 rounded border border-gray-300 cursor-pointer"
                />
                <span className="text-xs text-gray-500">{themeColor}</span>
              </div>
            </div>
            <div className="mb-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">风格</h3>
              <div className="grid grid-cols-3 gap-2">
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
                      {style.id === "refined" && (
                        <>
                          <div className="flex items-center gap-1">
                            <div className="w-1 h-1 rounded-full" style={{ backgroundColor: themeColor }}></div>
                            <div className="h-0.5 flex-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          </div>
                          <div className="h-0.5 bg-gray-300 rounded ml-2"></div>
                        </>
                      )}
                      {style.id === "marker" && (
                        <>
                          <div className="h-1 rounded" style={{ background: `linear-gradient(180deg, transparent 40%, ${themeColor} 40%)`, opacity: 0.5 }}></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "newspaper" && (
                        <>
                          <div className="flex flex-col items-center">
                            <div className="w-3/5 h-px" style={{ backgroundColor: themeColor }}></div>
                            <div className="text-[7px] my-0.5" style={{ color: themeColor, fontFamily: "serif", fontStyle: "italic", fontWeight: 700 }}>Aa</div>
                            <div className="w-3/5 h-px" style={{ backgroundColor: themeColor, borderTop: "1px solid" }}></div>
                          </div>
                          <div className="flex items-center ml-1">
                            <div className="text-[7px]" style={{ color: themeColor, fontFamily: "serif", fontStyle: "italic", fontWeight: 700 }}>01.</div>
                            <div className="flex-1 h-px ml-1" style={{ backgroundColor: themeColor }}></div>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="text-[10px] text-center mt-1 text-gray-600">{style.name}</div>
                  </button>
                ))}
              </div>
            </div>
            {themeStyle === "marker" && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3">便签笔型</h3>
                <div className="grid grid-cols-4 gap-2">
                  {markerStyles.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMarkerStyle(m.id)}
                      className={`px-2 py-2 rounded-lg border-2 transition-all text-left ${
                        markerStyle === m.id
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className="text-xs font-medium text-gray-800">{m.name}</div>
                      <div className="text-[10px] text-gray-500">{m.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      <button onClick={exportToWechat} className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
        <Download size={18} />
        <span>导出公众号</span>
      </button>
    </div>
  );
}
