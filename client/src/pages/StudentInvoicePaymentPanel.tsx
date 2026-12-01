import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import * as XLSX from "xlsx";

const money = (kobo: number) =>
  `₦${(kobo / 100).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`;

function openPrintDocument(title: string, body: string) {
  const popup = window.open("", "_blank", "noopener,noreferrer");
  if (!popup) return;
  popup.document.write(
    `<html><head><title>${title}</title><style>body{font-family:Arial,sans-serif;padding:32px;color:#172033}header{display:flex;align-items:center;gap:16px;border-bottom:3px solid #155e75;padding-bottom:18px;margin-bottom:24px}header img{width:64px;height:64px;object-fit:contain}h1{color:#155e75;margin:0;font-size:22px}table{border-collapse:collapse;width:100%;margin-top:18px}th,td{border:1px solid #d9e2e8;padding:9px;text-align:left}th{background:#eef6f7}small{color:#64748b}</style></head><body>${body}<script>window.print();</script></body></html>`
  );
  popup.document.close();
}

function FinanceHistorySkeleton({ columns = 7 }: { columns?: number }) {
  return (
    <div
      className="mt-5 overflow-hidden rounded-2xl border border-slate-100"
      aria-label="Loading finance history"
      aria-busy="true"
    >
      <div className="sr-only">Loading finance history…</div>
      <table className="w-full">
        <tbody>
          {Array.from({ length: 5 }, (_, row) => (
            <tr key={row} className="animate-pulse border-b border-slate-50">
              {Array.from({ length: columns }, (_, column) => (
                <td key={column} className="p-3">
                  <div className="h-4 rounded bg-slate-100" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function StudentInvoicePaymentPanel() {
  const { token, user, school } = usePortalSession();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const students = trpc.portal.listSchoolStudents.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && isAdmin) }
  );
  const [studentUserId, setStudentUserId] = useState("");
  const [description, setDescription] = useState("School fees");
  const [amount, setAmount] = useState("");
  const [dueAt, setDueAt] = useState("");
  const [paymentRefs, setPaymentRefs] = useState<Record<number, string>>({});
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [channel, setChannel] = useState("");
  const [status, setStatus] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [exportProgress, setExportProgress] = useState<number | null>(null);
  const [receiptVerifyNumber, setReceiptVerifyNumber] = useState("");
  const [invoicePage, setInvoicePage] = useState(0);
  const [receiptPage, setReceiptPage] = useState(0);
  const pageSize = 25;
  const selectedStudentId = Number(studentUserId) || undefined;
  const invoices = trpc.portal.listStudentInvoices.useQuery(
    {
      token: token ?? "",
      studentUserId: isAdmin ? selectedStudentId : undefined,
      limit: pageSize,
      offset: invoicePage * pageSize,
    },
    { enabled: Boolean(token) }
  );
  const receipts = trpc.portal.listStudentReceipts.useQuery(
    {
      token: token ?? "",
      studentUserId: isAdmin ? selectedStudentId : undefined,
      dateStart: dateStart || undefined,
      dateEnd: dateEnd || undefined,
      channel: channel || undefined,
      status: status || undefined,
      transactionType: transactionType || undefined,
      limit: pageSize,
      offset: receiptPage * pageSize,
    },
    { enabled: Boolean(token) }
  );
  const summary = trpc.portal.financeSummary.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && isAdmin) }
  );
  const historyCounts = trpc.portal.financeHistoryCounts.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token && isAdmin) }
  );
  const exportRows = trpc.portal.reconciliationExportRows.useQuery(
    {
      token: token ?? "",
      dateStart: dateStart || undefined,
      dateEnd: dateEnd || undefined,
      channel: channel || undefined,
      status: status || undefined,
      transactionType: transactionType || undefined,
    },
    { enabled: false }
  );
  const verifyReceipt = trpc.portal.verifyReceipt.useQuery(
    { receiptNumber: receiptVerifyNumber.trim() },
    { enabled: receiptVerifyNumber.trim().length >= 6 }
  );
  const createInvoice = trpc.portal.createInvoice.useMutation({
    onSuccess: () => {
      void invoices.refetch();
      setAmount("");
    },
  });
  const issueReceipt = trpc.portal.issueReceipt.useMutation({
    onSuccess: () => {
      void invoices.refetch();
      void receipts.refetch();
      void summary.refetch();
    },
  });
  const reconcile = trpc.portal.reconcileInvoice.useMutation({
    onSuccess: () => {
      void invoices.refetch();
      void receipts.refetch();
      void summary.refetch();
    },
  });
  const exportReconciliation = async (format: "xlsx" | "pdf") => {
    setExportProgress(10);
    const progressTimer = window.setInterval(
      () =>
        setExportProgress(value =>
          value === null ? 10 : Math.min(90, value + 20)
        ),
      220
    );
    try {
      const result = await exportRows.refetch();
      setExportProgress(75);
      const rows = result.data ?? [];
      if (format === "xlsx") {
        const sheet = XLSX.utils.json_to_sheet(
          rows.map(row => ({
            "Receipt number": row.receiptNumber,
            Student: row.studentName,
            Payment: row.title,
            Amount: money(row.amountKobo),
            Channel: row.channel,
            Reference: row.paymentReference,
            Status: row.status,
            Date: new Date(row.createdAt).toLocaleString("en-NG"),
          }))
        );
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, sheet, "Reconciliation");
        XLSX.writeFile(
          workbook,
          `reconciliation-${new Date().toISOString().slice(0, 10)}.xlsx`
        );
      } else {
        openPrintDocument(
          "Payment reconciliation",
          `<h2>Payment reconciliation</h2><p>Generated ${new Date().toLocaleString("en-NG")}</p><table><thead><tr><th>Receipt</th><th>Student</th><th>Amount</th><th>Channel</th><th>Status</th><th>Date</th></tr></thead><tbody>${rows.map(row => `<tr><td>${row.receiptNumber}</td><td>${row.studentName}</td><td>${money(row.amountKobo)}</td><td>${row.channel}</td><td>${row.status}</td><td>${new Date(row.createdAt).toLocaleString("en-NG")}</td></tr>`).join("")}</tbody></table>`
        );
      }
    } finally {
      window.clearInterval(progressTimer);
      setExportProgress(100);
      window.setTimeout(() => setExportProgress(null), 700);
    }
  };
  const printStatement = () => {
    const rows = invoices.data ?? [];
    openPrintDocument(
      "Student fee statement",
      `<header>${school?.logoUrl ? `<img src="${school.logoUrl}" alt="School logo" />` : ""}<div><h1>${school?.name ?? "School fee statement"}</h1><small>${school?.address ?? ""} · ${school?.email ?? ""} · ${school?.phone ?? ""}</small></div></header><h2>Student fee statement</h2><p>Generated ${new Date().toLocaleDateString("en-NG")}</p><table><thead><tr><th>Student</th><th>Invoice</th><th>Reference</th><th>Amount</th><th>Status</th></tr></thead><tbody>${rows.map(invoice => `<tr><td>${invoice.studentName}</td><td>${invoice.description}</td><td>${invoice.reference}</td><td>${money(invoice.amountKobo)}</td><td>${invoice.status}</td></tr>`).join("")}</tbody></table>`
    );
  };
  const downloadReceipt = (receipt: {
    id: number;
    studentName: string;
    title: string;
    amountKobo: number;
    channel: string;
    paymentReference: string;
    receiptNumber: string;
    createdAt: Date;
  }) => {
    openPrintDocument(
      "Payment receipt",
      `<header>${school?.logoUrl ? `<img src="${school.logoUrl}" alt="School logo" />` : ""}<div><h1>${school?.name ?? "School payment receipt"}</h1><small>${school?.address ?? ""} · ${school?.email ?? ""} · ${school?.phone ?? ""}</small></div></header><h2>Payment receipt</h2><table><tbody><tr><th>Student</th><td>${receipt.studentName}</td></tr><tr><th>Payment</th><td>${receipt.title}</td></tr><tr><th>Amount</th><td>${money(receipt.amountKobo)}</td></tr><tr><th>Channel</th><td>${receipt.channel}</td></tr><tr><th>Receipt number</th><td>${receipt.receiptNumber}</td></tr><tr><th>Reference</th><td>${receipt.paymentReference || `Receipt ${receipt.id}`}</td></tr><tr><th>Date</th><td>${new Date(receipt.createdAt).toLocaleString("en-NG")}</td></tr></tbody></table>`
    );
  };
  return (
    <section
      className="rounded-[24px] border border-slate-100 bg-white p-5 shadow-sm sm:p-6"
      aria-labelledby="student-invoice-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--school-primary)]">
            Finance workspace
          </p>
          <h2
            id="student-invoice-title"
            className="mt-2 text-2xl font-black text-slate-900"
          >
            Student fees, invoices & payments
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600">
            Generate invoices, reconcile online payments, and keep a printable
            payment trail for every student.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={printStatement}
            disabled={!invoices.data?.length}
          >
            Download statement PDF
          </Button>
          <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-black text-amber-700">
            {invoices.data?.length ?? 0} invoices
          </span>
        </div>
      </div>
      {isAdmin && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-emerald-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
              Collected
            </p>
            <p className="mt-1 text-xl font-black text-emerald-950">
              {money(summary.data?.collectedKobo ?? 0)}
            </p>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-amber-700">
              Pending
            </p>
            <p className="mt-1 text-xl font-black text-amber-950">
              {money(summary.data?.pendingKobo ?? 0)}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-100 p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
              Invoices
            </p>
            <p className="mt-1 text-xl font-black text-slate-950">
              {summary.data?.invoiceCount ?? 0}
            </p>
          </div>
        </div>
      )}
      {isAdmin && (
        <div className="mt-5 rounded-2xl bg-slate-50 p-4">
          <p className="font-black text-slate-900">Generate invoice</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label className="text-xs font-bold text-slate-600 lg:col-span-2">
              Student
              <select
                value={studentUserId}
                onChange={event => setStudentUserId(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              >
                <option value="">Select an active student</option>
                {students.data?.map(student => (
                  <option key={student.id} value={student.id}>
                    {student.name} · ID {student.id}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Description
              <input
                value={description}
                onChange={event => setDescription(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Amount (₦)
              <input
                inputMode="decimal"
                value={amount}
                onChange={event => setAmount(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
                placeholder="150000"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Due date
              <input
                type="date"
                value={dueAt}
                onChange={event => setDueAt(event.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              />
            </label>
          </div>
          <Button
            className="mt-3 rounded-xl bg-[var(--school-primary)]"
            disabled={
              !studentUserId ||
              !description.trim() ||
              !(Number(amount) > 0) ||
              createInvoice.isPending
            }
            onClick={() =>
              createInvoice.mutate({
                token: token ?? "",
                studentUserId: Number(studentUserId),
                description: description.trim(),
                amountKobo: Math.round(Number(amount) * 100),
                dueAt: dueAt ? new Date(`${dueAt}T23:59:59`) : undefined,
              })
            }
          >
            {createInvoice.isPending ? "Generating…" : "Generate invoice"}
          </Button>
          {createInvoice.error && (
            <p className="mt-2 text-sm text-red-700" role="alert">
              {createInvoice.error.message}
            </p>
          )}
          {createInvoice.data && (
            <p
              className="mt-2 text-sm font-semibold text-emerald-700"
              role="status"
            >
              Invoice {createInvoice.data.reference} generated for{" "}
              {createInvoice.data.studentName}.
            </p>
          )}
        </div>
      )}
      {!isAdmin && (
        <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          Your school’s invoices, receipts, and balances appear below.
        </p>
      )}
      {invoices.isLoading ? (
        <FinanceHistorySkeleton columns={isAdmin ? 7 : 5} />
      ) : invoices.error ? (
        <p className="mt-5 text-sm text-red-700" role="alert">
          {invoices.error.message}
        </p>
      ) : invoices.data?.length ? (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full min-w-[880px] text-left text-sm">
            <caption className="sr-only">Student invoices and payments</caption>
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="p-3">Student</th>
                <th className="p-3">Invoice</th>
                <th className="p-3">Reference</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Status</th>
                {isAdmin && (
                  <>
                    <th className="p-3">Online reference</th>
                    <th className="p-3">Actions</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {invoices.data.map(invoice => (
                <tr
                  key={invoice.id}
                  className="border-b border-slate-50 last:border-0"
                >
                  <td className="p-3 font-bold text-slate-800">
                    {invoice.studentName ||
                      `Student ${invoice.studentUserId ?? ""}`}
                  </td>
                  <td className="p-3">{invoice.description}</td>
                  <td className="p-3 font-mono text-xs">{invoice.reference}</td>
                  <td className="p-3 font-black">
                    {money(invoice.amountKobo)}
                  </td>
                  <td className="p-3">
                    <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-black uppercase">
                      {invoice.status}
                    </span>
                  </td>
                  {isAdmin && (
                    <>
                      <td className="p-3">
                        <input
                          value={paymentRefs[invoice.id] ?? ""}
                          onChange={event =>
                            setPaymentRefs(current => ({
                              ...current,
                              [invoice.id]: event.target.value,
                            }))
                          }
                          className="h-9 rounded-lg border border-slate-200 px-2 text-xs"
                          placeholder="Provider reference"
                        />
                      </td>
                      <td className="flex flex-wrap gap-2 p-3">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={
                            invoice.status === "paid" || issueReceipt.isPending
                          }
                          onClick={() =>
                            issueReceipt.mutate({
                              token: token ?? "",
                              invoiceId: invoice.id,
                              amountKobo: invoice.amountKobo,
                              channel: "manual",
                            })
                          }
                        >
                          Manual payment
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={
                            !paymentRefs[invoice.id]?.trim() ||
                            reconcile.isPending
                          }
                          onClick={() =>
                            reconcile.mutate({
                              token: token ?? "",
                              invoiceId: invoice.id,
                              amountKobo: invoice.amountKobo,
                              paymentReference: paymentRefs[invoice.id].trim(),
                              matched: true,
                            })
                          }
                        >
                          Reconcile online
                        </Button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
          No invoices are available for this student view yet.
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Invoice page {invoicePage + 1} of{" "}
          {Math.max(
            1,
            Math.ceil(
              (historyCounts.data?.invoiceCount ?? invoices.data?.length ?? 0) /
                pageSize
            )
          )}
        </span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={invoicePage === 0 || invoices.isFetching}
            onClick={() => setInvoicePage(page => Math.max(0, page - 1))}
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={invoices.data?.length !== pageSize || invoices.isFetching}
            onClick={() => setInvoicePage(page => page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
      {isAdmin && (
        <div className="mt-5 rounded-2xl border border-slate-100 bg-white p-4">
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-xs font-bold text-slate-600">
              From
              <input
                type="date"
                value={dateStart}
                onChange={event => {
                  setDateStart(event.target.value);
                  setReceiptPage(0);
                }}
                className="mt-1 block h-9 rounded-lg border border-slate-200 px-2 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              To
              <input
                type="date"
                value={dateEnd}
                onChange={event => {
                  setDateEnd(event.target.value);
                  setReceiptPage(0);
                }}
                className="mt-1 block h-9 rounded-lg border border-slate-200 px-2 text-sm"
              />
            </label>
            <label className="text-xs font-bold text-slate-600">
              Channel
              <select
                value={channel}
                onChange={event => {
                  setChannel(event.target.value);
                  setReceiptPage(0);
                }}
                className="mt-1 block h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              >
                <option value="">All channels</option>
                <option value="online">Online</option>
                <option value="manual">Manual</option>
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Status
              <select
                value={status}
                onChange={event => {
                  setStatus(event.target.value);
                  setReceiptPage(0);
                }}
                className="mt-1 block h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              >
                <option value="">All statuses</option>
                <option value="issued">Issued</option>
                <option value="paid">Paid</option>
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Transaction type
              <select
                value={transactionType}
                onChange={event => {
                  setTransactionType(event.target.value);
                  setReceiptPage(0);
                }}
                className="mt-1 block h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              >
                <option value="">All types</option>
                <option value="manual">Manual</option>
                <option value="online">Online</option>
              </select>
            </label>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDateStart("");
                setDateEnd("");
                setChannel("");
                setStatus("");
                setTransactionType("");
                setReceiptPage(0);
              }}
            >
              Clear filters
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={exportRows.isFetching}
              onClick={() => void exportReconciliation("xlsx")}
            >
              {exportRows.isFetching ? "Preparing…" : "Export XLSX"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={exportRows.isFetching}
              onClick={() => void exportReconciliation("pdf")}
            >
              Export PDF
            </Button>
          </div>
        </div>
      )}
      {exportProgress !== null && (
        <div
          className="mt-3 rounded-xl bg-emerald-50 p-3"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between text-xs font-bold text-emerald-800">
            <span>Preparing reconciliation export…</span>
            <span>{exportProgress}%</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-emerald-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-[width] duration-200"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>
          Receipt page {receiptPage + 1} of{" "}
          {Math.max(
            1,
            Math.ceil(
              (historyCounts.data?.receiptCount ?? receipts.data?.length ?? 0) /
                pageSize
            )
          )}
        </span>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={receiptPage === 0 || receipts.isFetching}
            onClick={() => setReceiptPage(page => Math.max(0, page - 1))}
          >
            Previous
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={receipts.data?.length !== pageSize || receipts.isFetching}
            onClick={() => setReceiptPage(page => page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
      <div className="mt-5 rounded-2xl border border-slate-100 bg-slate-50 p-4">
        <div className="flex flex-wrap items-end gap-3">
          <label className="text-xs font-bold text-slate-600">
            Verify receipt number
            <input
              value={receiptVerifyNumber}
              onChange={event => setReceiptVerifyNumber(event.target.value)}
              className="mt-1 block h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm"
              placeholder="RCT-20260822-00000001"
            />
          </label>
          {receiptVerifyNumber.trim().length >= 6 && (
            <p
              className={`text-sm font-bold ${verifyReceipt.data?.valid ? "text-emerald-700" : "text-red-700"}`}
              role="status"
            >
              {verifyReceipt.isFetching
                ? "Checking…"
                : verifyReceipt.data?.valid
                  ? `Verified · ${verifyReceipt.data.schoolName} · ${money(verifyReceipt.data.amountKobo ?? 0)}`
                  : "Receipt number not found"}
            </p>
          )}
        </div>
      </div>
      {(issueReceipt.error || reconcile.error) && (
        <p className="mt-3 text-sm text-red-700" role="alert">
          {issueReceipt.error?.message ?? reconcile.error?.message}
        </p>
      )}
      <div className="mt-7 border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-black text-slate-900">Receipt history</p>
            <p className="text-xs text-slate-500">
              Past payments for the selected student or linked family.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">
            {receipts.data?.length ?? 0} receipts
          </span>
        </div>
        {receipts.isLoading ? (
          <FinanceHistorySkeleton columns={7} />
        ) : receipts.data?.length ? (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="p-3">Student</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Channel</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Receipt number</th>
                  <th className="p-3">Receipt</th>
                </tr>
              </thead>
              <tbody>
                {receipts.data.map(receipt => (
                  <tr key={receipt.id} className="border-t border-slate-50">
                    <td className="p-3 font-bold">{receipt.studentName}</td>
                    <td className="p-3">{receipt.title}</td>
                    <td className="p-3 font-black">
                      {money(receipt.amountKobo)}
                    </td>
                    <td className="p-3">{receipt.channel}</td>
                    <td className="p-3">
                      {new Date(receipt.createdAt).toLocaleDateString("en-NG")}
                    </td>
                    <td className="p-3 font-mono text-xs">
                      {receipt.receiptNumber}
                    </td>
                    <td className="p-3">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => downloadReceipt(receipt)}
                      >
                        Download PDF
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 text-sm text-slate-500">
            No payments have been recorded yet.
          </p>
        )}
      </div>
    </section>
  );
}
