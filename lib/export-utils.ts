import { ArticleMeta } from "@/types/article";

type DecoratedElement = Element & { __isDecoration?: boolean };

export function convertStylesToInline(element: Element) {
  if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE') return;

  const computedStyle = window.getComputedStyle(element);
  const styleMap: Record<string, string> = {};

  const styleProps = [
    'color', 'fontSize', 'fontWeight', 'fontStyle', 'fontFamily',
    'lineHeight', 'textAlign', 'textDecoration', 'letterSpacing',
    'backgroundColor', 'border', 'borderTop', 'borderBottom',
    'borderLeft', 'borderRight', 'borderColor', 'borderWidth',
    'borderStyle', 'borderRadius',
    'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight',
    'padding', 'paddingTop', 'paddingBottom', 'paddingLeft', 'paddingRight',
    'listStyle', 'listStyleType', 'listStylePosition'
  ];

  styleProps.forEach(prop => {
    const cssProp = prop.replace(/([A-Z])/g, '-$1').toLowerCase();
    const value = computedStyle.getPropertyValue(cssProp);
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

  const existingStyle = element.getAttribute('style') || '';
  if (existingStyle) {
    existingStyle.split(';').forEach(decl => {
      const [prop, value] = decl.split(':').map(s => s.trim());
      if (prop && value) styleMap[prop] = value;
    });
  }

  if (element.tagName === 'SPAN' && computedStyle.position === 'absolute') {
    const parent = element.parentElement;
    if (parent) {
      const bgColor = computedStyle.backgroundColor;
      if (bgColor && bgColor !== 'rgba(0, 0, 0, 0)' && bgColor !== 'transparent') {
        (element as DecoratedElement).__isDecoration = true;
      }
    }
  }

  const inlineStyle = Object.entries(styleMap)
    .map(([prop, value]) => `${prop}: ${value}`)
    .join('; ');

  if (inlineStyle) element.setAttribute('style', inlineStyle);

  element.removeAttribute('class');
  element.removeAttribute('id');

  if (element.tagName === 'IMG') {
    const img = element as HTMLImageElement;
    img.style.maxWidth = '100%';
    img.style.height = 'auto';
    img.style.display = 'block';
    img.style.margin = '15px auto';
    if (!img.alt) img.alt = '';
  }

  if (element.tagName === 'PRE') {
    const preElement = element as HTMLElement;
    preElement.style.backgroundColor = '#2d2d2d';
    preElement.style.color = '#f8f8f2';
    preElement.style.padding = '15px';
    preElement.style.borderRadius = '5px';
    preElement.style.overflowX = 'auto';
    preElement.style.margin = '15px 0';
    preElement.style.fontSize = '14px';
    preElement.style.lineHeight = '1.5';
    preElement.style.fontFamily = 'Consolas, Monaco, "Courier New", monospace';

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
}

export function applyThemeInlineStyles(container: HTMLElement, themeStyle: string, headingColor: string) {
  container.querySelectorAll('h1, h2, h3').forEach(el => {
    const element = el as HTMLElement;
    const existingStyle = element.getAttribute('style') || '';
    const cleanedStyle = existingStyle.replace(/color:\s*[^;]+;?/gi, '').trim();
    const newStyle = `color: ${headingColor};${cleanedStyle ? ' ' + cleanedStyle : ''}`;
    element.setAttribute('style', newStyle);
  });

  container.querySelectorAll('h1').forEach((el) => {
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
      element.style.textAlign = 'center';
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
    if (themeStyle === 'numbered') {
      element.style.color = '#1a1a1a';
      element.style.borderBottom = `2px solid ${headingColor}`;
      element.style.paddingBottom = '0.65rem';
    }
    if (themeStyle === 'marker') {
      element.style.color = '#1a1a1a';
      element.style.display = 'inline';
      element.style.background = `linear-gradient(180deg, transparent 60%, ${hexToRgba(headingColor, 0.35)} 60%)`;
      element.style.padding = '0 0.25rem';
    }
    if (themeStyle === 'business') {
      element.style.color = '#1a1a1a';
      element.style.fontSize = '1.6rem';
      element.style.letterSpacing = '0.02em';
      element.style.borderBottom = '1px solid #d1d5db';
      element.style.paddingBottom = '0.75rem';
    }
    if (themeStyle === 'chinese') {
      element.style.color = '#1a1a1a';
      element.style.textAlign = 'center';
      element.style.padding = '1rem 0';
      element.style.borderTop = '1px solid #d1d5db';
      element.style.borderBottom = '1px solid #d1d5db';
    }
  });

  container.querySelectorAll('h2').forEach((el, index) => {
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
      element.style.display = 'inline-block';
      element.style.margin = '2rem 0 1rem';
    }
    if (themeStyle === 'numbered') {
      element.style.color = '#1a1a1a';
      element.style.position = 'relative';
      element.style.paddingLeft = '3rem';
      element.style.minHeight = '2.2rem';
      const num = String(index + 1).padStart(2, '0');
      const numSpan = document.createElement('span');
      numSpan.textContent = num;
      numSpan.style.position = 'absolute';
      numSpan.style.left = '0';
      numSpan.style.top = '0';
      numSpan.style.fontSize = '2rem';
      numSpan.style.fontWeight = '900';
      numSpan.style.lineHeight = '1';
      numSpan.style.color = headingColor;
      numSpan.style.opacity = '0.35';
      element.prepend(numSpan);
    }
    if (themeStyle === 'marker') {
      element.style.color = '#1a1a1a';
      element.style.display = 'inline-block';
      element.style.background = `linear-gradient(180deg, transparent 55%, ${hexToRgba(headingColor, 0.4)} 55%)`;
      element.style.padding = '0 0.35rem';
    }
    if (themeStyle === 'business') {
      element.style.color = '#374151';
      element.style.fontSize = '1.15rem';
      element.style.border = '1px solid #d1d5db';
      element.style.padding = '0.55rem 0.9rem';
      element.style.borderRadius = '4px';
      element.style.display = 'inline-block';
    }
    if (themeStyle === 'chinese') {
      element.style.color = '#1a1a1a';
      element.style.paddingLeft = '1rem';
      element.style.borderLeft = `2px solid ${headingColor}`;
      element.style.position = 'relative';
      const dot = document.createElement('span');
      dot.style.position = 'absolute';
      dot.style.left = '-6px';
      dot.style.top = '50%';
      dot.style.transform = 'translateY(-50%)';
      dot.style.width = '10px';
      dot.style.height = '10px';
      dot.style.borderRadius = '50%';
      dot.style.background = headingColor;
      dot.style.border = '2px solid #fff';
      dot.style.boxShadow = `0 0 0 1px ${headingColor}`;
      element.prepend(dot);
    }
  });

  container.querySelectorAll('h3').forEach((el) => {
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
      element.style.letterSpacing = '0.03em';
    }
    if (themeStyle === 'warm') {
      element.style.color = headingColor;
      element.style.paddingLeft = '0.6rem';
      element.style.borderLeft = `3px solid ${headingColor}`;
    }
    if (themeStyle === 'numbered') {
      element.style.color = '#333';
      element.style.paddingLeft = '0.75rem';
      element.style.borderLeft = `2px solid ${headingColor}`;
    }
    if (themeStyle === 'marker') {
      element.style.color = headingColor;
      element.style.textDecoration = 'underline';
      element.style.textDecorationColor = hexToRgba(headingColor, 0.5);
      element.style.textDecorationThickness = '3px';
      element.style.textUnderlineOffset = '4px';
    }
    if (themeStyle === 'business') {
      element.style.color = headingColor;
      element.style.fontSize = '1rem';
      element.style.textTransform = 'uppercase';
      element.style.letterSpacing = '0.05em';
    }
    if (themeStyle === 'chinese') {
      element.style.color = headingColor;
      element.style.position = 'relative';
      element.style.paddingLeft = '1.1rem';
      const diamond = document.createElement('span');
      diamond.textContent = '◆';
      diamond.style.position = 'absolute';
      diamond.style.left = '0';
      diamond.style.top = '0';
      diamond.style.fontSize = '0.55em';
      diamond.style.color = headingColor;
      diamond.style.opacity = '0.8';
      element.prepend(diamond);
    }
  });

  container.querySelectorAll('strong, b').forEach((el) => {
    const element = el as HTMLElement;
    element.style.fontWeight = '700';
    element.style.color = headingColor;
  });

  container.querySelectorAll('p').forEach((el) => {
    const element = el as HTMLElement;
    element.style.lineHeight = '1.9';
    element.style.margin = '0 0 1em';
    element.style.whiteSpace = 'normal';
  });

  container.querySelectorAll('li').forEach((el) => {
    const element = el as HTMLElement;
    element.style.whiteSpace = 'normal';
  });

  container.querySelectorAll('table').forEach((el) => {
    const element = el as HTMLElement;
    element.style.borderCollapse = 'collapse';
    element.style.width = '100%';
    element.style.margin = '1em 0';
    element.style.fontSize = '14px';
    element.style.tableLayout = 'auto';
    element.setAttribute('cellpadding', '0');
    element.setAttribute('cellspacing', '0');
  });

  container.querySelectorAll('thead').forEach((el) => {
    (el as HTMLElement).style.backgroundColor = headingColor;
  });

  container.querySelectorAll('th').forEach((el) => {
    const element = el as HTMLElement;
    element.style.color = '#ffffff';
    element.style.fontWeight = '600';
    element.style.textAlign = 'left';
    element.style.padding = '8px 12px';
    element.style.border = `1px solid ${headingColor}`;
    element.style.backgroundColor = headingColor;
    element.querySelectorAll('strong, b').forEach((inner) => {
      (inner as HTMLElement).style.color = '#ffffff';
    });
  });

  container.querySelectorAll('td').forEach((el) => {
    const element = el as HTMLElement;
    element.style.padding = '8px 12px';
    element.style.border = '1px solid #e5e7eb';
    element.style.verticalAlign = 'top';
    element.style.wordBreak = 'break-word';
  });

  container.querySelectorAll('tbody tr').forEach((el, index) => {
    if (index % 2 === 1) {
      (el as HTMLElement).style.backgroundColor = '#f9fafb';
    }
  });
}

export function applySpecialBlockInlineStyles(container: HTMLElement, themeColor: string) {
  container.querySelectorAll('.article-highlight').forEach((el) => {
    const element = el as HTMLElement;
    element.style.margin = '1.75rem 0';
    element.style.padding = '1.5rem 1.75rem';
    element.style.backgroundColor = '#f8f9fb';
    element.style.borderRadius = '8px';
    element.style.textAlign = 'center';
    element.querySelectorAll('p').forEach((p) => {
      (p as HTMLElement).style.fontSize = '1.15rem';
      (p as HTMLElement).style.fontWeight = '700';
      (p as HTMLElement).style.color = '#1a1a1a';
      (p as HTMLElement).style.lineHeight = '1.7';
      (p as HTMLElement).style.margin = '0';
    });
  });

  container.querySelectorAll('.article-tip').forEach((el) => {
    const element = el as HTMLElement;
    element.style.margin = '1.25rem 0';
    element.style.padding = '1rem 1.25rem';
    element.style.backgroundColor = '#fff';
    element.style.border = '1px solid #e5e7eb';
    element.style.borderLeft = `4px solid ${themeColor}`;
    element.style.borderRadius = '0 8px 8px 0';
    element.querySelectorAll('p').forEach((p) => {
      (p as HTMLElement).style.margin = '0';
      (p as HTMLElement).style.color = '#444';
      (p as HTMLElement).style.lineHeight = '1.7';
      (p as HTMLElement).style.fontSize = '0.95rem';
    });
  });

  container.querySelectorAll('.article-data').forEach((el) => {
    const element = el as HTMLElement;
    element.style.margin = '1.75rem 0';
    element.style.textAlign = 'center';
    element.style.padding = '1.25rem';
    element.style.borderTop = `2px solid ${themeColor}`;
    element.style.borderBottom = `2px solid ${themeColor}`;
    element.querySelectorAll('p').forEach((p) => {
      (p as HTMLElement).style.fontSize = '2rem';
      (p as HTMLElement).style.fontWeight = '800';
      (p as HTMLElement).style.color = themeColor;
      (p as HTMLElement).style.margin = '0 0 0.25rem';
      (p as HTMLElement).style.lineHeight = '1.2';
    });
  });

  container.querySelectorAll('.article-divider').forEach((el) => {
    const element = el as HTMLElement;
    element.style.display = 'flex';
    element.style.alignItems = 'center';
    element.style.justifyContent = 'center';
    element.style.margin = '2rem 0';
    Array.from(element.children).forEach((child) => {
      const c = child as HTMLElement;
      if (c.tagName === 'SPAN') {
        if (c.textContent?.trim() === '✦') {
          c.style.color = themeColor;
          c.style.fontSize = '1.1rem';
          c.style.margin = '0 0.75rem';
        } else {
          c.style.flex = '1';
          c.style.height = '1px';
          c.style.backgroundColor = '#e5e7eb';
        }
      }
    });
  });
}

export function applyListIconInlineStyles(container: HTMLElement, themeColor: string) {
  container.querySelectorAll('ul[data-list-icon]').forEach((ul) => {
    (ul as HTMLElement).style.listStyle = 'none';
    (ul as HTMLElement).style.paddingLeft = '0';
    (ul as HTMLElement).style.margin = '0.6rem 0 0.9rem';
  });

  container.querySelectorAll('li[data-icon]').forEach((li) => {
    const element = li as HTMLElement;
    const icon = element.getAttribute('data-icon');
    element.style.position = 'relative';
    element.style.paddingLeft = '1.5rem';
    element.style.marginBottom = '0.45rem';
    element.style.lineHeight = '1.75';

    const marker = document.createElement('span');
    marker.textContent = icon || '●';
    marker.style.position = 'absolute';
    marker.style.left = '0';
    marker.style.top = '0.05em';
    marker.style.color = themeColor;
    marker.style.fontWeight = '700';
    element.prepend(marker);
  });
}

export function applyArticleHeaderInlineStyles(container: HTMLElement, meta: ArticleMeta, themeColor: string) {
  container.querySelectorAll('.article-header').forEach((header) => {
    const element = header as HTMLElement;
    element.style.marginBottom = '2rem';

    element.querySelectorAll('img').forEach((img) => {
      (img as HTMLElement).style.width = '100%';
      (img as HTMLElement).style.height = 'auto';
      (img as HTMLElement).style.borderRadius = '8px';
      (img as HTMLElement).style.marginBottom = '1.25rem';
      (img as HTMLElement).style.display = 'block';
    });

    element.querySelectorAll('h1').forEach((h1) => {
      (h1 as HTMLElement).style.fontSize = '1.9rem';
      (h1 as HTMLElement).style.fontWeight = '800';
      (h1 as HTMLElement).style.lineHeight = '1.25';
      (h1 as HTMLElement).style.color = '#1a1a1a';
      (h1 as HTMLElement).style.marginBottom = '1rem';
    });

    const metaRow = element.querySelector('.article-meta-row');
    if (metaRow) {
      (metaRow as HTMLElement).style.fontSize = '0.85rem';
      (metaRow as HTMLElement).style.color = '#888';
      (metaRow as HTMLElement).style.marginBottom = '1rem';
    }

    const summary = element.querySelector('.article-summary');
    if (summary) {
      (summary as HTMLElement).style.padding = '1rem 1.25rem';
      (summary as HTMLElement).style.backgroundColor = '#f8f9fb';
      (summary as HTMLElement).style.borderLeft = `3px solid ${themeColor}`;
      (summary as HTMLElement).style.borderRadius = '0 6px 6px 0';
      (summary as HTMLElement).style.color = '#555';
      (summary as HTMLElement).style.fontSize = '0.95rem';
      (summary as HTMLElement).style.lineHeight = '1.7';
    }
  });
}

export function normalizeTextWhitespace(container: HTMLElement) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let currentNode = walker.nextNode();
  while (currentNode) {
    textNodes.push(currentNode as Text);
    currentNode = walker.nextNode();
  }
  textNodes.forEach((node) => {
    const parentTag = node.parentElement?.tagName;
    if (parentTag === 'PRE' || parentTag === 'CODE') return;
    node.textContent = (node.textContent || '').replace(/[\t\r\n]+/g, ' ');
  });
}

export function fixInlineLabelColons(container: HTMLElement) {
  container.querySelectorAll('p, li, blockquote').forEach((el) => {
    const inlineLabels = el.querySelectorAll('strong, b');
    inlineLabels.forEach((label) => {
      let nextNode = label.nextSibling;

      while (nextNode instanceof HTMLBRElement) {
        const breakNode = nextNode;
        nextNode = breakNode.nextSibling;
        breakNode.remove();
      }

      if (!(nextNode instanceof Text)) return;

      const text = nextNode.textContent || '';
      const match = text.match(/^\s*([：:])/);
      if (!match) return;

      label.textContent = `${label.textContent || ''}${match[1]}`;
      nextNode.textContent = text.replace(/^\s*[：:]\s*/, '');

      if (!nextNode.textContent) {
        nextNode.remove();
      }
    });
  });
}

export function cleanInlineElementStyles(container: HTMLElement) {
  container.querySelectorAll('strong, b, em, i, a').forEach((el) => {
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

  container.querySelectorAll('img').forEach((el) => {
    (el as HTMLElement).style.display = 'block';
  });
}

export function copyToClipboard(wechatHTML: string) {
  const tryClipboard = async () => {
    try {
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

    try {
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'fixed';
      tempDiv.style.left = '-9999px';
      tempDiv.innerHTML = wechatHTML;
      document.body.appendChild(tempDiv);

      const range = document.createRange();
      range.selectNodeContents(tempDiv);
      const selection = window.getSelection();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }

      const success = document.execCommand('copy');
      document.body.removeChild(tempDiv);

      if (success) {
        alert('✅ 已复制到剪贴板！\n\n请打开微信公众号编辑器，直接粘贴（Ctrl+V / Cmd+V）即可。\n\n提示：如果粘贴后格式不对，请点击编辑器右上角的"HTML"按钮，然后粘贴。');
        return;
      }
    } catch (e) {
      console.log('execCommand 失败', e);
    }

    const blob = new Blob([wechatHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wechat-article.html';
    a.click();
    URL.revokeObjectURL(url);
    alert('已下载 HTML 文件！\n\n使用方法：\n1. 打开微信公众号编辑器\n2. 点击右上角的"HTML"按钮\n3. 打开下载的 wechat-article.html 文件\n4. 复制文件内容并粘贴到编辑器');
  };

  tryClipboard();
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
