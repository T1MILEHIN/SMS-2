import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import ExcelJS from "exceljs";

type RecordRow = {
  id: number;
  title: string;
  status: string;
  amountKobo?: number | null;
  createdAt: Date;
  payload?: unknown;
};
const payloadOf = (row: RecordRow) =>
  typeof row.payload === "object" && row.payload
    ? (row.payload as Record<string, unknown>)
    : {};
const money = (amountKobo: number) => `₦${(amountKobo / 100).toLocaleString()}`;
const escapeHtml = (value: unknown) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export default function FinanceInventorySummaryPanel({
  token,
  module,
}: {
  token: string;
  module: "finance" | "operations";
}) {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [exportPreviewOpen, setExportPreviewOpen] = useState(false);
  const [xlsxLogoWidth, setXlsxLogoWidth] = useState(110);
  const [pdfLogoWidth, setPdfLogoWidth] = useState(110);
  const [csvLogoWidth, setCsvLogoWidth] = useState(0);
  const [footerText, setFooterText] = useState("");
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [retryExport, setRetryExport] = useState<(() => void) | null>(null);
  const [previewZoom, setPreviewZoom] = useState(100);
  const finance = trpc.portal.listRecords.useQuery(
    { token, module: "finance", recordType: "Receipt", limit: 20 },
    { enabled: module === "finance" }
  );
  const invoices = trpc.portal.listRecords.useQuery(
    { token, module: "finance", recordType: "Invoice", limit: 20 },
    { enabled: module === "finance" }
  );
  const inventory = trpc.portal.listRecords.useQuery(
    { token, module: "operations", recordType: "InventoryAsset", limit: 100 },
    { enabled: module === "operations" }
  );
  const branding = trpc.portal.getSchoolBranding.useQuery(
    { token },
    { enabled: module === "finance" }
  );
  const exportSettings = trpc.portal.getFinanceExportSettings.useQuery(
    { token },
    { enabled: module === "finance" }
  );
  const saveExportSettings =
    trpc.portal.saveFinanceExportSettings.useMutation();
  useEffect(() => {
    if (exportSettings.data) {
      setXlsxLogoWidth(exportSettings.data.xlsxLogoWidth);
      setPdfLogoWidth(exportSettings.data.pdfLogoWidth);
      setCsvLogoWidth(exportSettings.data.csvLogoWidth);
      setFooterText(exportSettings.data.footerText);
    }
  }, [exportSettings.data]);
  const inRange = (row: RecordRow) => {
    const value = new Date(row.createdAt).getTime();
    const from = fromDate
      ? new Date(`${fromDate}T00:00:00`).getTime()
      : -Infinity;
    const to = toDate ? new Date(`${toDate}T23:59:59.999`).getTime() : Infinity;
    return value >= from && value <= to;
  };
  const receipts = useMemo(
    () => ((finance.data ?? []) as RecordRow[]).filter(inRange),
    [finance.data, fromDate, toDate]
  );
  const invoiceRows = useMemo(
    () => ((invoices.data ?? []) as RecordRow[]).filter(inRange),
    [invoices.data, fromDate, toDate]
  );
  const exportRows = receipts.map(row => ({
    Date: new Date(row.createdAt).toLocaleDateString(),
    Transaction: row.title,
    Status: row.status,
    Amount: Number(row.amountKobo ?? 0) / 100,
  }));
  const metadata = () => {
    const school = branding.data;
    return {
      name: school?.name ?? "School portal",
      address: school?.address ?? "",
      email: school?.email ?? "",
      phone: school?.phone ?? "",
      logoUrl: school?.logoUrl ?? "",
    };
  };
  const exportCsv = () => {
    setExportNotice(null);
    setRetryExport(null);
    setExportProgress(20);
    const school = metadata();
    const header = ["Date", "Transaction", "Status", "Amount"];
    const lines = [
      [school.name],
      [school.address, school.email, school.phone],
      [`Period: ${fromDate || "All dates"} to ${toDate || "All dates"}`],
      [
        footerText ||
          [school.address, school.email, school.phone]
            .filter(Boolean)
            .join(" · "),
      ],
      [],
      header,
      ...exportRows.map(row => [
        row.Date,
        row.Transaction,
        row.Status,
        row.Amount,
      ]),
    ]
      .map(row =>
        row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")
      )
      .join("\n");
    const blob = new Blob([lines], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finance-${fromDate || "all"}-${toDate || "all"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setExportProgress(100);
    setExportNotice("CSV export downloaded successfully.");
    window.setTimeout(() => setExportProgress(null), 900);
  };
  const exportXlsx = async () => {
    const school = metadata();
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet("Finance");
    sheet.mergeCells("A1:D1");
    sheet.getCell("A1").value = school.name;
    sheet.getCell("A1").font = {
      bold: true,
      size: 16,
      color: { argb: "0F766E" },
    };
    sheet.mergeCells("A2:D2");
    sheet.getCell("A2").value = [school.address, school.email, school.phone]
      .filter(Boolean)
      .join(" · ");
    sheet.mergeCells("A3:D3");
    sheet.getCell("A3").value =
      `Period: ${fromDate || "All dates"} to ${toDate || "All dates"}`;
    sheet.addRow([]);
    sheet.addRow(["Date", "Transaction", "Status", "Amount"]);
    exportRows.forEach(row =>
      sheet.addRow([row.Date, row.Transaction, row.Status, row.Amount])
    );
    sheet.addRow([]);
    const footerRow = sheet.addRow([
      footerText ||
        [school.address, school.email, school.phone]
          .filter(Boolean)
          .join(" · "),
    ]);
    sheet.mergeCells(`A${footerRow.number}:D${footerRow.number}`);
    footerRow.font = { italic: true, size: 10, color: { argb: "475569" } };
    sheet.getRow(5).font = { bold: true, color: { argb: "FFFFFF" } };
    sheet.getRow(5).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "0F766E" },
    };
    sheet.columns = [
      { width: 16 },
      { width: 36 },
      { width: 18 },
      { width: 16 },
    ];
    if (school.logoUrl) {
      try {
        const response = await fetch(school.logoUrl);
        const bytes = new Uint8Array(await response.arrayBuffer());
        let binary = "";
        bytes.forEach(byte => {
          binary += String.fromCharCode(byte);
        });
        const extension = school.logoUrl.toLowerCase().includes(".png")
          ? "png"
          : "jpeg";
        const imageId = workbook.addImage({
          base64: `data:image/${extension};base64,${btoa(binary)}`,
          extension,
        });
        sheet.addImage(imageId, {
          tl: { col: 3.1, row: 0.15 },
          ext: {
            width: xlsxLogoWidth,
            height: Math.max(30, Math.round(xlsxLogoWidth * 0.5)),
          },
        });
      } catch {
        setExportNotice(
          "The school logo could not be retrieved. The XLSX can be retried without leaving this screen."
        );
        setRetryExport(() => exportXlsx);
      }
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `finance-${fromDate || "all"}-${toDate || "all"}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
  };
  const exportPdf = () => {
    setExportNotice(null);
    setRetryExport(null);
    setExportProgress(20);
    const school = metadata();
    const popup = window.open("", "finance-export");
    if (!popup) {
      setExportProgress(null);
      setExportNotice(
        "The PDF print window was blocked. Allow popups for this portal, then retry."
      );
      setRetryExport(() => exportPdf);
      return;
    }
    setExportProgress(75);
    popup.document.write(
      `<html><head><title>${escapeHtml(school.name)} finance export</title><style>body{font-family:Arial;padding:28px;color:#172033}header{display:flex;align-items:center;gap:16px;border-bottom:3px solid #0f766e;padding-bottom:14px}header img{max-width:${pdfLogoWidth}px;max-height:${Math.max(30, Math.round(pdfLogoWidth * 0.6))}px;object-fit:contain}table{width:100%;border-collapse:collapse;margin-top:24px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#ecfdf5;color:#065f46}</style></head><body><header>${school.logoUrl ? `<img src="${escapeHtml(school.logoUrl)}" alt="School logo" />` : ""}<div><h1>${escapeHtml(school.name)} — Finance transactions</h1><p>${escapeHtml([school.address, school.email, school.phone].filter(Boolean).join(" · "))}</p><p>${escapeHtml(fromDate || "All dates")} to ${escapeHtml(toDate || "All dates")}</p></div></header><table><thead><tr><th>Date</th><th>Transaction</th><th>Status</th><th>Amount</th></tr></thead><tbody>${exportRows.map(row => `<tr><td>${escapeHtml(row.Date)}</td><td>${escapeHtml(row.Transaction)}</td><td>${escapeHtml(row.Status)}</td><td>₦${row.Amount.toLocaleString()}</td></tr>`).join("")}</tbody></table><footer style="margin-top:24px;border-top:1px solid #cbd5e1;padding-top:12px;font-size:12px;color:#475569">${escapeHtml(footerText || [school.address, school.email, school.phone].filter(Boolean).join(" · "))}</footer></body></html>`
    );
    popup.document.close();
    popup.focus();
    popup.print();
    setExportProgress(100);
    setExportNotice("PDF export opened successfully for printing.");
    window.setTimeout(() => setExportProgress(null), 900);
  };
  if (module === "finance") {
    const collected = receipts.reduce(
      (sum, row) => sum + Number(row.amountKobo ?? 0),
      0
    );
    const pending = invoiceRows
      .filter(row => !["paid", "settled", "reconciled"].includes(row.status))
      .reduce((sum, row) => sum + Number(row.amountKobo ?? 0), 0);
    return (
      <section
        className="mb-6 grid gap-4 md:grid-cols-3"
        aria-labelledby="finance-summary-title"
      >
        <h2 id="finance-summary-title" className="sr-only">
          Finance summary
        </h2>
        <div className="flex flex-wrap gap-2 md:col-span-3">
          {exportProgress !== null && (
            <div className="w-full" role="status" aria-live="polite">
              <div className="mb-1 flex justify-between text-xs font-semibold text-emerald-800">
                <span>Generating export…</span>
                <span>{exportProgress}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full bg-emerald-700 transition-[width]"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            </div>
          )}
          {exportNotice && (
            <div
              className="flex w-full items-center justify-between gap-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800"
              role="status"
            >
              <span>{exportNotice}</span>
              {retryExport && (
                <button
                  type="button"
                  className="rounded border border-emerald-300 px-2 py-1"
                  onClick={() => {
                    setRetryExport(null);
                    retryExport();
                  }}
                >
                  Retry
                </button>
              )}
            </div>
          )}
          <label className="text-xs font-bold text-slate-600">
            From
            <input
              type="date"
              value={fromDate}
              onChange={event => setFromDate(event.target.value)}
              className="ml-2 h-9 rounded-lg border border-slate-200 px-2 text-sm"
            />
          </label>
          <label className="text-xs font-bold text-slate-600">
            To
            <input
              type="date"
              value={toDate}
              onChange={event => setToDate(event.target.value)}
              className="ml-2 h-9 rounded-lg border border-slate-200 px-2 text-sm"
            />
          </label>
          <button
            type="button"
            className="text-xs font-bold text-emerald-700 underline"
            onClick={() => {
              setFromDate("");
              setToDate("");
            }}
          >
            Clear dates
          </button>
          <button
            type="button"
            disabled={!exportRows.length}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold"
            onClick={exportCsv}
          >
            CSV
          </button>
          <button
            type="button"
            disabled={!exportRows.length}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold"
            onClick={() => setExportPreviewOpen(true)}
          >
            Preview export
          </button>
          <button
            type="button"
            disabled={!exportRows.length}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold"
            onClick={() => void exportXlsx()}
          >
            XLSX
          </button>
          <button
            type="button"
            disabled={!exportRows.length}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-bold"
            onClick={exportPdf}
          >
            PDF / print
          </button>
        </div>
        <Dialog open={exportPreviewOpen} onOpenChange={setExportPreviewOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Finance export preview</DialogTitle>
              <DialogDescription>
                Review the logo size, school metadata, date range, and table
                layout before downloading.
              </DialogDescription>
            </DialogHeader>
            <div className="rounded-xl border bg-white p-5">
              <div className="flex items-center gap-4 border-b-2 border-emerald-700 pb-3">
                {branding.data?.logoUrl ? (
                  <img
                    src={branding.data.logoUrl}
                    alt="School logo preview"
                    style={{
                      width: `${pdfLogoWidth}px`,
                      maxWidth: "100%",
                      height: `${Math.max(30, Math.round(pdfLogoWidth * 0.6))}px`,
                      objectFit: "contain",
                    }}
                  />
                ) : (
                  <div className="flex h-16 w-24 items-center justify-center rounded bg-slate-100 text-xs text-slate-500">
                    No logo
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-black text-emerald-900">
                    {branding.data?.name ?? "School portal"}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {[
                      branding.data?.address,
                      branding.data?.email,
                      branding.data?.phone,
                    ]
                      .filter(Boolean)
                      .join(" · ") || "School contact metadata"}
                  </p>
                  <p className="text-xs text-slate-500">
                    {fromDate || "All dates"} to {toDate || "All dates"}
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-2 rounded-lg bg-slate-50 p-3 text-xs">
                <label className="flex items-center gap-2">
                  Preview zoom
                  <input
                    type="range"
                    min="80"
                    max="150"
                    step="5"
                    defaultValue="100"
                    onChange={event =>
                      setPreviewZoom(Number(event.target.value))
                    }
                  />
                </label>
                <label className="flex items-center gap-2">
                  XLSX/PDF logo width
                  <input
                    type="range"
                    min="0"
                    max="400"
                    value={pdfLogoWidth}
                    onChange={event => {
                      const value = Number(event.target.value);
                      setPdfLogoWidth(value);
                      setXlsxLogoWidth(value);
                    }}
                  />
                </label>
                <label className="flex items-center gap-2">
                  Custom export footer
                  <input
                    value={footerText}
                    onChange={event => setFooterText(event.target.value)}
                    maxLength={240}
                    placeholder="School address and contact information"
                    className="h-8 min-w-64 rounded border px-2"
                  />
                </label>
                <p>
                  Current logo width: {pdfLogoWidth}px. CSV logo header setting:{" "}
                  {csvLogoWidth || "not applicable"}.
                </p>
                <label className="flex items-center gap-2">
                  CSV header logo allowance
                  <input
                    type="range"
                    min="0"
                    max="400"
                    step="10"
                    value={csvLogoWidth}
                    onChange={event =>
                      setCsvLogoWidth(Number(event.target.value))
                    }
                  />
                </label>
              </div>
              <div
                className="mt-4 overflow-hidden rounded border"
                style={{
                  transform: `scale(${previewZoom / 100})`,
                  transformOrigin: "top left",
                }}
              >
                <table className="w-full text-left text-xs">
                  <thead className="bg-emerald-50">
                    <tr>
                      <th className="p-2">Date</th>
                      <th className="p-2">Transaction</th>
                      <th className="p-2">Status</th>
                      <th className="p-2">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exportRows.slice(0, 5).map(row => (
                      <tr
                        key={`${row.Date}-${row.Transaction}`}
                        className="border-t"
                      >
                        <td className="p-2">{row.Date}</td>
                        <td className="p-2">{row.Transaction}</td>
                        <td className="p-2">{row.Status}</td>
                        <td className="p-2">₦{row.Amount.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <DialogFooter>
              <button
                type="button"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-bold"
                onClick={() => setExportPreviewOpen(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="rounded-lg border border-emerald-200 px-3 py-2 text-sm font-bold"
                onClick={() =>
                  saveExportSettings.mutate({
                    token,
                    xlsxLogoWidth,
                    pdfLogoWidth,
                    csvLogoWidth,
                    footerText,
                  })
                }
              >
                Save logo limits
              </button>
              <button
                type="button"
                className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white"
                onClick={() => {
                  setExportPreviewOpen(false);
                  void exportXlsx();
                }}
              >
                Download XLSX
              </button>
              <button
                type="button"
                className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white"
                onClick={() => {
                  setExportPreviewOpen(false);
                  exportPdf();
                }}
              >
                Print PDF
              </button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
        <Card className="border-0 bg-emerald-50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm text-emerald-900">
              Collected recently
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-black text-emerald-950">
              {money(collected)}
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              {receipts.length} receipt records in range
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-amber-50 shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm text-amber-900">
              Pending invoice value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-black text-amber-950">
              {money(pending)}
            </p>
            <p className="mt-1 text-xs text-amber-800">
              Based on invoice records in range
            </p>
          </CardContent>
        </Card>
        <Card className="border-0 bg-white shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm">Recent transactions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {receipts.slice(0, 3).map(row => (
              <div key={row.id} className="flex justify-between gap-3 text-xs">
                <span className="truncate">{row.title}</span>
                <strong>{money(Number(row.amountKobo ?? 0))}</strong>
              </div>
            ))}
            {!receipts.length && (
              <p className="text-sm text-slate-500">
                No receipts in the selected range.
              </p>
            )}
          </CardContent>
        </Card>
      </section>
    );
  }
  const items = (inventory.data ?? []) as RecordRow[];
  const lowStock = items.filter(row => {
    const payload = payloadOf(row);
    const quantity = Number(payload.quantity ?? 0);
    const threshold = Number(
      payload.minimum_stock ??
        payload.reorderLevel ??
        payload.minimumStock ??
        payload.lowStockThreshold ??
        5
    );
    return quantity <= threshold;
  });
  return (
    <section
      className="mb-6 grid gap-4 md:grid-cols-3"
      aria-labelledby="inventory-summary-title"
    >
      <h2 id="inventory-summary-title" className="sr-only">
        Inventory summary
      </h2>
      <Card
        className={`border-0 shadow-sm ${lowStock.length ? "bg-rose-50" : "bg-emerald-50"}`}
      >
        <CardHeader>
          <CardTitle className="text-sm">Low-stock alerts</CardTitle>
        </CardHeader>
        <CardContent>
          <p
            className={`text-2xl font-black ${lowStock.length ? "text-rose-900" : "text-emerald-900"}`}
          >
            {lowStock.length}
          </p>
          <p className="mt-1 text-xs">
            Items at or below their configured threshold
          </p>
        </CardContent>
      </Card>
      <Card className="border-0 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm">Tracked assets</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-2xl font-black">{items.length}</p>
          <p className="mt-1 text-xs text-slate-500">
            Latest school inventory records
          </p>
        </CardContent>
      </Card>
      <Card className="border-0 bg-white shadow-sm">
        <CardHeader>
          <CardTitle className="text-sm">Recent inventory activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {items.slice(0, 3).map(row => {
            const payload = payloadOf(row);
            return (
              <div key={row.id} className="flex justify-between gap-3 text-xs">
                <span className="truncate">{row.title}</span>
                <strong>{String(payload.quantity ?? "—")}</strong>
              </div>
            );
          })}
          {!items.length && (
            <p className="text-sm text-slate-500">No inventory records.</p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
