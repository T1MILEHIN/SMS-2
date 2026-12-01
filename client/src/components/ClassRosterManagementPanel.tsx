import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { usePortalSession } from "@/contexts/PortalContext";
import * as XLSX from "xlsx";
const terms = ["First Term", "Second Term", "Third Term"] as const;
type Placement = {
  studentRecordId: number;
  academicYear: string;
  term: (typeof terms)[number];
  className: string;
  section?: string;
  house?: string;
};
export default function ClassRosterManagementPanel() {
  const { token, user } = usePortalSession();
  const [teacherId, setTeacherId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [academicYear, setAcademicYear] = useState("");
  const [term, setTerm] = useState<(typeof terms)[number]>("First Term");
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [house, setHouse] = useState("");
  const [role, setRole] = useState("class_teacher");
  const [notice, setNotice] = useState<string | null>(null);
  const [preview, setPreview] = useState<Placement[]>([]);
  const [historyYear, setHistoryYear] = useState("");
  const [historyTerm, setHistoryTerm] = useState<
    (typeof terms)[number] | "all"
  >("all");
  const enabled = Boolean(
    token && ["admin", "super_admin"].includes(user?.role ?? "")
  );
  const teachers = trpc.portal.listRecords.useQuery(
    { token: token ?? "", module: "people", recordType: "Teacher", limit: 100 },
    { enabled }
  );
  const students = trpc.portal.listRecords.useQuery(
    { token: token ?? "", module: "people", recordType: "Student", limit: 100 },
    { enabled }
  );
  const academics = trpc.portal.listRecords.useQuery(
    { token: token ?? "", module: "academics", limit: 100 },
    { enabled }
  );
  const history = trpc.portal.listRosterPlacementHistory.useQuery(
    {
      token: token ?? "",
      academicYear: historyYear || undefined,
      term: historyTerm === "all" ? undefined : historyTerm,
    },
    { enabled }
  );
  const assign = trpc.portal.createRecord.useMutation({
    onSuccess: () => {
      setNotice("Teacher class assignment saved.");
      setTeacherId("");
    },
  });
  const place = trpc.portal.updateStudentRosterPlacement.useMutation({
    onSuccess: () => {
      setNotice("Student roster placement saved.");
      void students.refetch();
      void history.refetch();
    },
  });
  const bulkPlace = trpc.portal.bulkUpdateStudentRosterPlacement.useMutation({
    onSuccess: result => {
      setNotice(`${result.updated} student placements saved.`);
      setPreview([]);
      void students.refetch();
      void history.refetch();
    },
  });
  const classOptions = useMemo(
    () =>
      Array.from(
        new Set(
          (academics.data ?? [])
            .flatMap(row => {
              const p = (row.payload ?? {}) as Record<string, unknown>;
              return [
                String(p.className ?? ""),
                ["Class", "ClassDefinition", "ClassLevel"].includes(
                  row.recordType
                )
                  ? row.title
                  : "",
              ];
            })
            .map(value => value.trim())
            .filter(Boolean)
        )
      ).sort(),
    [academics.data]
  );
  const sectionOptions = useMemo(
    () =>
      Array.from(
        new Set(
          (academics.data ?? [])
            .flatMap(row => {
              const p = (row.payload ?? {}) as Record<string, unknown>;
              return String(p.className ?? "").trim() === className
                ? [String(p.section ?? "").trim()]
                : [];
            })
            .filter(Boolean)
        )
      ).sort(),
    [academics.data, className]
  );
  const parseFile = async (file: File) => {
    try {
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        XLSX.read(await file.arrayBuffer(), { type: "array" }).Sheets[
          XLSX.read(await file.arrayBuffer(), { type: "array" }).SheetNames[0]
        ],
        { defval: "" }
      );
      const byAdmission = new Map(
        (students.data ?? []).map(row => {
          const p = (row.payload ?? {}) as Record<string, unknown>;
          return [
            String(p.admission_no ?? p.admissionNo ?? "")
              .trim()
              .toLowerCase(),
            row.id,
          ] as const;
        })
      );
      const parsed = rows
        .map((row, index) => {
          const admission = String(
            row.admission_no ?? row.admissionNo ?? row.admission ?? ""
          )
            .trim()
            .toLowerCase();
          const id = byAdmission.get(admission);
          return {
            studentRecordId: id ?? -index - 1,
            academicYear: String(
              row.academicYear ?? row.academic_year ?? academicYear
            ).trim(),
            term: String(row.term ?? term) as (typeof terms)[number],
            className: String(row.className ?? row.class ?? className).trim(),
            section: String(row.section ?? "").trim(),
            house: String(row.house ?? "").trim(),
          };
        })
        .filter(
          row => row.academicYear && terms.includes(row.term) && row.className
        );
      setPreview(parsed);
      setNotice(
        parsed.some(row => row.studentRecordId < 0)
          ? "Preview contains invalid or unmatched admission numbers. Correct them before saving."
          : `${parsed.length} rows ready for validation.`
      );
    } catch {
      setNotice(
        "Could not read this file. Use the downloadable CSV/XLSX column format."
      );
    }
  };
  if (!user || !enabled) return null;
  return (
    <section
      className="mt-5 grid gap-4"
      aria-labelledby="roster-management-title"
    >
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.18em] text-emerald-700">
          Roster setup
        </p>
        <h3
          id="roster-management-title"
          className="mt-2 text-xl font-black text-slate-900"
        >
          Class roster management
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Use registered academic classes and sections, then review bulk
          placements before saving.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Assign Class Roster</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3"
              onSubmit={event => {
                event.preventDefault();
                if (token && teacherId && academicYear && className)
                  assign.mutate({
                    token,
                    module: "academics",
                    recordType: "ClassTeacherAssignment",
                    title: `${className}${section ? ` · ${section}` : ""} · teacher`,
                    status: "active",
                    audience: "school",
                    relatedUserId: Number(teacherId),
                    payload: {
                      teacherUserId: Number(teacherId),
                      academicYear,
                      term,
                      className,
                      section,
                      assignmentRole: role,
                    },
                  });
              }}
            >
              <select
                required
                value={teacherId}
                onChange={event => setTeacherId(event.target.value)}
                className="h-10 rounded-lg border px-2"
                aria-label="Select teacher"
              >
                <option value="">Select teacher</option>
                {(teachers.data ?? []).map(row => (
                  <option key={row.id} value={row.id}>
                    {row.title}
                  </option>
                ))}
              </select>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  required
                  value={academicYear}
                  onChange={event => setAcademicYear(event.target.value)}
                  placeholder="Academic year"
                />
                <select
                  value={term}
                  onChange={event => setTerm(event.target.value as typeof term)}
                  className="h-10 rounded-lg border px-2"
                  aria-label="Academic term"
                >
                  {terms.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  required
                  value={className}
                  onChange={event => {
                    setClassName(event.target.value);
                    setSection("");
                  }}
                  className="h-10 rounded-lg border px-2"
                  aria-label="Registered class"
                >
                  <option value="">Select registered class</option>
                  {classOptions.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <select
                  value={section}
                  onChange={event => setSection(event.target.value)}
                  className="h-10 rounded-lg border px-2"
                  aria-label="Registered section"
                >
                  <option value="">All sections</option>
                  {sectionOptions.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <select
                value={role}
                onChange={event => setRole(event.target.value)}
                className="h-10 rounded-lg border px-2"
                aria-label="Assignment role"
              >
                <option value="class_teacher">Class teacher</option>
                <option value="subject_teacher">Subject teacher</option>
              </select>
              <Button
                type="submit"
                disabled={assign.isPending}
                className="bg-emerald-700"
              >
                {assign.isPending ? "Saving…" : "Assign teacher"}
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Add Student to Class</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              className="grid gap-3"
              onSubmit={event => {
                event.preventDefault();
                if (token && studentId && academicYear && className)
                  place.mutate({
                    token,
                    studentRecordId: Number(studentId),
                    academicYear,
                    term,
                    className,
                    section,
                    house,
                  });
              }}
            >
              <select
                required
                value={studentId}
                onChange={event => setStudentId(event.target.value)}
                className="h-10 rounded-lg border px-2"
                aria-label="Select student"
              >
                <option value="">Select student</option>
                {(students.data ?? []).map(row => (
                  <option key={row.id} value={row.id}>
                    {row.title}
                  </option>
                ))}
              </select>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  required
                  value={academicYear}
                  onChange={event => setAcademicYear(event.target.value)}
                  placeholder="Academic year"
                />
                <select
                  value={term}
                  onChange={event => setTerm(event.target.value as typeof term)}
                  className="h-10 rounded-lg border px-2"
                  aria-label="Student academic term"
                >
                  {terms.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  required
                  value={className}
                  onChange={event => {
                    setClassName(event.target.value);
                    setSection("");
                  }}
                  className="h-10 rounded-lg border px-2"
                  aria-label="Registered student class"
                >
                  <option value="">Select registered class</option>
                  {classOptions.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
                <select
                  value={section}
                  onChange={event => setSection(event.target.value)}
                  className="h-10 rounded-lg border px-2"
                  aria-label="Registered student section"
                >
                  <option value="">All sections</option>
                  {sectionOptions.map(item => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <Input
                value={house}
                onChange={event => setHouse(event.target.value)}
                placeholder="House, optional"
                aria-label="Student house"
              />
              <Button
                type="submit"
                disabled={place.isPending}
                className="bg-emerald-700"
              >
                {place.isPending ? "Saving…" : "Place student"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bulk student placement</CardTitle>
          <p className="text-xs text-slate-500">
            Columns: admission_no, academicYear, term, className, section,
            house.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <Input
            type="file"
            accept=".csv,.xlsx"
            aria-label="Upload bulk student placement file"
            onChange={event => {
              const file = event.target.files?.[0];
              if (file) void parseFile(file);
            }}
          />
          {preview.length > 0 && (
            <div className="rounded-xl border bg-slate-50 p-3">
              <p className="text-sm font-bold">
                Validation preview: {preview.length} rows
              </p>
              <div className="mt-2 max-h-40 overflow-auto text-xs">
                {preview.map((row, index) => (
                  <p
                    key={index}
                    className={
                      row.studentRecordId < 0
                        ? "text-rose-700"
                        : "text-slate-700"
                    }
                  >
                    #{index + 1} · student{" "}
                    {row.studentRecordId > 0
                      ? row.studentRecordId
                      : "unmatched"}{" "}
                    · {row.className} · {row.term}
                  </p>
                ))}
              </div>
              <Button
                type="button"
                className="mt-3 bg-emerald-700"
                disabled={
                  preview.some(row => row.studentRecordId < 0) ||
                  bulkPlace.isPending
                }
                onClick={() =>
                  bulkPlace.mutate({ token: token ?? "", rows: preview })
                }
              >
                Save validated placements
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Roster history</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-3">
            <Input
              value={historyYear}
              onChange={event => setHistoryYear(event.target.value)}
              placeholder="Academic year"
              aria-label="History academic year"
            />
            <select
              value={historyTerm}
              onChange={event =>
                setHistoryTerm(event.target.value as typeof historyTerm)
              }
              className="h-10 rounded-lg border px-2"
              aria-label="History term"
            >
              <option value="all">All terms</option>
              {terms.map(item => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <span className="self-center text-xs text-slate-500">
              {history.data?.length ?? 0} placement changes
            </span>
          </div>
          <div className="mt-3 max-h-56 space-y-2 overflow-auto text-xs">
            {(history.data ?? []).map(item => (
              <div key={item.id} className="rounded-lg bg-slate-50 p-2">
                <strong>
                  {item.className}
                  {item.section ? ` · ${item.section}` : ""}
                </strong>{" "}
                · {item.term} · {item.academicYear}
                <span className="block text-slate-500">
                  Student #{item.studentRecordId} · {item.actorName} ·{" "}
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
            {!history.data?.length && (
              <p className="text-slate-500">
                No placement history matches these filters.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
      {notice && (
        <p
          className="rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800"
          role="status"
        >
          {notice}
        </p>
      )}
    </section>
  );
}
