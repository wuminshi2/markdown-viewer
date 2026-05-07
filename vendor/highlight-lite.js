(function () {
  const keywordSets = {
    js: "await break case catch class const continue debugger default delete do else export extends finally for function if import in instanceof let new return super switch this throw try typeof var void while with yield async of from",
    ts: "abstract any as asserts async await boolean break case catch class const constructor continue debugger declare default delete do else enum export extends false finally for from function get if implements import in infer instanceof interface is keyof let module namespace never new null number object of private protected public readonly require return set static string super switch symbol this throw true try type typeof undefined unique unknown var void while with yield",
    css: "align-items background border color display flex font grid height justify-content margin padding position width",
    py: "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield",
    sh: "case do done elif else esac fi for function if in select then until while export local readonly",
    html: "doctype html head body div span section article header footer main aside nav script style link meta title",
    json: "true false null"
  };

  const aliases = {
    javascript: "js",
    typescript: "ts",
    python: "py",
    bash: "sh",
    shell: "sh",
    zsh: "sh",
    xml: "html"
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function applyBasicHighlight(escaped, lang) {
    let output = escaped;
    output = output.replace(/(&quot;|&#39;|`)(?:(?!\1)[\s\S])*?\1/g, '<span class="hljs-string">$&</span>');
    output = output.replace(/(\/\/.*?$|#.*?$|\/\*[\s\S]*?\*\/)/gm, '<span class="hljs-comment">$1</span>');
    output = output.replace(/\b(\d+(?:\.\d+)?)\b/g, '<span class="hljs-number">$1</span>');
    const words = keywordSets[lang];
    if (words) {
      const pattern = new RegExp("\\b(" + words.replaceAll(" ", "|") + ")\\b", "g");
      output = output.replace(pattern, '<span class="hljs-keyword">$1</span>');
    }
    return output;
  }

  window.highlightLite = {
    highlight(code, language) {
      const lang = aliases[String(language || "").toLowerCase()] || String(language || "").toLowerCase();
      return applyBasicHighlight(escapeHtml(code), lang);
    },
    escapeHtml
  };
})();
