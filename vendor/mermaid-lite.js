(function () {
  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function parseNode(raw) {
    const text = raw.trim();
    const match = text.match(/^([A-Za-z0-9_]+)(?:\[([^\]]+)\]|\(([^)]+)\)|\{([^}]+)\})?$/);
    if (!match) return { id: text.replace(/[^A-Za-z0-9_]/g, "_"), label: text };
    return { id: match[1], label: match[2] || match[3] || match[4] || match[1] };
  }

  function renderFlowchart(code, direction) {
    const lines = code.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const nodes = new Map();
    const edges = [];

    lines.slice(1).forEach((line) => {
      const clean = line.replace(/;$/, "");
      const edgeMatch = clean.match(/^(.+?)\s*[-.=]+(?:>|-->)\s*(.+?)(?:\s*:\s*(.+))?$/);
      if (edgeMatch) {
        const from = parseNode(edgeMatch[1]);
        const to = parseNode(edgeMatch[2]);
        nodes.set(from.id, from);
        nodes.set(to.id, to);
        edges.push({ from: from.id, to: to.id, label: edgeMatch[3] || "" });
        return;
      }
      const node = parseNode(clean);
      nodes.set(node.id, node);
    });

    if (!nodes.size) throw new Error("没有识别到 Mermaid 节点");

    const ids = Array.from(nodes.keys());
    const horizontal = direction === "LR" || direction === "RL";
    const nodeW = 154;
    const nodeH = 48;
    const gapX = 72;
    const gapY = 42;
    const positions = new Map();

    ids.forEach((id, index) => {
      const col = horizontal ? index : 0;
      const row = horizontal ? 0 : index;
      positions.set(id, {
        x: 24 + col * (nodeW + gapX),
        y: 24 + row * (nodeH + gapY)
      });
    });

    const width = horizontal ? 48 + ids.length * nodeW + Math.max(0, ids.length - 1) * gapX : nodeW + 48;
    const height = horizontal ? nodeH + 72 : 48 + ids.length * nodeH + Math.max(0, ids.length - 1) * gapY;
    const stroke = "currentColor";

    const edgeSvg = edges.map((edge) => {
      const from = positions.get(edge.from);
      const to = positions.get(edge.to);
      if (!from || !to) return "";
      const x1 = horizontal ? from.x + nodeW : from.x + nodeW / 2;
      const y1 = horizontal ? from.y + nodeH / 2 : from.y + nodeH;
      const x2 = horizontal ? to.x : to.x + nodeW / 2;
      const y2 = horizontal ? to.y + nodeH / 2 : to.y;
      const labelX = (x1 + x2) / 2;
      const labelY = (y1 + y2) / 2 - 8;
      return [
        '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + stroke + '" stroke-width="1.6" marker-end="url(#arrow)"/>',
        edge.label ? '<text x="' + labelX + '" y="' + labelY + '" text-anchor="middle" class="mermaid-label">' + escapeHtml(edge.label) + "</text>" : ""
      ].join("");
    }).join("");

    const nodeSvg = ids.map((id) => {
      const node = nodes.get(id);
      const point = positions.get(id);
      return '<g><rect x="' + point.x + '" y="' + point.y + '" width="' + nodeW + '" height="' + nodeH + '" rx="8" class="mermaid-node"/><text x="' + (point.x + nodeW / 2) + '" y="' + (point.y + 30) + '" text-anchor="middle">' + escapeHtml(node.label) + "</text></g>";
    }).join("");

    return '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Mermaid flowchart"><defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/></marker></defs><style>.mermaid-node{fill:var(--panel-strong);stroke:var(--accent);stroke-width:1.5}.mermaid-label{font-size:12px;fill:var(--muted)}text{fill:var(--text);font:14px Segoe UI,Arial,sans-serif}</style>' + edgeSvg + nodeSvg + "</svg>";
  }

  function renderSequence(code) {
    const lines = code.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).slice(1);
    const participants = [];
    const messages = [];

    lines.forEach((line) => {
      const participant = line.match(/^participant\s+(.+)$/i);
      if (participant) {
        participants.push(participant[1].trim());
        return;
      }
      const message = line.match(/^(.+?)-+>>?(.+?):\s*(.+)$/);
      if (message) {
        const from = message[1].trim();
        const to = message[2].trim();
        if (!participants.includes(from)) participants.push(from);
        if (!participants.includes(to)) participants.push(to);
        messages.push({ from, to, text: message[3].trim() });
      }
    });

    if (!participants.length) throw new Error("没有识别到 sequenceDiagram 参与者");

    const colW = 160;
    const top = 34;
    const rowH = 56;
    const width = participants.length * colW + 48;
    const height = top + messages.length * rowH + 80;
    const x = (name) => 24 + participants.indexOf(name) * colW + colW / 2;

    const participantSvg = participants.map((name) => {
      const cx = x(name);
      return '<g><rect x="' + (cx - 56) + '" y="16" width="112" height="34" rx="7" class="mermaid-node"/><text x="' + cx + '" y="38" text-anchor="middle">' + escapeHtml(name) + '</text><line x1="' + cx + '" y1="54" x2="' + cx + '" y2="' + (height - 22) + '" stroke="currentColor" stroke-dasharray="4 5" opacity=".45"/></g>';
    }).join("");

    const messageSvg = messages.map((message, index) => {
      const y = top + 54 + index * rowH;
      const x1 = x(message.from);
      const x2 = x(message.to);
      const labelX = (x1 + x2) / 2;
      return '<g><line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="currentColor" stroke-width="1.6" marker-end="url(#arrow)"/><text x="' + labelX + '" y="' + (y - 8) + '" text-anchor="middle" class="mermaid-label">' + escapeHtml(message.text) + "</text></g>";
    }).join("");

    return '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="Mermaid sequence diagram"><defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor"/></marker></defs><style>.mermaid-node{fill:var(--panel-strong);stroke:var(--accent);stroke-width:1.5}.mermaid-label{font-size:12px;fill:var(--muted)}text{fill:var(--text);font:14px Segoe UI,Arial,sans-serif}</style>' + participantSvg + messageSvg + "</svg>";
  }

  window.mermaidLite = {
    render(code) {
      const first = code.trim().split(/\r?\n/)[0] || "";
      const graph = first.match(/^(?:graph|flowchart)\s+(TD|TB|BT|LR|RL)/i);
      if (graph) return renderFlowchart(code, graph[1].toUpperCase() === "TB" ? "TD" : graph[1].toUpperCase());
      if (/^sequenceDiagram/i.test(first)) return renderSequence(code);
      throw new Error("当前离线渲染器支持 flowchart/graph 和 sequenceDiagram");
    },
    escapeHtml
  };
})();
