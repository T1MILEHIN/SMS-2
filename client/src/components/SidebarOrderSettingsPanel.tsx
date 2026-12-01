import { useEffect, useMemo, useState } from "react";
import { GripVertical, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { allModuleItems, type PortalRole } from "@/lib/portalNavigation";
import { pagesForSection } from "@/lib/pageRegistry";

type Props = { userId: string | number; role: PortalRole };
const storagePrefix = "portal-sidebar-page-order-";

export default function SidebarOrderSettingsPanel({ userId, role }: Props) {
  const pages = useMemo(
    () =>
      allModuleItems(role).flatMap(item =>
        item.id === "dashboard" ? [] : pagesForSection(item.id, role)
      ),
    [role]
  );
  const defaultOrder = useMemo(() => pages.map(page => page.id), [pages]);
  const [order, setOrder] = useState<string[]>(defaultOrder);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const storageKey = `${storagePrefix}${userId}-${role}`;

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as
        | string[]
        | null;
      const valid = saved?.filter(id => defaultOrder.includes(id)) ?? [];
      setOrder([...valid, ...defaultOrder.filter(id => !valid.includes(id))]);
    } catch {
      setOrder(defaultOrder);
    }
  }, [storageKey, defaultOrder]);

  const persist = (next: string[]) => {
    setOrder(next);
    localStorage.setItem(storageKey, JSON.stringify(next));
    setNotice("Sidebar order saved.");
  };
  const move = (id: string, targetId: string) => {
    const next = order.filter(item => item !== id);
    const target = next.indexOf(targetId);
    next.splice(target < 0 ? next.length : target, 0, id);
    persist(next);
  };
  const moveByKeyboard = (id: string, direction: -1 | 1) => {
    const index = order.indexOf(id);
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    persist(next);
  };
  const reset = () => {
    persist(defaultOrder);
    setNotice("Sidebar order restored to the recommended workflow.");
  };

  return (
    <section
      className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4"
      aria-labelledby="sidebar-order-settings-title"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p
            id="sidebar-order-settings-title"
            className="text-sm font-black text-indigo-950"
          >
            Sidebar workflow order
          </p>
          <p className="mt-1 text-xs leading-5 text-indigo-900/75">
            Drag inner pages into the order your school uses. Changes apply to
            this administrator’s sidebar and persist on this device.
          </p>
        </div>
        <Button type="button" size="sm" variant="outline" onClick={reset}>
          <RotateCcw className="mr-2 h-3.5 w-3.5" />
          Restore recommended order
        </Button>
      </div>
      <div
        className="mt-3 space-y-1.5"
        aria-label="Reorder sidebar inner pages"
      >
        {order.map((id, index) => {
          const page = pages.find(item => item.id === id);
          if (!page) return null;
          return (
            <div
              key={id}
              draggable
              onDragStart={() => setDraggedId(id)}
              onDragOver={event => event.preventDefault()}
              onDrop={() => {
                if (draggedId) move(draggedId, id);
                setDraggedId(null);
              }}
              className="flex items-center gap-2 rounded-xl border border-white/80 bg-white px-3 py-2 shadow-sm"
            >
              <GripVertical
                className="h-4 w-4 shrink-0 text-indigo-400"
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-800">
                {page.title}
              </span>
              <span className="text-[10px] font-bold uppercase text-slate-400">
                {page.section}
              </span>
              <button
                type="button"
                onClick={() => moveByKeyboard(id, -1)}
                disabled={index === 0}
                className="rounded-md px-2 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40"
                aria-label={`Move ${page.title} up`}
              >
                ↑
              </button>
              <button
                type="button"
                onClick={() => moveByKeyboard(id, 1)}
                disabled={index === order.length - 1}
                className="rounded-md px-2 py-1 text-xs font-bold text-indigo-700 hover:bg-indigo-50 disabled:opacity-40"
                aria-label={`Move ${page.title} down`}
              >
                ↓
              </button>
            </div>
          );
        })}
      </div>
      {notice && (
        <p className="mt-3 text-xs font-bold text-indigo-800" role="status">
          {notice}
        </p>
      )}
    </section>
  );
}

export { storagePrefix };
