import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import {
  Download,
  Folder,
  Image as ImageIcon,
  FileVideo,
  FileAudio,
  FileText,
  Trash2,
  Upload,
} from "lucide-react";

type MediaPayload = {
  mimeType?: string;
  fileName?: string;
  sizeBytes?: number;
  folderId?: number | null;
  description?: string;
  tags?: string;
  attachments?: Array<{
    fileId?: number;
    fileName?: string;
    mimeType?: string;
    url?: string;
    sizeBytes?: number;
  }>;
};
const allowed = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "video/mp4",
  "audio/mpeg",
]);
const iconFor = (mime: string) =>
  mime.startsWith("image/")
    ? ImageIcon
    : mime.startsWith("video/")
      ? FileVideo
      : mime.startsWith("audio/")
        ? FileAudio
        : FileText;
export default function MediaLibrary({ token }: { token: string }) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const [folderId, setFolderId] = useState("all");
  const [notice, setNotice] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const assets = trpc.portal.listRecords.useQuery({
    token,
    module: "work",
    recordType: "MediaLibraryAsset",
    limit: 100,
  });
  const folders = trpc.portal.listRecords.useQuery({
    token,
    module: "work",
    recordType: "MediaLibraryFolder",
    limit: 100,
  });
  const create = trpc.portal.createRecord.useMutation({
    onSuccess: () => {
      setNotice("Folder created successfully.");
      void folders.refetch();
    },
  });
  const upload = trpc.portal.uploadOperationalChunk.useMutation({});
  const remove = trpc.portal.deleteMediaLibraryAsset.useMutation({
    onSuccess: () => {
      setNotice("Media deleted.");
      void assets.refetch();
    },
  });
  const rows = useMemo(
    () =>
      (assets.data ?? []).filter(row => {
        const p = (row.payload ?? {}) as MediaPayload;
        const mime = String(p.mimeType ?? "");
        return (
          (!query ||
            `${row.title} ${p.tags ?? ""} ${p.description ?? ""}`
              .toLowerCase()
              .includes(query.toLowerCase())) &&
          (type === "all" || mime.startsWith(type)) &&
          (folderId === "all" || String(p.folderId ?? "") === folderId)
        );
      }),
    [assets.data, query, type, folderId]
  );
  const folderRows = folders.data ?? [];
  const createFolder = () => {
    const name = window.prompt("Folder name");
    if (name?.trim())
      create.mutate({
        token,
        module: "work",
        recordType: "MediaLibraryFolder",
        title: name.trim(),
        status: "active",
        audience: "school",
        payload: { description: "Media Library folder" },
      });
  };
  const uploadFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    if (!allowed.has(file.type)) {
      setNotice(
        "Unsupported media type. Use JPG, PNG, WEBP, PDF, MP4, or MP3."
      );
      return;
    }
    if (file.size > 250 * 1024 * 1024) {
      setNotice("Media files must be 250 MB or smaller.");
      return;
    }
    setProgress(5);
    try {
      const record = await create.mutateAsync({
        token,
        module: "work",
        recordType: "MediaLibraryAsset",
        title: file.name,
        status: "active",
        audience: "school",
        payload: {
          mimeType: file.type,
          fileName: file.name,
          sizeBytes: file.size,
          folderId: folderId === "all" ? null : Number(folderId),
          description,
          tags,
        },
      });
      const chunkSize = 512 * 1024;
      const totalChunks = Math.ceil(file.size / chunkSize);
      const sessionId = crypto.randomUUID().replaceAll("-", "").slice(0, 32);
      for (let index = 0; index < totalChunks; index += 1) {
        const blob = file.slice(
          index * chunkSize,
          Math.min(file.size, (index + 1) * chunkSize)
        );
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result ?? ""));
          reader.onerror = () => reject(new Error("File could not be read."));
          reader.readAsDataURL(blob);
        });
        await upload.mutateAsync({
          token,
          recordId: record.id,
          sessionId,
          fileName: file.name,
          mimeType: file.type,
          chunkIndex: index,
          totalChunks,
          totalBytes: file.size,
          chunkBase64: base64,
        });
        setProgress(Math.round(((index + 1) / totalChunks) * 95));
      }
      setProgress(100);
      setNotice(`${file.name} uploaded successfully.`);
      setDescription("");
      setTags("");
      void assets.refetch();
      window.setTimeout(() => setProgress(null), 900);
    } catch (error) {
      setProgress(null);
      setNotice(
        error instanceof Error ? error.message : "Upload failed. Please retry."
      );
    }
  };
  return (
    <Card className="border-0 bg-white shadow-sm">
      <CardHeader>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-emerald-700">
              School resources
            </p>
            <CardTitle className="mt-2 text-xl">Media Library</CardTitle>
            <p className="mt-1 text-sm text-slate-500">
              Store, organize, preview, and share approved school media.
            </p>
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={createFolder}>
              <Folder className="mr-2 h-4 w-4" />
              New folder
            </Button>
            <Button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="bg-emerald-700"
            >
              <Upload className="mr-2 h-4 w-4" />
              Upload media
            </Button>
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf,video/mp4,audio/mpeg"
              className="hidden"
              onChange={event => void uploadFiles(event.target.files)}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 md:grid-cols-[1fr_180px_180px]">
          <Input
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Search files, tags, descriptions"
            aria-label="Search media library"
          />
          <select
            value={type}
            onChange={event => setType(event.target.value)}
            className="h-10 rounded-lg border px-2"
            aria-label="Filter media type"
          >
            <option value="all">All types</option>
            <option value="image/">Images</option>
            <option value="video/">Videos</option>
            <option value="audio/">Audio</option>
            <option value="application/">Documents</option>
          </select>
          <select
            value={folderId}
            onChange={event => setFolderId(event.target.value)}
            className="h-10 rounded-lg border px-2"
            aria-label="Filter media folder"
          >
            <option value="all">All folders</option>
            {folderRows.map(row => (
              <option key={row.id} value={row.id}>
                {row.title}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-2 md:grid-cols-2">
          <Textarea
            value={description}
            onChange={event => setDescription(event.target.value)}
            placeholder="Description for the next upload (optional)"
            rows={2}
          />
          <Input
            value={tags}
            onChange={event => setTags(event.target.value)}
            placeholder="Tags for the next upload, e.g. sports, assembly"
            aria-label="Tags for next upload"
          />
        </div>
        {progress !== null && (
          <div role="status" aria-live="polite">
            <div className="mb-1 flex justify-between text-xs font-bold text-emerald-800">
              <span>Uploading media…</span>
              <span>{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full bg-emerald-700 transition-[width]"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
        {notice && (
          <p
            className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-800"
            role="status"
          >
            {notice}
          </p>
        )}
        {assets.isLoading ? (
          <p className="text-sm text-slate-500">Loading media…</p>
        ) : rows.length ? (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {rows.map(row => {
              const p = (row.payload ?? {}) as MediaPayload;
              const attachment = p.attachments?.[p.attachments.length - 1];
              const url = attachment?.url;
              const mime = String(
                p.mimeType ?? attachment?.mimeType ?? "application/octet-stream"
              );
              const Icon = iconFor(mime);
              return (
                <article
                  key={row.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50"
                >
                  <div className="flex h-36 items-center justify-center bg-emerald-50">
                    {url && mime.startsWith("image/") ? (
                      <img
                        src={url}
                        alt={row.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Icon className="h-12 w-12 text-emerald-700" />
                    )}
                  </div>
                  <div className="space-y-2 p-3">
                    <p
                      className="truncate font-bold text-slate-800"
                      title={row.title}
                    >
                      {row.title}
                    </p>
                    <p className="text-xs text-slate-500">
                      {mime} ·{" "}
                      {p.sizeBytes
                        ? `${Math.ceil(p.sizeBytes / 1024)} KB`
                        : "media"}
                    </p>
                    {p.description && (
                      <p className="line-clamp-2 text-xs text-slate-600">
                        {p.description}
                      </p>
                    )}
                    <div className="flex gap-2">
                      {url && (
                        <a
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center rounded-lg border px-2 py-1 text-xs font-bold"
                        >
                          <Download className="mr-1 h-3 w-3" />
                          Open
                        </a>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          remove.mutate({ token, recordId: row.id })
                        }
                        disabled={remove.isPending}
                        className="text-rose-700"
                      >
                        <Trash2 className="mr-1 h-3 w-3" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
            No media matches these filters. Upload your first resource or create
            a folder.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
