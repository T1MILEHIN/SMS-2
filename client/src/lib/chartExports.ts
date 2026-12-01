export function downloadSvgChart(containerId: string, fileName: string) {
  const container = document.getElementById(containerId);
  const svg = container?.querySelector("svg");
  if (!svg) return false;
  const source = new XMLSerializer().serializeToString(svg);
  const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  return true;
}

import * as XLSX from "xlsx";

export function downloadXlsx(rows: Array<Record<string, string | number>>, fileName: string) {
  if (!rows.length) return false;
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Export");
  XLSX.writeFile(workbook, fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`, { compression: true });
  return true;
}

export function downloadBrandedXlsx(rows: Array<Record<string, string | number>>, fileName: string, options: { schoolName?: string | null; title: string; columns?: string[]; primaryColor?: string | null; logoUrl?: string | null }) {
  if (!rows.length) return false;
  const columns = options.columns?.filter(column => column in rows[0]) ?? Object.keys(rows[0]);
  if (!columns.length) return false;
  const generatedAt = new Date().toISOString();
  const headerRows: Array<Array<string>> = [[options.schoolName ?? "School portal"], [options.title], ["Generated", generatedAt]];
  if (options.logoUrl) headerRows.push(["School logo", options.logoUrl]);
  const worksheet = XLSX.utils.aoa_to_sheet([...headerRows, [], columns, ...rows.map(row => columns.map(column => row[column] ?? ""))]);
  if (options.logoUrl && worksheet["B4"]) worksheet["B4"].l = { Target: options.logoUrl, Tooltip: "Open school logo" };
  worksheet["A1"].s = { font: { bold: true, color: { rgb: "FFFFFF" }, sz: 14 }, fill: { fgColor: { rgb: (options.primaryColor ?? "0F766E").replace("#", "").slice(0, 6) } } };
  worksheet["A2"].s = { font: { bold: true, sz: 12 } };
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
  XLSX.writeFile(workbook, fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`, { compression: true });
  return true;
}

export function downloadXlsxFromCsv(csv: string, fileName: string) {
  if (!csv.trim()) return false;
  const workbook = XLSX.read(csv, { type: "string" });
  XLSX.writeFile(workbook, fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`, { compression: true });
  return true;
}

export function downloadCsv(rows: Array<Record<string, string | number>>, fileName: string) {
  if (!rows.length) return false;
  const columns = Object.keys(rows[0]);
  const escape = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;
  const lines = [columns.map(escape).join(","), ...rows.map(row => columns.map(column => escape(row[column] ?? "")).join(","))];
  const csv = lines.join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  return true;
}

export async function downloadPngChart(containerId: string, fileName: string) {
  const container = document.getElementById(containerId);
  const svg = container?.querySelector("svg");
  if (!svg) return false;
  const source = new XMLSerializer().serializeToString(svg);
  const width = svg.viewBox.baseVal.width || svg.clientWidth || 800;
  const height = svg.viewBox.baseVal.height || svg.clientHeight || 450;
  const image = new Image();
  const loaded = new Promise<boolean>(resolve => { image.onload = () => resolve(true); image.onerror = () => resolve(false); });
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`;
  if (!(await loaded)) return false;
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = canvas.getContext("2d");
  if (!context) return false;
  context.scale(2, 2);
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  const url = canvas.toDataURL("image/png");
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  return true;
}

export function printRowsAsPdf(rows: Array<Record<string, string | number>>, title: string, metadata?: { schoolName?: string | null; address?: string | null; email?: string | null; phone?: string | null; logoUrl?: string | null; primaryColor?: string; reviewerName?: string | null; reviewerSignatureUrl?: string | null; approvalTimestamp?: string | null; verificationCode?: string | null; verificationUrl?: string | null; verificationQrDataUrl?: string | null }) {
  if (!rows.length) return false;
  const popup = window.open("", "_blank", "noopener,noreferrer,width=1000,height=700");
  if (!popup) return false;
  const escape = (value: string | number | null | undefined) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  const columns = Object.keys(rows[0]);
  const head = columns.map(column => `<th>${escape(column)}</th>`).join("");
  const body = rows.map(row => `<tr>${columns.map(column => `<td>${escape(row[column] ?? "")}</td>`).join("")}</tr>`).join("");
  const color = metadata?.primaryColor || "#0f766e"; const reviewer = metadata?.reviewerName ? `<section class="signature"><strong>Reviewed and approved by:</strong> ${escape(metadata.reviewerName)}${metadata.approvalTimestamp ? ` · ${escape(metadata.approvalTimestamp)}` : ""}${metadata.reviewerSignatureUrl ? `<br/><img src="${escape(metadata.reviewerSignatureUrl)}" alt="Reviewer signature" style="max-height:46px;max-width:180px;object-fit:contain;margin-top:6px" />` : ""}${metadata.verificationCode ? `<br/><span>Verification code: <code>${escape(metadata.verificationCode)}</code></span>` : ""}${metadata.verificationUrl ? `<br/><span>Verify online: ${escape(metadata.verificationUrl)}</span>` : ""}${metadata.verificationQrDataUrl ? `<br/><img src="${escape(metadata.verificationQrDataUrl)}" alt="QR code for report verification" style="width:112px;height:112px;margin-top:8px" />` : ""}</section>` : ""; const logo = metadata?.logoUrl ? `<img src="${escape(metadata.logoUrl)}" alt="${escape(metadata.schoolName || "School logo")}" style="max-height:58px;max-width:150px;object-fit:contain" />` : ""; const schoolDetails = [metadata?.address, metadata?.email, metadata?.phone].filter(Boolean).map(escape).join(" · "); popup.document.write(`<!doctype html><html><head><title>${escape(title)}</title><style>@page{size:auto;margin:14mm}body{font-family:Arial,sans-serif;color:#173c34;padding:16px}header{display:flex;align-items:center;gap:16px;border-bottom:4px solid ${escape(color)};padding-bottom:12px;margin-bottom:18px}header h1{font-size:20px;margin:0;color:${escape(color)}}header p{font-size:11px;margin:4px 0 0;color:#475569}h2{font-size:17px;margin:0 0 14px}table{width:100%;border-collapse:collapse;font-size:11px}th,td{border:1px solid #cbd5e1;padding:6px;text-align:left;vertical-align:top}th{background:#e2e8f0}.signature{margin-top:28px;border-top:1px solid #94a3b8;padding-top:10px;font-size:11px;min-height:64px;color:#173c34}</style></head><body><header>${logo}<div><h1>${escape(metadata?.schoolName || "School portal")}</h1>${schoolDetails ? `<p>${schoolDetails}</p>` : ""}</div></header><h2>${escape(title)}</h2><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>${reviewer}<script>window.onload=()=>window.print();</script></body></html>`);
  popup.document.close(); popup.focus();
  return true;
}

export function printChart(containerId: string, title: string) {
  const container = document.getElementById(containerId);
  const svg = container?.querySelector("svg");
  if (!svg) return false;
  const popup = window.open("", "_blank", "noopener,noreferrer,width=900,height=650");
  if (!popup) return false;
  popup.document.write(`<!doctype html><title>${title}</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#173c34}svg{width:100%;height:auto;max-height:520px}</style><h1>${title}</h1>${new XMLSerializer().serializeToString(svg)}`);
  popup.document.close();
  popup.focus();
  popup.print();
  return true;
}
