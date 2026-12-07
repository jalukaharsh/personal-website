/**
 * Wraps each <h2> and <h3> section of rendered markdown HTML in a collapsed <details>, with the
 * heading as its <summary>. A section runs until the next heading of the same or higher level
 * (or the end), so ### sections nest inside their ## section.
 * Used by standalone pages (e.g. /projects) so long lists stay folded until someone wants them.
 * Markdown headings are always top-level, so splitting the flat HTML on them is safe.
 */
export function collapseSections(html: string): string {
  const parts = html.split(/(<h[1-3][^>]*>[\s\S]*?<\/h[1-3]>)/);
  const open: number[] = []; // levels of the <details> currently open, outermost first
  let out = '';

  for (const part of parts) {
    const level = Number(part.match(/^<h([1-3])[\s>]/)?.[1] ?? 0);
    if (!level) {
      out += part;
      continue;
    }

    // A heading closes every open section at its level or deeper.
    while (open.length && open[open.length - 1] >= level) {
      out += '</details>';
      open.pop();
    }

    if (level === 1) {
      out += part;
    } else {
      out += `<details class="collapsible-section collapsible-h${level}"><summary>${part}</summary>`;
      open.push(level);
    }
  }

  return out + '</details>'.repeat(open.length);
}
