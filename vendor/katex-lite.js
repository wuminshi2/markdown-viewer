(function () {
  const symbols = {
    "\\alpha": "α",
    "\\beta": "β",
    "\\gamma": "γ",
    "\\delta": "δ",
    "\\epsilon": "ε",
    "\\theta": "θ",
    "\\lambda": "λ",
    "\\mu": "μ",
    "\\pi": "π",
    "\\sigma": "σ",
    "\\phi": "φ",
    "\\omega": "ω",
    "\\Delta": "Δ",
    "\\Omega": "Ω",
    "\\sum": "∑",
    "\\prod": "∏",
    "\\int": "∫",
    "\\infty": "∞",
    "\\times": "×",
    "\\cdot": "·",
    "\\le": "≤",
    "\\ge": "≥",
    "\\ne": "≠",
    "\\approx": "≈",
    "\\rightarrow": "→",
    "\\leftarrow": "←",
    "\\Rightarrow": "⇒",
    "\\Leftarrow": "⇐"
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function replaceGroups(input, command, replacer) {
    let output = input;
    let index = output.indexOf(command + "{");
    while (index !== -1) {
      const start = index + command.length + 1;
      let depth = 1;
      let end = start;
      while (end < output.length && depth > 0) {
        if (output[end] === "{") depth += 1;
        if (output[end] === "}") depth -= 1;
        end += 1;
      }
      if (depth !== 0) break;
      const inner = output.slice(start, end - 1);
      output = output.slice(0, index) + replacer(inner) + output.slice(end);
      index = output.indexOf(command + "{", index + 1);
    }
    return output;
  }

  function renderExpression(input) {
    let output = escapeHtml(input).replace(/\\left|\\right/g, "");
    Object.keys(symbols).forEach((key) => {
      output = output.replaceAll(key, symbols[key]);
    });

    output = output.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="math-frac"><span>$1</span><span>$2</span></span>');
    output = replaceGroups(output, "\\sqrt", (inner) => '<span class="math-sqrt"><span>√</span><span>' + inner + "</span></span>");
    output = output.replace(/\^\{([^{}]+)\}/g, "<sup>$1</sup>");
    output = output.replace(/_\{([^{}]+)\}/g, "<sub>$1</sub>");
    output = output.replace(/\^([A-Za-z0-9+\-=]+)/g, "<sup>$1</sup>");
    output = output.replace(/_([A-Za-z0-9+\-=]+)/g, "<sub>$1</sub>");
    output = output.replace(/\\[a-zA-Z]+/g, (match) => match.slice(1));
    return output;
  }

  window.katexLite = {
    renderToString(expression, options) {
      const displayMode = Boolean(options && options.displayMode);
      const className = displayMode ? "math-display" : "math-inline";
      return '<span class="' + className + '">' + renderExpression(expression) + "</span>";
    }
  };
})();
