(function () {
  const fileInput = document.getElementById("fileInput");
  const openFileButton = document.getElementById("openFileButton");
  const emptyOpenButton = document.getElementById("emptyOpenButton");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const dropZone = document.getElementById("dropZone");
  const sidebarToggle = document.getElementById("sidebarToggle");
  const sidebarToggleIcon = document.getElementById("sidebarToggleIcon");
  const preview = document.getElementById("preview");
  const toc = document.getElementById("toc");
  const fileMeta = document.getElementById("fileMeta");
  const headingCount = document.getElementById("headingCount");
  const notice = document.getElementById("notice");

  const escapeHtml = window.highlightLite.escapeHtml;

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeIcon.textContent = theme === "dark" ? "☀" : "☾";
    localStorage.setItem("mdViewerTheme", theme);
  }

  function initTheme() {
    const saved = localStorage.getItem("mdViewerTheme");
    if (saved) {
      applyTheme(saved);
      return;
    }
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(prefersDark ? "dark" : "light");
  }

  function applySidebarState(collapsed) {
    dropZone.classList.toggle("sidebar-collapsed", collapsed);
    sidebarToggle.setAttribute("aria-expanded", String(!collapsed));
    sidebarToggle.setAttribute("aria-label", collapsed ? "展开目录" : "收起目录");
    sidebarToggle.title = collapsed ? "展开目录" : "收起目录";
    sidebarToggleIcon.textContent = collapsed ? "›" : "‹";
    localStorage.setItem("mdViewerSidebarCollapsed", collapsed ? "1" : "0");
  }

  function initSidebarState() {
    applySidebarState(localStorage.getItem("mdViewerSidebarCollapsed") === "1");
  }

  function showNotice(message, type) {
    notice.hidden = !message;
    notice.textContent = message || "";
    notice.className = type ? "notice " + type : "notice";
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1024 / 1024).toFixed(1) + " MB";
  }

  function slugify(text, seen) {
    const base = text
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "heading";
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count ? base + "-" + count : base;
  }

  function preprocessMermaid(markdown) {
    return markdown.replace(/```mermaid\s*\n([\s\S]*?)```/gi, function (_, code) {
      return '\n<div class="mermaid-block" data-mermaid="' + encodeURIComponent(code.trim()) + '"></div>\n';
    });
  }

  function preprocessMath(markdown) {
    const lines = markdown.split(/\r?\n/);
    const output = [];
    let inFence = false;
    let blockMath = null;

    lines.forEach((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        output.push(line);
        return;
      }

      if (inFence) {
        output.push(line);
        return;
      }

      if (blockMath !== null) {
        if (line.trim() === "$$") {
          output.push('<div class="math-display-source" data-math="' + encodeURIComponent(blockMath.join("\n")) + '"></div>');
          blockMath = null;
        } else {
          blockMath.push(line);
        }
        return;
      }

      if (line.trim() === "$$") {
        blockMath = [];
        return;
      }

      output.push(line.replace(/(^|[^\\])\$([^\s$][^$]*?[^\s$])\$/g, function (_, prefix, expr) {
        return prefix + '<span class="math-inline-source" data-math="' + encodeURIComponent(expr) + '"></span>';
      }));
    });

    if (blockMath !== null) {
      output.push('<div class="render-error">数学公式缺少结束的 $$</div>');
      output.push.apply(output, blockMath);
    }

    return output.join("\n");
  }

  function setupMarked() {
    const renderer = {
      code(token) {
        const code = token.text || "";
        const lang = (token.lang || "").split(/\s+/)[0].toLowerCase();
        if (lang === "mermaid") {
          return '<div class="mermaid-block" data-mermaid="' + encodeURIComponent(code.trim()) + '"></div>';
        }
        const highlighted = window.highlightLite.highlight(code, lang);
        const className = lang ? ' class="language-' + escapeHtml(lang) + '"' : "";
        return "<pre><code" + className + ">" + highlighted + "</code></pre>";
      }
    };

    marked.use({
      gfm: true,
      breaks: false,
      renderer
    });
  }

  function buildToc() {
    const headings = Array.from(preview.querySelectorAll("h1, h2, h3, h4, h5, h6"));
    const seen = new Map();
    toc.innerHTML = "";
    headingCount.textContent = String(headings.length);

    if (!headings.length) {
      toc.innerHTML = '<p class="toc-empty">当前文档没有标题</p>';
      return;
    }

    headings.forEach((heading) => {
      const id = slugify(heading.textContent || "heading", seen);
      heading.id = id;
      const link = document.createElement("a");
      link.href = "#" + id;
      link.textContent = heading.textContent || id;
      link.className = "level-" + heading.tagName.slice(1);
      toc.appendChild(link);
    });
  }

  function renderMathElements() {
    preview.querySelectorAll(".math-inline-source, .math-display-source").forEach((el) => {
      const expression = decodeURIComponent(el.dataset.math || "");
      const displayMode = el.classList.contains("math-display-source");
      try {
        el.outerHTML = window.katexLite.renderToString(expression, { displayMode });
      } catch (error) {
        el.outerHTML = '<span class="render-error">' + escapeHtml(error.message) + "</span>";
      }
    });
  }

  function renderMermaidElements() {
    const errors = [];
    preview.querySelectorAll(".mermaid-block").forEach((el, index) => {
      const code = decodeURIComponent(el.dataset.mermaid || "");
      try {
        el.innerHTML = window.mermaidLite.render(code, "mermaid-" + index);
      } catch (error) {
        errors.push(error.message);
        el.innerHTML = '<div class="render-error">Mermaid 渲染失败：' + escapeHtml(error.message) + '<pre><code>' + escapeHtml(code) + "</code></pre></div>";
      }
    });
    return errors;
  }

  function renderMarkdown(markdown) {
    const prepared = preprocessMath(preprocessMermaid(markdown));
    const rawHtml = marked.parse(prepared);
    const cleanHtml = DOMPurify.sanitize(rawHtml, {
      ADD_ATTR: ["data-math", "data-mermaid", "target"],
      ADD_TAGS: ["svg", "g", "path", "line", "rect", "text", "defs", "marker", "style"],
      USE_PROFILES: { html: true, svg: true, svgFilters: true }
    });

    preview.innerHTML = cleanHtml;
    renderMathElements();
    const mermaidErrors = renderMermaidElements();
    buildToc();

    if (mermaidErrors.length) {
      showNotice("部分 Mermaid 图表未能完整渲染，已显示源代码和错误信息。", "error");
    } else {
      showNotice("");
    }
  }

  function readFile(file) {
    const valid = /\.(md|markdown)$/i.test(file.name) || /markdown|plain/.test(file.type);
    if (!valid) {
      showNotice("请选择 .md 或 .markdown 文件。", "error");
      return;
    }

    const reader = new FileReader();
    reader.onload = function () {
      try {
        renderMarkdown(String(reader.result || ""));
        fileMeta.textContent = file.name + " · " + formatBytes(file.size) + " · " + new Date(file.lastModified).toLocaleString("zh-CN");
      } catch (error) {
        preview.innerHTML = '<div class="render-error">渲染失败：' + escapeHtml(error.message) + "</div>";
        showNotice("Markdown 渲染失败。", "error");
      }
    };
    reader.onerror = function () {
      showNotice("文件读取失败，请重新选择文件。", "error");
    };
    reader.readAsText(file, "utf-8");
  }

  function bindEvents() {
    openFileButton.addEventListener("click", () => fileInput.click());
    emptyOpenButton.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", () => {
      if (fileInput.files && fileInput.files[0]) readFile(fileInput.files[0]);
      fileInput.value = "";
    });

    themeToggle.addEventListener("click", () => {
      const current = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
      applyTheme(current === "dark" ? "light" : "dark");
      renderMermaidElements();
    });

    sidebarToggle.addEventListener("click", () => {
      applySidebarState(!dropZone.classList.contains("sidebar-collapsed"));
    });

    ["dragenter", "dragover"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        dropZone.classList.add("dragging");
      });
    });

    ["dragleave", "drop"].forEach((eventName) => {
      dropZone.addEventListener(eventName, (event) => {
        event.preventDefault();
        if (eventName === "drop" && event.dataTransfer.files.length) {
          readFile(event.dataTransfer.files[0]);
        }
        dropZone.classList.remove("dragging");
      });
    });
  }

  initTheme();
  initSidebarState();
  setupMarked();
  bindEvents();
})();
