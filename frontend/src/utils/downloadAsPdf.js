/**
 * downloadAsPdf.js
 * Generates a styled PDF audit report with a table structure
 * using the browser's native print-to-PDF API.
 * No external library dependencies required.
 */

/**
 * Opens a new window with a formatted HTML table and triggers the print dialog.
 *
 * @param {Object} config
 * @param {string}   config.title        - Main heading of the PDF document
 * @param {string}   config.subtitle     - Subtitle / description line
 * @param {string[]} config.columns      - Array of column header labels
 * @param {string[][]} config.rows       - 2D array of row data (strings)
 * @param {Object}   [config.summary]    - Optional key-value summary block shown above table
 * @param {string}   [config.role]       - Role badge label (e.g. 'Citizen', 'Admin')
 * @param {string}   [config.accentColor] - Hex colour for the header row (default indigo)
 */
export function downloadAsPdf({
  title,
  subtitle = '',
  columns = [],
  rows = [],
  summary = null,
  role = 'ALIS System',
  accentColor = '#4f46e5',
}) {
  const dateStr = new Date().toLocaleString('en-IN', {
    dateStyle: 'long',
    timeStyle: 'short',
  });

  // Build summary block HTML
  const summaryHtml = summary
    ? `<div class="summary-block">
        ${Object.entries(summary)
          .map(
            ([k, v]) =>
              `<div class="summary-item"><span class="summary-key">${escHtml(k)}</span><span class="summary-val">${escHtml(String(v))}</span></div>`
          )
          .join('')}
       </div>`
    : '';

  // Build table rows HTML
  const tbodyHtml = rows.length
    ? rows
        .map(
          (row, i) =>
            `<tr class="${i % 2 === 0 ? 'even' : 'odd'}">
              ${row.map((cell) => `<td>${escHtml(String(cell ?? '—'))}</td>`).join('')}
             </tr>`
        )
        .join('')
    : `<tr><td colspan="${columns.length}" style="text-align:center;color:#6b7280;padding:24px;">No records found</td></tr>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${escHtml(title)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 11px;
      color: #111827;
      background: #fff;
      padding: 32px;
    }

    /* ── Header ── */
    .header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding-bottom: 18px;
      border-bottom: 3px solid ${accentColor};
      margin-bottom: 18px;
    }
    .header-left {}
    .logo-row {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 6px;
    }
    .logo-circle {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, ${accentColor}, #7c3aed);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: 700;
      font-size: 14px;
    }
    .system-name {
      font-size: 10px;
      font-weight: 600;
      color: ${accentColor};
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    h1 {
      font-size: 20px;
      font-weight: 700;
      color: #111827;
      margin-bottom: 3px;
    }
    .subtitle {
      font-size: 11px;
      color: #6b7280;
    }
    .header-right {
      text-align: right;
    }
    .role-badge {
      display: inline-block;
      padding: 3px 10px;
      border-radius: 999px;
      background: ${accentColor}22;
      color: ${accentColor};
      font-size: 10px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      margin-bottom: 6px;
    }
    .meta {
      font-size: 10px;
      color: #9ca3af;
      line-height: 1.6;
    }
    .meta strong { color: #6b7280; }

    /* ── Summary Block ── */
    .summary-block {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 10px;
      background: #f9fafb;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 14px 18px;
      margin-bottom: 18px;
    }
    .summary-item {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .summary-key {
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: #9ca3af;
      font-weight: 600;
    }
    .summary-val {
      font-size: 13px;
      font-weight: 700;
      color: #111827;
    }

    /* ── Table ── */
    .table-wrapper {
      border-radius: 8px;
      overflow: hidden;
      border: 1px solid #e5e7eb;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    thead tr {
      background: ${accentColor};
      color: #fff;
    }
    thead th {
      padding: 10px 12px;
      text-align: left;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    tbody td {
      padding: 9px 12px;
      font-size: 10.5px;
      vertical-align: top;
      border-bottom: 1px solid #f3f4f6;
      word-break: break-word;
    }
    tr.even td { background: #fff; }
    tr.odd td  { background: #f9fafb; }
    tbody tr:last-child td { border-bottom: none; }

    /* ── Footer ── */
    .footer {
      margin-top: 24px;
      padding-top: 12px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      font-size: 9px;
      color: #9ca3af;
    }

    /* ── Print settings ── */
    @media print {
      body { padding: 16px; }
      @page { margin: 10mm 8mm; size: A4 landscape; }
      .no-print { display: none !important; }
    }

    /* Print button (hidden on print) */
    .print-bar {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-bottom: 20px;
    }
    .btn {
      padding: 8px 20px;
      border: none;
      border-radius: 6px;
      font-family: inherit;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: opacity 0.15s;
    }
    .btn:hover { opacity: 0.85; }
    .btn-primary { background: ${accentColor}; color: #fff; }
    .btn-outline { background: transparent; border: 1.5px solid #d1d5db; color: #374151; }
  </style>
</head>
<body>

  <!-- Action bar (not printed) -->
  <div class="print-bar no-print">
    <button class="btn btn-outline" onclick="window.close()">✕ Close</button>
    <button class="btn btn-primary" onclick="window.print()">⬇ Save as PDF</button>
  </div>

  <!-- Page Header -->
  <div class="header">
    <div class="header-left">
      <div class="logo-row">
        <div class="logo-circle">AL</div>
        <span class="system-name">Aadhaar Lifecycle Intelligence System</span>
      </div>
      <h1>${escHtml(title)}</h1>
      ${subtitle ? `<p class="subtitle">${escHtml(subtitle)}</p>` : ''}
    </div>
    <div class="header-right">
      <span class="role-badge">${escHtml(role)}</span>
      <div class="meta">
        <strong>Generated:</strong> ${dateStr}<br/>
        <strong>Total records:</strong> ${rows.length}
      </div>
    </div>
  </div>

  <!-- Summary Block -->
  ${summaryHtml}

  <!-- Data Table -->
  <div class="table-wrapper">
    <table>
      <thead>
        <tr>
          ${columns.map((c) => `<th>${escHtml(c)}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${tbodyHtml}
      </tbody>
    </table>
  </div>

  <!-- Footer -->
  <div class="footer">
    <span>🔒 Confidential — UIDAI Internal Use Only</span>
    <span>ALIS v1.0 | Generated on ${dateStr}</span>
  </div>

  <script>
    // Auto-open print dialog after fonts load
    window.addEventListener('load', () => {
      setTimeout(() => window.print(), 600);
    });
  </script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=1100,height=800,scrollbars=yes');
  if (!win) {
    alert('⚠️ Pop-up blocked! Please allow pop-ups for this site to download the PDF.');
    return;
  }
  win.document.write(html);
  win.document.close();
}

/** Escape HTML special characters to prevent XSS in the printed document */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
