"use client";

import { useState } from "react";
import { AlignLeft, Download, Palette } from "lucide-react";

type DecoratedElement = Element & { __isDecoration?: boolean };

interface ToolbarProps {
  content: string;
  setContent: (content: string) => void;
  themeColor: string;
  setThemeColor: (color: string) => void;
  themeStyle: string;
  setThemeStyle: (style: string) => void;
}

export default function Toolbar({ content, setContent, themeColor, setThemeColor, themeStyle, setThemeStyle }: ToolbarProps) {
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

    // 创建一个临时容器来克隆内容
    const tempDiv = document.createElement('div');
    tempDiv.style.position = 'absolute';
    tempDiv.style.left = '-9999px';
    tempDiv.style.top = '-9999px';
    tempDiv.style.width = '677px'; // 微信公众号标准宽度
    tempDiv.style.visibility = 'hidden';
    document.body.appendChild(tempDiv);
    
    // 深度克隆预览内容
    const clonedContent = previewContent.cloneNode(true) as HTMLElement;
    tempDiv.appendChild(clonedContent);
    
    // 等待样式计算完成
    requestAnimationFrame(() => {
      // 将计算样式转换为内联样式
      const convertStylesToInline = (element: Element) => {
        // 跳过 script 和 style 标签
        if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE') {
          return;
        }

        const computedStyle = window.getComputedStyle(element);
        const styleMap: Record<string, string> = {};
        
        // 需要转换的样式属性
        const styleProps = [
          // 文字样式
          'color', 'fontSize', 'fontWeight', 'fontStyle', 'fontFamily', 
          'lineHeight', 'textAlign', 'textDecoration', 'letterSpacing',
          // 背景和边框
          'backgroundColor', 'border', 'borderTop', 'borderBottom', 
          'borderLeft', 'borderRight', 'borderColor', 'borderWidth', 
          'borderStyle', 'borderRadius',
          // 间距
          'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight',
          'padding', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
          // 布局（注意：不导出 display/position/width/maxWidth，微信公众号不支持且会导致格式错乱）
          // 列表
          'listStyle', 'listStyleType', 'listStylePosition'
        ];
        
        styleProps.forEach(prop => {
          const cssProp = prop.replace(/([A-Z])/g, '-$1').toLowerCase();
          const value = computedStyle.getPropertyValue(cssProp);
          
          // 过滤掉默认值和无效值
          if (value && 
              value !== 'normal' && 
              value !== 'none' && 
              value !== 'auto' && 
              value !== '0px' && 
              value !== 'rgba(0, 0, 0, 0)' && 
              value !== 'transparent' &&
              value !== 'static') {
            styleMap[cssProp] = value;
          }
        });
        
        // 合并现有内联样式
        const existingStyle = element.getAttribute('style') || '';
        if (existingStyle) {
          existingStyle.split(';').forEach(decl => {
            const [prop, value] = decl.split(':').map(s => s.trim());
            if (prop && value) {
              styleMap[prop] = value;
            }
          });
        }
        
        // 特殊处理：移除绝对定位的装饰元素，将其样式合并到父元素
        if (element.tagName === 'SPAN' && computedStyle.position === 'absolute') {
          const parent = element.parentElement;
          if (parent) {
            const bgColor = computedStyle.backgroundColor;
            if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
              (element as DecoratedElement).__isDecoration = true;
            }
          }
        }
        
        // 构建内联样式字符串
        const inlineStyle = Object.entries(styleMap)
          .map(([prop, value]) => `${prop}: ${value}`)
          .join('; ');
        
        if (inlineStyle) {
          element.setAttribute('style', inlineStyle);
        }
        
        // 移除类名和不需要的属性
        element.removeAttribute('class');
        element.removeAttribute('id');
        
        // 处理图片：确保图片有正确的属性（微信公众号格式）
        if (element.tagName === 'IMG') {
          const img = element as HTMLImageElement;
          img.style.maxWidth = '100%';
          img.style.height = 'auto';
          img.style.display = 'block';
          img.style.margin = '15px auto';
          // 确保图片有 alt 属性
          if (!img.alt) {
            img.alt = '';
          }
        }
        
        // 处理代码块：优化代码块的样式（微信公众号格式）
        if (element.tagName === 'PRE') {
          const preElement = element as HTMLElement;
          // 微信公众号代码块样式
          preElement.style.backgroundColor = '#2d2d2d';
          preElement.style.color = '#f8f8f2';
          preElement.style.padding = '15px';
          preElement.style.borderRadius = '5px';
          preElement.style.overflowX = 'auto';
          preElement.style.margin = '15px 0';
          preElement.style.fontSize = '14px';
          preElement.style.lineHeight = '1.5';
          preElement.style.fontFamily = 'Consolas, Monaco, "Courier New", monospace';
          
          // 处理 pre 内的 code 元素
          const codeInPre = preElement.querySelector('code');
          if (codeInPre) {
            codeInPre.style.backgroundColor = 'transparent';
            codeInPre.style.color = 'inherit';
            codeInPre.style.padding = '0';
            codeInPre.style.borderRadius = '0';
            codeInPre.style.fontSize = 'inherit';
            codeInPre.style.fontFamily = 'inherit';
          }
        } else if (element.tagName === 'CODE' && element.parentElement?.tagName !== 'PRE') {
          // 行内代码
          const codeElement = element as HTMLElement;
          codeElement.style.backgroundColor = '#f5f5f5';
          codeElement.style.padding = '2px 6px';
          codeElement.style.borderRadius = '3px';
          codeElement.style.fontFamily = 'Consolas, Monaco, "Courier New", monospace';
          codeElement.style.fontSize = '14px';
          codeElement.style.color = '#d73a49';
        }
        
        Array.from(element.children).forEach(child => {
          const childElement = child as DecoratedElement;
          if (!childElement.__isDecoration) {
            convertStylesToInline(childElement);
          }
        });
      };
      
      // 处理所有内容
      convertStylesToInline(clonedContent);
      
      // 移除装饰元素
      const decorations = clonedContent.querySelectorAll('span[style*="position: absolute"]');
      decorations.forEach(dec => {
        const parent = dec.parentElement;
        if (parent && dec.getBoundingClientRect().width < 20) {
          // 可能是装饰元素，移除它
          dec.remove();
        }
      });
      
      // 获取处理后的 HTML
      let htmlContent = clonedContent.innerHTML;
      
      // 清理临时元素
      document.body.removeChild(tempDiv);
      
      const tempContainer = document.createElement('div');
      tempContainer.innerHTML = htmlContent;
      
      const absoluteElements = tempContainer.querySelectorAll('[style*="position: absolute"]');
      absoluteElements.forEach(el => {
        const rect = el.getBoundingClientRect();
        if (rect.width < 20 && rect.height < 20) {
          el.remove();
        }
      });

      const headingColor = themeColor;
      const headingElements = tempContainer.querySelectorAll('h1, h2, h3');
      headingElements.forEach(el => {
        const element = el as HTMLElement;
        const existingStyle = element.getAttribute('style') || '';
        const cleanedStyle = existingStyle.replace(/color:\s*[^;]+;?/gi, '').trim();
        const newStyle = `color: ${headingColor};${cleanedStyle ? ' ' + cleanedStyle : ''}`;
        element.setAttribute('style', newStyle);
      });

      tempContainer.querySelectorAll('h1').forEach((el) => {
        const element = el as HTMLElement;
        element.style.fontWeight = '700';
        element.style.lineHeight = '1.5';
        element.style.margin = '1.4em 0 0.9em';
        if (themeStyle === 'simple') {
          element.style.borderBottom = `2px solid ${headingColor}`;
          element.style.paddingBottom = '0.5rem';
        }
        if (themeStyle === 'focus') {
          element.style.borderLeft = `4px solid ${headingColor}`;
          element.style.paddingLeft = '1rem';
          element.style.borderBottom = `1px solid ${headingColor}`;
          element.style.paddingBottom = '0.5rem';
        }
        if (themeStyle === 'refined') {
          element.style.borderBottom = `3px solid ${headingColor}`;
          element.style.paddingBottom = '0.75rem';
        }
        if (themeStyle === 'striking') {
          element.style.color = 'white';
          element.style.background = headingColor;
          element.style.padding = '0.75rem 1.25rem';
          element.style.borderRadius = '6px';
          element.style.marginBottom = '1.5rem';
        }
        if (themeStyle === 'magazine') {
          element.style.color = '#1a1a1a';
          element.style.fontWeight = '900';
          element.style.textAlign = 'center';
          element.style.paddingTop = '0.75rem';
          element.style.paddingBottom = '0.7rem';
          element.style.borderBottom = `3px solid ${headingColor}`;
        }
        if (themeStyle === 'warm') {
          element.style.color = headingColor;
          element.style.fontWeight = '800';
          element.style.textAlign = 'center';
          element.style.paddingBottom = '1rem';
        }
      });

      tempContainer.querySelectorAll('h2').forEach((el) => {
        const element = el as HTMLElement;
        element.style.fontWeight = '700';
        element.style.lineHeight = '1.5';
        element.style.margin = '1.2em 0 0.8em';
        if (themeStyle === 'simple') {
          element.style.borderBottom = `1px solid ${headingColor}`;
          element.style.paddingBottom = '0.5rem';
        }
        if (themeStyle === 'focus') {
          element.style.borderLeft = `3px solid ${headingColor}`;
          element.style.paddingLeft = '0.75rem';
        }
        if (themeStyle === 'refined') {
          element.style.borderLeft = `4px solid ${headingColor}`;
          element.style.paddingLeft = '1rem';
          element.style.borderRadius = '0';
        }
        if (themeStyle === 'striking') {
          element.style.color = headingColor;
          element.style.borderLeft = `4px solid ${headingColor}`;
          element.style.paddingLeft = '0.85rem';
          element.style.paddingTop = '0.4rem';
          element.style.paddingBottom = '0.4rem';
          element.style.borderRadius = '0 4px 4px 0';
          element.style.backgroundColor = '#f5f5f5';
        }
        if (themeStyle === 'magazine') {
          element.style.color = '#1a1a1a';
          element.style.fontWeight = '800';
          element.style.borderTop = `2px solid ${headingColor}`;
          element.style.borderBottom = '1px solid #e5e7eb';
          element.style.padding = '0.55rem 0';
          element.style.margin = '2.4rem 0 1rem';
        }
        if (themeStyle === 'warm') {
          element.style.color = 'white';
          element.style.background = headingColor;
          element.style.padding = '0.45rem 1.1rem';
          element.style.borderRadius = '20px';
          element.style.fontSize = '1.1rem';
          element.style.fontWeight = '700';
          element.style.display = 'inline-block';
          element.style.margin = '2rem 0 1rem';
        }
      });

      tempContainer.querySelectorAll('h3').forEach((el) => {
        const element = el as HTMLElement;
        element.style.fontWeight = '700';
        element.style.lineHeight = '1.5';
        element.style.margin = '1.1em 0 0.7em';
        if (themeStyle === 'focus') {
          element.style.borderLeft = `2px solid ${headingColor}`;
          element.style.paddingLeft = '0.5rem';
        }
        if (themeStyle === 'refined') {
          const marker = document.createElement('span');
          marker.textContent = '●';
          marker.style.color = headingColor;
          marker.style.display = 'inline-block';
          marker.style.marginRight = '0.45rem';
          marker.style.fontSize = '0.75em';
          marker.style.verticalAlign = 'middle';
          element.prepend(marker);
        }
        if (themeStyle === 'striking') {
          element.style.color = headingColor;
          element.style.borderLeft = `3px solid ${headingColor}`;
          element.style.paddingLeft = '0.75rem';
        }
        if (themeStyle === 'magazine') {
          element.style.color = headingColor;
          element.style.fontWeight = '700';
          element.style.letterSpacing = '0.03em';
        }
        if (themeStyle === 'warm') {
          element.style.color = headingColor;
          element.style.fontWeight = '600';
          element.style.paddingLeft = '0.6rem';
          element.style.borderLeft = `3px solid ${headingColor}`;
        }
      });

      tempContainer.querySelectorAll('strong, b').forEach((el) => {
        const element = el as HTMLElement;
        element.style.fontWeight = '700';
        element.style.color = headingColor;
      });

      tempContainer.querySelectorAll('p').forEach((el) => {
        const element = el as HTMLElement;
        element.style.lineHeight = '1.9';
        element.style.margin = '0 0 1em';
        element.style.whiteSpace = 'normal';
      });

      tempContainer.querySelectorAll('li').forEach((el) => {
        const element = el as HTMLElement;
        element.style.whiteSpace = 'normal';
      });

      // 表格样式（微信公众号需要显式内联样式才能正确渲染表格）
      tempContainer.querySelectorAll('table').forEach((el) => {
        const element = el as HTMLElement;
        element.style.borderCollapse = 'collapse';
        element.style.width = '100%';
        element.style.margin = '1em 0';
        element.style.fontSize = '14px';
        element.style.tableLayout = 'auto';
        element.setAttribute('cellpadding', '0');
        element.setAttribute('cellspacing', '0');
      });

      tempContainer.querySelectorAll('thead').forEach((el) => {
        (el as HTMLElement).style.backgroundColor = headingColor;
      });

      tempContainer.querySelectorAll('th').forEach((el) => {
        const element = el as HTMLElement;
        element.style.color = '#ffffff';
        element.style.fontWeight = '600';
        element.style.textAlign = 'left';
        element.style.padding = '8px 12px';
        element.style.border = `1px solid ${headingColor}`;
        element.style.backgroundColor = headingColor;
        // 表头内的加粗文字也应为白色
        element.querySelectorAll('strong, b').forEach((inner) => {
          (inner as HTMLElement).style.color = '#ffffff';
        });
      });

      tempContainer.querySelectorAll('td').forEach((el) => {
        const element = el as HTMLElement;
        element.style.padding = '8px 12px';
        element.style.border = '1px solid #e5e7eb';
        element.style.verticalAlign = 'top';
        element.style.wordBreak = 'break-word';
      });

      // 偶数行背景色交替
      tempContainer.querySelectorAll('tbody tr').forEach((el, index) => {
        if (index % 2 === 1) {
          (el as HTMLElement).style.backgroundColor = '#f9fafb';
        }
      });

      const walker = document.createTreeWalker(tempContainer, NodeFilter.SHOW_TEXT);
      const textNodes: Text[] = [];
      let currentNode = walker.nextNode();
      while (currentNode) {
        textNodes.push(currentNode as Text);
        currentNode = walker.nextNode();
      }
      textNodes.forEach((node) => {
        const parentTag = node.parentElement?.tagName;
        if (parentTag === 'PRE' || parentTag === 'CODE') {
          return;
        }
        node.textContent = (node.textContent || '').replace(/[\t\r\n]+/g, ' ');
      });

      tempContainer.querySelectorAll('p, li, blockquote').forEach((el) => {
        const inlineLabels = el.querySelectorAll('strong, b');
        inlineLabels.forEach((label) => {
          let nextNode = label.nextSibling;

          while (nextNode instanceof HTMLBRElement) {
            const breakNode = nextNode;
            nextNode = breakNode.nextSibling;
            breakNode.remove();
          }

          if (!(nextNode instanceof Text)) {
            return;
          }

          const text = nextNode.textContent || '';
          const match = text.match(/^\s*([：:])/);
          if (!match) {
            return;
          }

          label.textContent = `${label.textContent || ''}${match[1]}`;
          nextNode.textContent = text.replace(/^\s*[：:]\s*/, '');

          if (!nextNode.textContent) {
            nextNode.remove();
          }
        });
      });
      
      // 清理内联元素的多余样式，只保留微信公众号需要的属性
      // 避免 <strong> 等内联元素因冗余样式被微信渲染为块级元素
      tempContainer.querySelectorAll('strong, b, em, i, a').forEach((el) => {
        const element = el as HTMLElement;
        const color = element.style.color;
        const fontWeight = element.style.fontWeight;
        const fontStyle = element.style.fontStyle;
        const textDecoration = element.style.textDecoration;
        element.removeAttribute('style');
        if (color) element.style.color = color;
        if (fontWeight) element.style.fontWeight = fontWeight;
        if (fontStyle && fontStyle !== 'normal') element.style.fontStyle = fontStyle;
        if (textDecoration && textDecoration !== 'none') element.style.textDecoration = textDecoration;
      });

      // 确保图片仍有 display: block 居中显示
      tempContainer.querySelectorAll('img').forEach((el) => {
        (el as HTMLElement).style.display = 'block';
      });

      htmlContent = tempContainer.innerHTML;
      
      htmlContent = htmlContent.trim();
      
      // 创建适合微信公众号的 HTML（直接使用内容，不需要完整的 HTML 文档结构）
      const wechatHTML = htmlContent;
      
      // 复制 HTML 到剪贴板
      const copyToClipboard = async () => {
        try {
          // 方法1: 使用 Clipboard API 复制 HTML（推荐方法）
          if (navigator.clipboard && window.ClipboardItem) {
            const htmlBlob = new Blob([wechatHTML], { type: 'text/html' });
            const textBlob = new Blob([wechatHTML], { type: 'text/plain' });
            
            const clipboardItem = new ClipboardItem({
              'text/html': htmlBlob,
              'text/plain': textBlob
            });
            
            await navigator.clipboard.write([clipboardItem]);
            alert('✅ 已复制到剪贴板！\n\n请打开微信公众号编辑器，直接粘贴（Ctrl+V / Cmd+V）即可。\n\n提示：如果粘贴后格式不对，请点击编辑器右上角的"HTML"按钮，然后粘贴。');
            return;
          }
        } catch (err) {
          console.log('Clipboard API 失败，尝试备用方法', err);
        }
        
        // 方法2: 使用 execCommand（兼容性更好）
        try {
          // 创建一个临时的 div 来包含 HTML
          const tempDiv = document.createElement('div');
          tempDiv.style.position = 'fixed';
          tempDiv.style.left = '-9999px';
          tempDiv.innerHTML = wechatHTML;
          document.body.appendChild(tempDiv);
          
          // 选择内容
          const range = document.createRange();
          range.selectNodeContents(tempDiv);
          const selection = window.getSelection();
          if (selection) {
            selection.removeAllRanges();
            selection.addRange(range);
          }
          
          // 复制
          const success = document.execCommand('copy');
          document.body.removeChild(tempDiv);
          
          if (success) {
            alert('✅ 已复制到剪贴板！\n\n请打开微信公众号编辑器，直接粘贴（Ctrl+V / Cmd+V）即可。\n\n提示：如果粘贴后格式不对，请点击编辑器右上角的"HTML"按钮，然后粘贴。');
            return;
          }
        } catch (e) {
          console.log('execCommand 失败', e);
        }
        
        // 方法3: 提供下载选项
        const blob = new Blob([wechatHTML], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'wechat-article.html';
        a.click();
        URL.revokeObjectURL(url);
        alert('已下载 HTML 文件！\n\n使用方法：\n1. 打开微信公众号编辑器\n2. 点击右上角的"HTML"按钮\n3. 打开下载的 wechat-article.html 文件\n4. 复制文件内容并粘贴到编辑器');
      };
      
      copyToClipboard();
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
  ];

  return (
    <div className="flex items-center gap-3">
      <div className="relative">
        <button onClick={() => setShowThemeMenu(!showThemeMenu)} className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
          <Palette size={18} />
          <span>主题</span>
        </button>
        {showThemeMenu && (
          <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 p-4 z-20">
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
              <div className="grid grid-cols-3 gap-3">
                {themeStyles.map((style) => (
                  <button
                    key={style.id}
                    onClick={() => { setThemeStyle(style.id); setShowThemeMenu(false); }}
                    className={`p-3 rounded-lg border-2 transition-all ${
                      themeStyle === style.id
                        ? "border-blue-500 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex flex-col gap-1.5">
                      {style.id === "simple" && (
                        <>
                          <div className="h-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "focus" && (
                        <>
                          <div className="h-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "refined" && (
                        <>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: themeColor }}></div>
                            <div className="h-0.5 flex-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          </div>
                          <div className="h-0.5 bg-gray-300 rounded ml-4"></div>
                          <div className="h-0.5 bg-gray-300 rounded ml-4"></div>
                          <div className="flex items-center gap-1.5">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: themeColor }}></div>
                            <div className="h-0.5 flex-1 rounded" style={{ backgroundColor: themeColor }}></div>
                          </div>
                        </>
                      )}
                      {style.id === "striking" && (
                        <>
                          <div className="h-1.5 rounded" style={{ backgroundColor: themeColor }}></div>
                          <div className="flex gap-1">
                            <div className="w-0.5 rounded" style={{ backgroundColor: themeColor }}></div>
                            <div className="h-0.5 flex-1 bg-gray-300 rounded"></div>
                          </div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "magazine" && (
                        <>
                          <div className="text-center">
                            <div className="h-1 bg-gray-800 rounded mx-auto w-3/4 mb-1"></div>
                            <div className="h-0.5 rounded mx-auto w-6" style={{ backgroundColor: themeColor }}></div>
                          </div>
                          <div className="h-0.5 bg-gray-200 rounded mt-1"></div>
                          <div className="h-px" style={{ backgroundColor: themeColor }}></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                      {style.id === "warm" && (
                        <>
                          <div className="flex justify-center mb-1">
                            <div className="px-2 py-0.5 rounded-full text-white text-xs" style={{ backgroundColor: themeColor, fontSize: '8px' }}>标题</div>
                          </div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                          <div className="h-0.5 bg-gray-300 rounded"></div>
                        </>
                      )}
                    </div>
                    <div className="text-xs text-center mt-2 text-gray-600">{style.name}</div>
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
