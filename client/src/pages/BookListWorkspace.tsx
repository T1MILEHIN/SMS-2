import { useState } from "react";
import { BookOpen, ImagePlus, Plus, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePortalSession } from "@/contexts/PortalContext";
import { trpc } from "@/lib/trpc";

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () =>
      reject(new Error("The selected image could not be read."));
    reader.readAsDataURL(file);
  });
}

export default function BookListWorkspace() {
  const { token, user } = usePortalSession();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [className, setClassName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const isAdmin = Boolean(user && ["super_admin", "admin"].includes(user.role));
  const context = trpc.portal.getAcademicContext.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const books = trpc.portal.listActiveBooks.useQuery(
    { token: token ?? "" },
    { enabled: Boolean(token) }
  );
  const createBook = trpc.portal.createBook.useMutation({
    onSuccess: async result => {
      if (image && token) {
        try {
          const dataBase64 = await readFileAsDataUrl(image);
          await uploadImage.mutateAsync({
            token,
            recordId: result.id,
            fileName: image.name,
            mimeType: image.type as "image/png" | "image/jpeg" | "image/webp",
            dataBase64,
          });
        } catch (error) {
          setNotice(
            error instanceof Error
              ? `Book saved, but image upload failed: ${error.message}`
              : "Book saved, but image upload failed."
          );
        }
      }
      setTitle("");
      setAuthor("");
      setClassName("");
      setImage(null);
      setNotice("Book added to the active session and term list.");
      void books.refetch();
    },
  });
  const uploadImage = trpc.portal.uploadBookImage.useMutation({
    onSuccess: () => void books.refetch(),
  });
  const activeYear = context.data?.academicYear || "Not configured";
  const activeTerm = context.data?.term || "First Term";

  return (
    <section
      className="overflow-hidden rounded-[28px] border border-slate-100 bg-white shadow-sm"
      aria-label="Active session and term book list"
    >
      <div className="brand-workspace-hero border-b p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[.18em] text-[var(--school-accent)]">
              Learning materials
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--school-primary)]">
              Books for the active session
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Textbooks and recommended books for the current academic context.
              Published items are available to teachers, parents, and students.
            </p>
          </div>
          <div className="rounded-2xl bg-white/80 px-4 py-3 text-right shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-wide text-slate-500">
              Active context
            </p>
            <p className="mt-1 font-black text-[var(--school-primary)]">
              {activeYear}
            </p>
            <p className="text-xs font-bold text-slate-600">{activeTerm}</p>
          </div>
        </div>
      </div>
      <div className="grid gap-6 p-6 lg:grid-cols-[.8fr_1.2fr] sm:p-8">
        {isAdmin && (
          <form
            className="space-y-3 rounded-2xl bg-emerald-50/70 p-4"
            onSubmit={event => {
              event.preventDefault();
              if (token)
                createBook.mutate({
                  token,
                  title,
                  author: author || undefined,
                  className: className || undefined,
                  academicYear:
                    activeYear === "Not configured" ? "" : activeYear,
                  term: activeTerm,
                  status: "published",
                });
            }}
          >
            <div>
              <h3 className="font-black text-[var(--school-primary)]">
                Add a textbook
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                The book is automatically attached to the active session and
                term.
              </p>
            </div>
            <input
              required
              value={title}
              onChange={event => setTitle(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Book title"
              aria-label="Book title"
            />
            <input
              value={author}
              onChange={event => setAuthor(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Author or publisher (optional)"
              aria-label="Book author"
            />
            <input
              value={className}
              onChange={event => setClassName(event.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
              placeholder="Class or level (optional)"
              aria-label="Book class"
            />
            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-emerald-200 bg-white px-3 py-2 text-xs font-bold text-slate-600">
              <ImagePlus className="h-4 w-4 text-[var(--school-accent)]" />
              {image ? image.name : "Upload textbook image (optional)"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={event => setImage(event.target.files?.[0] ?? null)}
              />
            </label>
            <Button
              type="submit"
              disabled={createBook.isPending || uploadImage.isPending}
              className="w-full rounded-xl bg-[var(--school-primary)]"
            >
              <Plus className="mr-2 h-4 w-4" />
              {createBook.isPending ? "Saving book…" : "Add book"}
            </Button>
            {createBook.error && (
              <p className="text-xs font-medium text-red-700" role="alert">
                {createBook.error.message}
              </p>
            )}
          </form>
        )}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-black text-slate-800">Current book list</h3>
              <p className="text-xs text-slate-500">
                {books.data?.length ?? 0} book
                {books.data?.length === 1 ? "" : "s"} for {activeTerm}.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void books.refetch()}
            >
              <RefreshCw className="mr-1.5 h-4 w-4" />
              Refresh
            </Button>
          </div>
          {notice && (
            <p
              className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900"
              role="status"
            >
              {notice}
            </p>
          )}
          {books.isLoading ? (
            <Skeleton className="mt-4 h-28 rounded-2xl" />
          ) : books.isError ? (
            <p
              className="mt-4 rounded-2xl bg-red-50 p-4 text-sm text-red-700"
              role="alert"
            >
              The active book list could not be loaded. {books.error.message}
            </p>
          ) : books.data?.length ? (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {books.data.map(book => (
                <article
                  key={book.id}
                  className="brand-tile overflow-hidden rounded-2xl border"
                >
                  <div className="flex gap-3 p-4">
                    {book.imageUrl ? (
                      <img
                        src={book.imageUrl}
                        alt={`${book.title} cover`}
                        className="h-20 w-16 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="grid h-20 w-16 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                        <BookOpen className="h-6 w-6" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="font-black text-slate-800">
                        {book.title}
                      </h4>
                      <p className="mt-1 text-xs text-slate-500">
                        {book.author || "Author not specified"}
                      </p>
                      <p className="mt-2 text-[11px] font-bold uppercase tracking-wide text-[var(--school-accent)]">
                        {book.className || "All classes"} · {book.term}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-200 p-6 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-slate-300" />
              <p className="mt-2 font-bold text-slate-700">
                No books have been published for this context.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Administrators can add a textbook and optionally upload its
                cover image.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
