import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";

type FeatureType =
  | "CBTAntiMalpracticeEvent"
  | "EntranceExamSchedule"
  | "ELearningMaterial"
  | "FeeReminderDelivery"
  | "InventoryAsset";
type Status =
  | "open"
  | "investigating"
  | "resolved"
  | "dismissed"
  | "queued"
  | "sent"
  | "failed"
  | "retrying";
const config: Record<
  FeatureType,
  {
    module: string;
    label: string;
    fields: string[];
    audience: "school" | "student" | "parent";
  }
> = {
  CBTAntiMalpracticeEvent: {
    module: "approvals",
    label: "CBT integrity event",
    fields: ["Exam/session", "Event type", "Evidence or reviewer notes"],
    audience: "school",
  },
  EntranceExamSchedule: {
    module: "approvals",
    label: "Entrance examination",
    fields: ["Exam date", "Venue", "Candidate group", "Instructions"],
    audience: "school",
  },
  ELearningMaterial: {
    module: "work",
    label: "Learning material",
    fields: ["Subject", "Class level", "Term", "Resource description"],
    audience: "student",
  },
  FeeReminderDelivery: {
    module: "finance",
    label: "Fee reminder",
    fields: ["Channel", "Due date", "Delivery note"],
    audience: "parent",
  },
  InventoryAsset: {
    module: "operations",
    label: "Inventory asset",
    fields: [
      "Category",
      "Quantity",
      "Minimum stock",
      "Location",
      "Issue/return notes",
    ],
    audience: "school",
  },
};

export default function OperationalFeaturePanel({
  token,
  recordType,
}: {
  token: string;
  recordType: FeatureType;
}) {
  const setup = config[recordType];
  const [title, setTitle] = useState("");
  const [values, setValues] = useState<string[]>(setup.fields.map(() => ""));
  const [selectedPersonId, setSelectedPersonId] = useState("");
  const [directoryQuery, setDirectoryQuery] = useState("");
  const [uploadingRecordId, setUploadingRecordId] = useState<number | null>(
    null
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedScheduleId, setSelectedScheduleId] = useState("");
  const [resultCandidateId, setResultCandidateId] = useState("");
  const [resultCandidateSource, setResultCandidateSource] = useState<
    "student" | "application"
  >("student");
  const [resultAttendance, setResultAttendance] = useState<
    "present" | "absent" | "excused"
  >("present");
  const [resultScore, setResultScore] = useState("");
  const [resultRemarks, setResultRemarks] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [minimumScore, setMinimumScore] = useState("50");
  const [waitlistScore, setWaitlistScore] = useState("40");
  const [feeProvider, setFeeProvider] = useState("");
  const [feeEndpoint, setFeeEndpoint] = useState("");
  const [feeSenderId, setFeeSenderId] = useState("");
  const [feeCredentialReference, setFeeCredentialReference] = useState("");
  const [editingInventoryId, setEditingInventoryId] = useState<number | null>(
    null
  );
  const [editingInventoryThreshold, setEditingInventoryThreshold] =
    useState("0");
  const [selectedInventoryIds, setSelectedInventoryIds] = useState<number[]>(
    []
  );
  const [bulkInventoryThreshold, setBulkInventoryThreshold] = useState("5");
  const [inventorySearch, setInventorySearch] = useState("");
  const [inventoryCategory, setInventoryCategory] = useState("all");
  const [bulkPreviewOpen, setBulkPreviewOpen] = useState(false);
  const [inventoryStockStatus, setInventoryStockStatus] = useState("all");
  const [historyFromDate, setHistoryFromDate] = useState("");
  const [historyToDate, setHistoryToDate] = useState("");
  const [historyActorUserId, setHistoryActorUserId] = useState("all");
  const [historyExportProgress, setHistoryExportProgress] = useState<
    number | null
  >(null);
  const [historyPage, setHistoryPage] = useState(1);
  const [undoInventoryUpdates, setUndoInventoryUpdates] = useState<Array<{
    recordId: number;
    minimumStock: number;
  }> | null>(null);
  const [uploadCancelled, setUploadCancelled] = useState(false);
  const uploadCancelledRef = useRef(false);
  const [schoolLogoUrl, setSchoolLogoUrl] = useState<string | null>(null);
  const [uploadStartedAt, setUploadStartedAt] = useState<number | null>(null);
  const [uploadEtaSeconds, setUploadEtaSeconds] = useState<number | null>(null);
  const records = trpc.portal.listRecords.useQuery({
    token,
    module: setup.module,
    recordType,
    limit: 50,
  });
  const thresholdHistory = trpc.portal.listInventoryThresholdHistory.useQuery(
    {
      token,
      page: historyPage,
      pageSize: 25,
      actorUserId:
        historyActorUserId !== "all" ? Number(historyActorUserId) : undefined,
      fromDate: historyFromDate
        ? new Date(`${historyFromDate}T00:00:00`)
        : undefined,
      toDate: historyToDate
        ? new Date(`${historyToDate}T23:59:59.999`)
        : undefined,
    },
    { enabled: recordType === "InventoryAsset" }
  );
  const directory = trpc.portal.listOperationalDirectory.useQuery(
    { token, query: directoryQuery },
    { enabled: recordType === "InventoryAsset" }
  );
  const entranceCandidates = trpc.portal.listEntranceExamCandidates.useQuery(
    { token, query: directoryQuery },
    { enabled: recordType === "EntranceExamSchedule" }
  );
  const candidateResults = trpc.portal.listRecords.useQuery(
    {
      token,
      module: "approvals",
      recordType: "EntranceExamCandidateResult",
      limit: 100,
    },
    { enabled: recordType === "EntranceExamSchedule" }
  );
  const admissionRules = trpc.portal.getAdmissionDecisionRules.useQuery(
    { token },
    { enabled: recordType === "EntranceExamSchedule" }
  );
  const feeConfig = trpc.portal.getFeeDeliveryConfig.useQuery(
    { token },
    { enabled: recordType === "FeeReminderDelivery" }
  );
  const schoolBranding = trpc.portal.getSchoolBranding.useQuery(
    { token },
    { enabled: recordType === "EntranceExamSchedule" }
  );
  const create = trpc.portal.createRecord.useMutation({
    onSuccess: () => {
      setTitle("");
      setValues(setup.fields.map(() => ""));
      setSelectedPersonId("");
      setNotice("Saved successfully.");
      void records.refetch();
    },
  });
  const transition = trpc.portal.transitionOperationalRecord.useMutation({
    onSuccess: () => {
      setNotice("Status updated and audit event recorded.");
      void records.refetch();
    },
  });
  const uploadChunk = trpc.portal.uploadOperationalChunk.useMutation({});
  const saveEntranceResult =
    trpc.portal.saveEntranceExamCandidateResult.useMutation({
      onSuccess: () => {
        setNotice("Candidate attendance and score saved.");
        setResultScore("");
        setResultRemarks("");
        void candidateResults.refetch();
      },
    });
  const saveDecisionRules = trpc.portal.saveAdmissionDecisionRules.useMutation({
    onSuccess: () => setNotice("Admission decision rules saved."),
  });
  const saveFeeConfig = trpc.portal.saveFeeDeliveryConfig.useMutation({
    onSuccess: () =>
      setNotice(
        "Fee-provider configuration saved. Raw credentials remain outside school records."
      ),
  });
  const uploadSchoolLogo = trpc.portal.uploadSchoolLogo.useMutation({
    onSuccess: result => {
      setSchoolLogoUrl(result.url);
      setNotice("Entrance-report school logo updated.");
      void schoolBranding.refetch();
    },
  });
  const applyDecision = trpc.portal.applyAdmissionDecision.useMutation({
    onSuccess: result => {
      setNotice(`Admission decision applied: ${result.decision}.`);
      void candidateResults.refetch();
    },
  });
  const updateInventoryMinimumStock =
    trpc.portal.updateInventoryMinimumStock.useMutation({
      onSuccess: result => {
        setNotice(`Minimum stock updated to ${result.minimumStock}.`);
        setEditingInventoryId(null);
        void records.refetch();
      },
    });
  const bulkUpdateInventoryMinimumStock =
    trpc.portal.bulkUpdateInventoryMinimumStock.useMutation({
      onSuccess: result => {
        setNotice(`${result.updated} inventory thresholds updated.`);
        setSelectedInventoryIds([]);
        void records.refetch();
      },
    });
  useEffect(() => {
    setTitle("");
    setValues(setup.fields.map(() => ""));
    setSelectedPersonId("");
    setNotice(null);
  }, [recordType, setup.fields]);
  useEffect(() => {
    if (admissionRules.data) {
      setMinimumScore(String(admissionRules.data.minimumScore));
      setWaitlistScore(String(admissionRules.data.waitlistScore));
    }
  }, [admissionRules.data]);
  useEffect(() => {
    if (feeConfig.data) {
      setFeeProvider(feeConfig.data.provider);
      setFeeEndpoint(feeConfig.data.endpoint);
      setFeeSenderId(feeConfig.data.senderId);
      setFeeCredentialReference(feeConfig.data.credentialReference);
    }
  }, [feeConfig.data]);
  useEffect(() => {
    if (schoolBranding.data) setSchoolLogoUrl(schoolBranding.data.logoUrl);
  }, [schoolBranding.data]);
  const setValue = (index: number, value: string) =>
    setValues(current =>
      current.map((item, position) => (position === index ? value : item))
    );
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) return;
    const payload: Record<string, unknown> = Object.fromEntries(
      setup.fields.map((field, index) => [
        field.toLowerCase().replaceAll(/[^a-z0-9]+/g, "_"),
        values[index],
      ])
    );
    if (selectedPersonId) payload.relatedPersonId = Number(selectedPersonId);
    create.mutate({
      token,
      module: setup.module,
      recordType,
      title: title.trim(),
      status:
        recordType === "CBTAntiMalpracticeEvent"
          ? "open"
          : recordType === "FeeReminderDelivery"
            ? "queued"
            : "draft",
      audience: setup.audience,
      relatedUserId: selectedPersonId ? Number(selectedPersonId) : undefined,
      dueAt:
        recordType === "EntranceExamSchedule" && values[0]
          ? new Date(values[0]).getTime()
          : recordType === "FeeReminderDelivery" && values[1]
            ? new Date(values[1]).getTime()
            : undefined,
      payload,
    });
  };
  const upload = async (recordId: number, file: File) => {
    const startedAt = Date.now();
    setUploadStartedAt(startedAt);
    uploadCancelledRef.current = false;
    const allowed = new Set([
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "audio/mpeg",
    ]);
    const maxBytes =
      recordType === "ELearningMaterial" ? 250 * 1024 * 1024 : 10 * 1024 * 1024;
    if (!allowed.has(file.type)) {
      setNotice("Unsupported file type. Use PDF, JPG, PNG, WEBP, MP4, or MP3.");
      return;
    }
    if (file.size > maxBytes) {
      setNotice(
        `This file exceeds the ${recordType === "ELearningMaterial" ? "250 MB" : "10 MB"} limit.`
      );
      return;
    }
    setUploadingRecordId(recordId);
    setUploadCancelled(false);
    uploadCancelledRef.current = false;
    const key = `portal-upload:${recordId}:${file.name}:${file.size}:${file.lastModified}`;
    const saved = localStorage.getItem(key);
    const session = saved
      ? (JSON.parse(saved) as { sessionId: string; nextChunk: number })
      : {
          sessionId: crypto.randomUUID().replaceAll("-", "").slice(0, 32),
          nextChunk: 0,
        };
    const chunkSize = 512 * 1024;
    const totalChunks = Math.ceil(file.size / chunkSize);
    const readChunk = (blob: Blob) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ""));
        reader.onerror = () => reject(new Error("The file could not be read."));
        reader.readAsDataURL(blob);
      });
    try {
      for (let index = session.nextChunk; index < totalChunks; index += 1) {
        if (uploadCancelledRef.current) {
          localStorage.setItem(
            key,
            JSON.stringify({ ...session, nextChunk: index })
          );
          setUploadingRecordId(null);
          setUploadEtaSeconds(null);
          setNotice("Upload paused. Choose the same file again to resume.");
          return;
        }
        const chunkBase64 = await readChunk(
          file.slice(
            index * chunkSize,
            Math.min(file.size, (index + 1) * chunkSize)
          )
        );
        await uploadChunk.mutateAsync({
          token,
          recordId,
          sessionId: session.sessionId,
          fileName: file.name,
          mimeType: file.type,
          chunkIndex: index,
          totalChunks,
          totalBytes: file.size,
          chunkBase64,
        });
        const nextChunk = index + 1;
        localStorage.setItem(key, JSON.stringify({ ...session, nextChunk }));
        setUploadProgress(Math.round((nextChunk / totalChunks) * 100));
        const elapsed = (Date.now() - startedAt) / 1000;
        const rate =
          nextChunk > session.nextChunk && elapsed > 0
            ? (nextChunk - session.nextChunk) / elapsed
            : 0;
        setUploadEtaSeconds(
          rate > 0 ? Math.ceil((totalChunks - nextChunk) / rate) : null
        );
      }
      localStorage.removeItem(key);
      setNotice(`Attached ${file.name}.`);
      setUploadingRecordId(null);
      setUploadProgress(100);
      void records.refetch();
    } catch (error) {
      setUploadingRecordId(null);
      setNotice(
        error instanceof Error
          ? error.message
          : "Upload failed. Choose the same file to resume."
      );
    }
  };
  const transitionOptions: Status[] =
    recordType === "CBTAntiMalpracticeEvent"
      ? ["open", "investigating", "resolved", "dismissed"]
      : recordType === "FeeReminderDelivery"
        ? ["queued", "sent", "failed", "retrying"]
        : [];
  const inventoryRows =
    recordType === "InventoryAsset"
      ? (records.data ?? []).filter(record => {
          const payload =
            typeof record.payload === "object" && record.payload
              ? (record.payload as Record<string, unknown>)
              : {};
          const category = String(payload.category ?? "");
          const quantity = Number(payload.quantity ?? 0);
          const threshold = Number(
            payload.minimum_stock ??
              payload.reorderLevel ??
              payload.minimumStock ??
              payload.lowStockThreshold ??
              5
          );
          const stockStatus =
            quantity === 0
              ? "out-of-stock"
              : quantity <= threshold
                ? "low-stock"
                : "in-stock";
          return (
            (!inventorySearch ||
              `${record.title} ${category}`
                .toLowerCase()
                .includes(inventorySearch.toLowerCase())) &&
            (inventoryCategory === "all" || category === inventoryCategory) &&
            (inventoryStockStatus === "all" ||
              stockStatus === inventoryStockStatus)
          );
        })
      : (records.data ?? []);
  const inventoryCategories = Array.from(
    new Set(
      (records.data ?? [])
        .map(record => {
          const payload =
            typeof record.payload === "object" && record.payload
              ? (record.payload as Record<string, unknown>)
              : {};
          return String(payload.category ?? "").trim();
        })
        .filter(Boolean)
    )
  );
  const exportThresholdHistoryCsv = () => {
    setHistoryExportProgress(20);
    const rows = (thresholdHistory.data?.rows ?? []).map(event => [
      new Date(event.createdAt).toLocaleString(),
      event.actorName,
      event.eventType.includes("bulk") ? "Bulk update" : "Single update",
      event.recordId ?? "",
      String(event.metadata.minimumStock ?? ""),
    ]);
    const csv = [
      ["Date", "Actor", "Action", "Asset ID", "Minimum stock"],
      ...rows,
    ]
      .map(row =>
        row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")
      )
      .join("\\n");
    setHistoryExportProgress(75);
    const url = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `inventory-threshold-history-${historyFromDate || "all"}-${historyToDate || "all"}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    setHistoryExportProgress(100);
    setNotice("Inventory threshold history CSV downloaded successfully.");
    window.setTimeout(() => setHistoryExportProgress(null), 900);
  };
  const exportThresholdHistoryPdf = () => {
    setHistoryExportProgress(20);
    const popup = window.open("", "inventory-threshold-history");
    if (!popup) {
      setHistoryExportProgress(null);
      return;
    }
    const rows = (thresholdHistory.data?.rows ?? [])
      .map(
        event =>
          `<tr><td>${new Date(event.createdAt).toLocaleString()}</td><td>${event.actorName}</td><td>${event.eventType.includes("bulk") ? "Bulk update" : "Single update"}</td><td>${event.recordId ?? ""}</td><td>${event.metadata.minimumStock ?? ""}</td></tr>`
      )
      .join("");
    setHistoryExportProgress(75);
    popup.document.write(
      `<html><head><title>Inventory threshold history</title><style>body{font-family:Arial;padding:28px;color:#172033}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#ecfdf5;color:#065f46}</style></head><body><h1>Inventory threshold history</h1><p>Generated ${new Date().toLocaleString()}</p><p>Range: ${historyFromDate || "All dates"} to ${historyToDate || "All dates"}</p><table><thead><tr><th>Date</th><th>Actor</th><th>Action</th><th>Asset ID</th><th>Minimum stock</th></tr></thead><tbody>${rows}</tbody></table></body></html>`
    );
    popup.document.close();
    popup.focus();
    popup.print();
    setHistoryExportProgress(100);
    setNotice("Inventory threshold history PDF ready to print.");
    window.setTimeout(() => setHistoryExportProgress(null), 900);
  };
  const uploadLogo = (file: File) => {
    const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (!allowed.has(file.type)) {
      setNotice("Logo must be a JPG, PNG, or WEBP image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice("Logo must be 5 MB or smaller.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () =>
      uploadSchoolLogo.mutate({
        token,
        fileName: file.name,
        mimeType: file.type as "image/jpeg" | "image/png" | "image/webp",
        dataBase64: String(reader.result ?? ""),
      });
    reader.onerror = () => setNotice("The logo could not be read.");
    reader.readAsDataURL(file);
  };
  const printEntranceResults = () => {
    const rows = (candidateResults.data ?? []) as Array<{
      id: number;
      title: string;
      status: string;
      payload?: unknown;
    }>;
    const html = `<html><head><title>Entrance Examination Results</title><style>body{font-family:Arial;padding:32px;color:#172033}h1{color:#123f36}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #cbd5e1;padding:8px;text-align:left}th{background:#e2e8f0}</style></head><body>${schoolLogoUrl ? `<img src="${schoolLogoUrl}" alt="School logo" style="max-width:120px;max-height:80px;object-fit:contain" />` : ""}<h1>Entrance Examination Results</h1><p>Generated ${new Date().toLocaleString()}</p><table><thead><tr><th>Candidate</th><th>Attendance</th><th>Score</th><th>Decision</th><th>Remarks</th></tr></thead><tbody>${rows
      .map(row => {
        const payload =
          typeof row.payload === "object" && row.payload
            ? (row.payload as Record<string, unknown>)
            : {};
        return `<tr><td>${row.title}</td><td>${String(payload.attendance ?? row.status)}</td><td>${String(payload.score ?? "—")}</td><td>${String(payload.admissionDecision ?? "Pending")}</td><td>${String(payload.remarks ?? "")}</td></tr>`;
      })
      .join("")}</tbody></table></body></html>`;
    const popup = window.open("", "entrance-results");
    if (popup) {
      popup.document.write(html);
      popup.document.close();
      popup.focus();
      popup.print();
    }
  };
  const feeConfigForm =
    recordType === "FeeReminderDelivery" ? (
      <form
        className="mt-5 grid gap-3 rounded-xl border border-amber-100 bg-amber-50/60 p-4"
        onSubmit={event => {
          event.preventDefault();
          saveFeeConfig.mutate({
            token,
            provider: feeProvider,
            endpoint: feeEndpoint,
            senderId: feeSenderId,
            credentialReference: feeCredentialReference,
            credentialConfigured: Boolean(feeCredentialReference),
          });
        }}
      >
        <h4 className="text-sm font-black text-amber-950">
          Fee-delivery provider settings
        </h4>
        <p className="text-xs text-amber-900">
          Store the actual API secret in deployment secrets. This screen stores
          only the provider metadata and secret-reference name.
        </p>
        <Input
          required
          value={feeProvider}
          onChange={event => setFeeProvider(event.target.value)}
          placeholder="Provider name"
          aria-label="Fee provider name"
        />
        <Input
          type="url"
          value={feeEndpoint}
          onChange={event => setFeeEndpoint(event.target.value)}
          placeholder="Provider API endpoint"
          aria-label="Fee provider API endpoint"
        />
        <Input
          value={feeSenderId}
          onChange={event => setFeeSenderId(event.target.value)}
          placeholder="Sender ID"
          aria-label="Fee provider sender ID"
        />
        <Input
          value={feeCredentialReference}
          onChange={event => setFeeCredentialReference(event.target.value)}
          placeholder="Secret reference, e.g. FEE_PROVIDER_API_KEY"
          aria-label="Fee provider credential reference"
        />
        <Button type="submit" disabled={saveFeeConfig.isPending}>
          {saveFeeConfig.isPending ? "Saving…" : "Save provider settings"}
        </Button>
      </form>
    ) : null;
  const entranceAdminTools =
    recordType === "EntranceExamSchedule" ? (
      <div className="mt-5 grid gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-black text-emerald-950">
              Admission decision rules and results
            </h4>
            {schoolLogoUrl && (
              <img
                src={schoolLogoUrl}
                alt="Current school report logo"
                className="mt-2 h-10 max-w-[140px] object-contain"
              />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-emerald-900">
              {uploadSchoolLogo.isPending
                ? "Uploading logo…"
                : "Choose report logo"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={event => {
                  const file = event.target.files?.[0];
                  if (file) uploadLogo(file);
                }}
                disabled={uploadSchoolLogo.isPending}
              />
            </label>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={printEntranceResults}
            >
              Print result report
            </Button>
          </div>
        </div>
        <form
          className="grid gap-2 sm:grid-cols-3"
          onSubmit={event => {
            event.preventDefault();
            saveDecisionRules.mutate({
              token,
              minimumScore: Number(minimumScore),
              waitlistScore: Number(waitlistScore),
              autoDecisionEnabled: true,
            });
          }}
        >
          <Input
            type="number"
            min="0"
            max="100"
            value={minimumScore}
            onChange={event => setMinimumScore(event.target.value)}
            placeholder="Admission score"
            aria-label="Minimum admission score"
          />
          <Input
            type="number"
            min="0"
            max="100"
            value={waitlistScore}
            onChange={event => setWaitlistScore(event.target.value)}
            placeholder="Waitlist score"
            aria-label="Waitlist score"
          />
          <Button type="submit" disabled={saveDecisionRules.isPending}>
            Save score rules
          </Button>
        </form>
        {(
          (candidateResults.data ?? []) as Array<{
            id: number;
            title: string;
            status: string;
            payload?: unknown;
          }>
        )
          .slice(0, 20)
          .map(row => {
            const payload =
              typeof row.payload === "object" && row.payload
                ? (row.payload as Record<string, unknown>)
                : {};
            return (
              <div
                key={row.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2 text-xs"
              >
                <span className="font-bold">
                  {row.title} · score {String(payload.score ?? "—")} ·{" "}
                  {String(payload.attendance ?? row.status)} ·{" "}
                  {String(payload.admissionDecision ?? "pending")}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    applyDecision.mutate({ token, resultId: row.id })
                  }
                >
                  Apply decision
                </Button>
              </div>
            );
          })}
      </div>
    ) : null;
  const entranceResultForm =
    recordType === "EntranceExamSchedule" ? (
      <form
        className="mt-5 grid gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4"
        onSubmit={event => {
          event.preventDefault();
          const [source, id] = resultCandidateId.split(":");
          if (selectedScheduleId && id)
            saveEntranceResult.mutate({
              token,
              scheduleId: Number(selectedScheduleId),
              candidateId: Number(id),
              candidateSource: source as "student" | "application",
              attendance: resultAttendance,
              score: resultScore ? Number(resultScore) : undefined,
              remarks: resultRemarks,
            });
        }}
      >
        <h4 className="text-sm font-black text-indigo-950">
          Candidate attendance and scoring
        </h4>
        <select
          required
          value={selectedScheduleId}
          onChange={event => setSelectedScheduleId(event.target.value)}
          className="h-10 rounded-lg border border-indigo-200 bg-white px-3 text-sm"
          aria-label="Select entrance exam schedule"
        >
          <option value="">Select exam schedule</option>
          {(records.data ?? []).map(record => (
            <option key={record.id} value={record.id}>
              {record.title}
            </option>
          ))}
        </select>
        <select
          required
          value={resultCandidateId}
          onChange={event => setResultCandidateId(event.target.value)}
          className="h-10 rounded-lg border border-indigo-200 bg-white px-3 text-sm"
          aria-label="Select entrance exam candidate"
        >
          <option value="">Select candidate</option>
          {(entranceCandidates.data ?? []).map(candidate => (
            <option
              key={`${candidate.source}:${candidate.id}`}
              value={`${candidate.source}:${candidate.id}`}
            >
              {candidate.name}{" "}
              {candidate.username ? `· ${candidate.username}` : ""}
            </option>
          ))}
        </select>
        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={resultAttendance}
            onChange={event =>
              setResultAttendance(event.target.value as typeof resultAttendance)
            }
            className="h-10 rounded-lg border border-indigo-200 bg-white px-3 text-sm"
            aria-label="Candidate attendance"
          >
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="excused">Excused</option>
          </select>
          <Input
            type="number"
            min="0"
            max="100"
            value={resultScore}
            onChange={event => setResultScore(event.target.value)}
            placeholder="Score (%)"
            aria-label="Candidate score"
          />
        </div>
        <Textarea
          value={resultRemarks}
          onChange={event => setResultRemarks(event.target.value)}
          placeholder="Scoring remarks"
          rows={2}
        />
        <Button type="submit" disabled={saveEntranceResult.isPending}>
          {saveEntranceResult.isPending
            ? "Saving…"
            : "Save attendance and score"}
        </Button>
      </form>
    ) : null;
  return (
    <Card className="mt-5 border-0 bg-slate-50/80 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base">{setup.label}</CardTitle>
        <p className="text-sm text-slate-500">
          Create and manage this workflow with school-scoped records, audit
          history, and role-aware actions.
        </p>
      </CardHeader>
      <CardContent>
        <form className="grid gap-3" onSubmit={submit}>
          <Input
            required
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder={`Title for ${setup.label}`}
            aria-label={`${setup.label} title`}
          />
          {(recordType === "EntranceExamSchedule" ||
            recordType === "InventoryAsset") && (
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Input
                value={directoryQuery}
                onChange={event => setDirectoryQuery(event.target.value)}
                placeholder="Search candidate or student"
                aria-label="Search candidate or student"
              />
              <select
                value={selectedPersonId}
                onChange={event => setSelectedPersonId(event.target.value)}
                className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                aria-label="Select candidate or student"
              >
                <option value="">Select candidate/student</option>
                {(directory.data ?? []).map(person => (
                  <option key={person.id} value={person.id}>
                    {person.name || person.username}
                  </option>
                ))}
              </select>
            </div>
          )}
          {setup.fields.map((field, index) => (
            <div key={field}>
              <label className="mb-1 block text-xs font-bold text-slate-600">
                {field}
                {(recordType === "EntranceExamSchedule" && index === 0) ||
                (recordType === "FeeReminderDelivery" && index === 1) ? (
                  <Input
                    required
                    type="date"
                    value={values[index]}
                    onChange={event => setValue(index, event.target.value)}
                  />
                ) : recordType === "InventoryAsset" &&
                  (index === 1 || index === 2) ? (
                  <Input
                    required
                    type="number"
                    min="0"
                    value={values[index]}
                    onChange={event => setValue(index, event.target.value)}
                  />
                ) : (
                  <Textarea
                    value={values[index]}
                    onChange={event => setValue(index, event.target.value)}
                    rows={2}
                    placeholder={`Enter ${field.toLowerCase()}`}
                  />
                )}
              </label>
            </div>
          ))}
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? "Saving…" : `Save ${setup.label}`}
          </Button>
          {create.error && (
            <p className="text-sm font-semibold text-rose-700" role="alert">
              {create.error.message}
            </p>
          )}
        </form>
        {entranceResultForm}
        {entranceAdminTools}
        {feeConfigForm}
        {notice && (
          <p
            className="mt-3 text-sm font-semibold text-emerald-700"
            role="status"
          >
            {notice}
          </p>
        )}
        {records.data && records.data.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="text-sm font-black text-slate-800">
              Recent workflow records
            </h4>
            {recordType === "InventoryAsset" && (
              <div className="flex flex-wrap gap-2">
                <Input
                  list="inventory-suggestions"
                  value={inventorySearch}
                  onChange={event => setInventorySearch(event.target.value)}
                  placeholder="Search assets or categories"
                  aria-label="Search inventory assets"
                />
                <datalist id="inventory-suggestions">
                  {(records.data ?? [])
                    .flatMap(record => {
                      const payload =
                        typeof record.payload === "object" && record.payload
                          ? (record.payload as Record<string, unknown>)
                          : {};
                      return [record.title, String(payload.category ?? "")];
                    })
                    .filter(Boolean)
                    .filter(
                      (value, index, values) => values.indexOf(value) === index
                    )
                    .slice(0, 30)
                    .map(value => (
                      <option key={value} value={value} />
                    ))}
                </datalist>
                <select
                  value={inventoryCategory}
                  onChange={event => setInventoryCategory(event.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Filter inventory by category"
                >
                  <option value="all">All categories</option>
                  {inventoryCategories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <select
                  value={inventoryStockStatus}
                  onChange={event =>
                    setInventoryStockStatus(event.target.value)
                  }
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm"
                  aria-label="Filter inventory by stock status"
                >
                  <option value="all">All stock status</option>
                  <option value="in-stock">In stock</option>
                  <option value="low-stock">Low stock</option>
                  <option value="out-of-stock">Out of stock</option>
                </select>
              </div>
            )}
            {recordType === "InventoryAsset" && (
              <div className="flex flex-wrap items-end gap-2 rounded-xl bg-emerald-50 p-3">
                <label className="text-xs font-bold">
                  Bulk minimum stock
                  <input
                    type="number"
                    min="0"
                    value={bulkInventoryThreshold}
                    onChange={event =>
                      setBulkInventoryThreshold(event.target.value)
                    }
                    className="ml-2 h-9 w-28 rounded-lg border border-slate-200 px-2"
                  />
                </label>
                <Button
                  type="button"
                  size="sm"
                  disabled={
                    selectedInventoryIds.length === 0 ||
                    bulkUpdateInventoryMinimumStock.isPending
                  }
                  onClick={() => setBulkPreviewOpen(true)}
                >
                  Update selected ({selectedInventoryIds.length})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    setSelectedInventoryIds(
                      inventoryRows.map(record => record.id)
                    )
                  }
                >
                  Select all
                </Button>
              </div>
            )}
            <Dialog open={bulkPreviewOpen} onOpenChange={setBulkPreviewOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Preview bulk threshold update</DialogTitle>
                  <DialogDescription>
                    {selectedInventoryIds.length} selected asset(s) will change
                    their minimum stock threshold to {bulkInventoryThreshold}.
                  </DialogDescription>
                </DialogHeader>
                <div className="max-h-48 overflow-auto rounded-lg bg-slate-50 p-3 text-sm">
                  {inventoryRows
                    .filter(record => selectedInventoryIds.includes(record.id))
                    .map(record => (
                      <p key={record.id} className="py-1">
                        {record.title} → minimum {bulkInventoryThreshold}
                      </p>
                    ))}
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setBulkPreviewOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    disabled={bulkUpdateInventoryMinimumStock.isPending}
                    onClick={() => {
                      const previous = inventoryRows
                        .filter(record =>
                          selectedInventoryIds.includes(record.id)
                        )
                        .map(record => {
                          const payload =
                            typeof record.payload === "object" && record.payload
                              ? (record.payload as Record<string, unknown>)
                              : {};
                          return {
                            recordId: record.id,
                            minimumStock: Number(payload.minimum_stock ?? 5),
                          };
                        });
                      setUndoInventoryUpdates(previous);
                      window.setTimeout(
                        () => setUndoInventoryUpdates(null),
                        10000
                      );
                      bulkUpdateInventoryMinimumStock.mutate({
                        token,
                        updates: selectedInventoryIds.map(recordId => ({
                          recordId,
                          minimumStock: Number(bulkInventoryThreshold),
                        })),
                      });
                      setBulkPreviewOpen(false);
                    }}
                  >
                    Apply updates
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            {undoInventoryUpdates && (
              <div
                className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm"
                role="status"
              >
                <span>
                  Bulk thresholds updated. Undo is available for a few seconds.
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    bulkUpdateInventoryMinimumStock.mutate({
                      token,
                      updates: undoInventoryUpdates,
                    });
                    setUndoInventoryUpdates(null);
                  }}
                >
                  Undo
                </Button>
              </div>
            )}
            {recordType === "InventoryAsset" && (
              <details className="rounded-xl border border-slate-200 bg-white p-3">
                <summary className="cursor-pointer text-sm font-bold text-slate-800">
                  Threshold change history
                </summary>
                <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <label className="text-xs font-semibold text-slate-600">
                    From
                    <input
                      type="date"
                      value={historyFromDate}
                      onChange={event => setHistoryFromDate(event.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2"
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-600">
                    To
                    <input
                      type="date"
                      value={historyToDate}
                      onChange={event => setHistoryToDate(event.target.value)}
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2"
                    />
                  </label>
                  <label className="text-xs font-semibold text-slate-600">
                    Changed by
                    <select
                      value={historyActorUserId}
                      onChange={event =>
                        setHistoryActorUserId(event.target.value)
                      }
                      className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2"
                    >
                      <option value="all">All users</option>
                      {Array.from(
                        new Map(
                          (thresholdHistory.data?.rows ?? []).map(event => [
                            event.actorUserId ?? 0,
                            event,
                          ])
                        ).values()
                      )
                        .filter(event => event.actorUserId)
                        .map(event => (
                          <option
                            key={event.actorUserId}
                            value={event.actorUserId ?? ""}
                          >
                            {event.actorName} ({event.actorUsername})
                          </option>
                        ))}
                    </select>
                  </label>
                  <div className="flex items-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={exportThresholdHistoryCsv}
                      disabled={
                        !(thresholdHistory.data?.rows ?? []).length ||
                        historyExportProgress !== null
                      }
                    >
                      Export CSV
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={exportThresholdHistoryPdf}
                      disabled={
                        !(thresholdHistory.data?.rows ?? []).length ||
                        historyExportProgress !== null
                      }
                    >
                      Export PDF
                    </Button>
                  </div>
                </div>
                {historyExportProgress !== null && (
                  <div className="mt-2" role="status" aria-live="polite">
                    <div className="mb-1 flex justify-between text-xs font-semibold text-emerald-800">
                      <span>Generating history export…</span>
                      <span>{historyExportProgress}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full bg-emerald-700 transition-[width]"
                        style={{ width: `${historyExportProgress}%` }}
                      />
                    </div>
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs">
                  <span>
                    Page {thresholdHistory.data?.page ?? 1} ·{" "}
                    {thresholdHistory.data?.total ?? 0} matching changes
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={
                        historyPage === 1 || thresholdHistory.isFetching
                      }
                      onClick={() =>
                        setHistoryPage(page => Math.max(1, page - 1))
                      }
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={
                        !thresholdHistory.data?.hasNextPage ||
                        thresholdHistory.isFetching
                      }
                      onClick={() => setHistoryPage(page => page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between border-t pt-3 text-xs">
                  <span>
                    Page {thresholdHistory.data?.page ?? 1} ·{" "}
                    {thresholdHistory.data?.total ?? 0} matching changes
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={
                        historyPage === 1 || thresholdHistory.isFetching
                      }
                      onClick={() =>
                        setHistoryPage(page => Math.max(1, page - 1))
                      }
                    >
                      Previous
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={
                        !thresholdHistory.data?.hasNextPage ||
                        thresholdHistory.isFetching
                      }
                      onClick={() => setHistoryPage(page => page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
                <div className="mt-3 space-y-2 text-xs">
                  {(thresholdHistory.data?.rows ?? []).map(event => (
                    <div
                      key={event.id}
                      className="flex flex-wrap justify-between gap-2 border-b border-slate-100 pb-2"
                    >
                      <span>
                        {event.actorName} ·{" "}
                        {event.eventType.includes("bulk")
                          ? "Bulk update"
                          : "Single update"}{" "}
                        · asset #{event.recordId}
                      </span>
                      <strong>
                        {String(event.metadata.minimumStock ?? "—")}
                      </strong>
                      <span className="text-slate-500">
                        {new Date(event.createdAt).toLocaleString()}
                      </span>
                    </div>
                  ))}
                  {!(thresholdHistory.data?.rows ?? []).length && (
                    <p className="text-slate-500">
                      No threshold changes recorded.
                    </p>
                  )}
                </div>
              </details>
            )}
            {inventoryRows.slice(0, 12).map(record => (
              <article
                key={record.id}
                className="rounded-xl border border-slate-200 bg-white p-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-800">{record.title}</p>
                    <p className="text-xs text-slate-500">
                      Status: {record.status}
                    </p>
                  </div>
                  {transitionOptions.length > 0 && (
                    <select
                      value={record.status}
                      onChange={event =>
                        transition.mutate({
                          token,
                          recordId: record.id,
                          status: event.target.value as Status,
                        })
                      }
                      className="h-9 rounded-lg border border-slate-200 px-2 text-xs"
                      aria-label={`Change status for ${record.title}`}
                    >
                      {transitionOptions.map(status => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  )}
                  {recordType === "InventoryAsset" && (
                    <div className="flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={selectedInventoryIds.includes(record.id)}
                        onChange={event =>
                          setSelectedInventoryIds(current =>
                            event.target.checked
                              ? [...current, record.id]
                              : current.filter(id => id !== record.id)
                          )
                        }
                        aria-label={`Select ${record.title} for bulk threshold edit`}
                      />
                      <span className="text-slate-500">
                        Minimum:{" "}
                        {String(
                          (typeof record.payload === "object" && record.payload
                            ? (record.payload as Record<string, unknown>)
                                .minimum_stock
                            : undefined) ?? "5"
                        )}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const payload =
                            typeof record.payload === "object" && record.payload
                              ? (record.payload as Record<string, unknown>)
                              : {};
                          setEditingInventoryId(record.id);
                          setEditingInventoryThreshold(
                            String(payload.minimum_stock ?? 5)
                          );
                        }}
                      >
                        Edit threshold
                      </Button>
                    </div>
                  )}
                </div>
                {editingInventoryId === record.id &&
                  recordType === "InventoryAsset" && (
                    <div className="mt-2 flex flex-wrap items-end gap-2 rounded-lg bg-emerald-50 p-2">
                      <label className="text-xs font-bold text-slate-700">
                        Minimum stock
                        <input
                          type="number"
                          min="0"
                          max="1000000"
                          value={editingInventoryThreshold}
                          onChange={event =>
                            setEditingInventoryThreshold(event.target.value)
                          }
                          className="mt-1 h-9 w-32 rounded-lg border border-slate-200 px-2"
                        />
                      </label>
                      <Button
                        type="button"
                        size="sm"
                        disabled={updateInventoryMinimumStock.isPending}
                        onClick={() =>
                          updateInventoryMinimumStock.mutate({
                            token,
                            recordId: record.id,
                            minimumStock: Number(editingInventoryThreshold),
                          })
                        }
                      >
                        Save
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditingInventoryId(null)}
                      >
                        Cancel
                      </Button>
                    </div>
                  )}
                {(recordType === "ELearningMaterial" ||
                  recordType === "InventoryAsset") && (
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-[var(--school-primary)]">
                    Attach picture or supporting file
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,application/pdf,video/mp4,audio/mpeg"
                      className="sr-only"
                      onChange={event => {
                        const file = event.target.files?.[0];
                        if (file) upload(record.id, file);
                      }}
                      disabled={
                        uploadingRecordId === record.id || uploadChunk.isPending
                      }
                    />
                    {uploadingRecordId === record.id && (
                      <span className="ml-2 inline-flex items-center gap-2">
                        <span>Uploading {uploadProgress}%</span>
                        <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200">
                          <span
                            className="block h-full bg-[var(--school-primary)] transition-[width]"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            uploadCancelledRef.current = true;
                            setUploadCancelled(true);
                          }}
                        >
                          Pause
                        </Button>
                        {uploadEtaSeconds !== null && (
                          <span className="text-slate-500">
                            about{" "}
                            {uploadEtaSeconds < 60
                              ? `${uploadEtaSeconds}s`
                              : `${Math.ceil(uploadEtaSeconds / 60)}m`}{" "}
                            left
                          </span>
                        )}
                      </span>
                    )}
                  </label>
                )}
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
