import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { adminSession, listTickets } from "@/lib/admin.functions";
import {
  administratorTicketOutput,
  waitForTicketElements,
  type TicketOutputMode,
} from "@/lib/ticket-output";
import { AdminHeading, ErrorNotice } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BoardingPass } from "@/components/tickets/BoardingPass";
import { csvCell } from "@/features/admin/schema";
import { Download, Printer } from "lucide-react";
import { meta, type TicketView } from "@/features/admin/types";

export const Route = createFileRoute("/_authenticated/admin/tickets")({
  head: () => meta("Tickets", "Search, export and print approved excursion boarding passes."),
  component: Tickets,
});

function Tickets() {
  const fn = useServerFn(listTickets);
  const authorize = useServerFn(adminSession);
  const q = useQuery({ queryKey: ["admin-tickets"], queryFn: () => fn(), refetchInterval: 15000 });
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [view, setView] = useState<TicketView | null>(null);
  const [busy, setBusy] = useState(false);
  const [outputError, setOutputError] = useState<Error | null>(null);
  const staging = useRef<HTMLDivElement>(null);

  const rows = (q.data ?? []).filter(
    (t) =>
      (t.number + " " + t.snapshot.fullName).toLowerCase().includes(search.toLowerCase()) &&
      (!department || t.snapshot.department === department) &&
      (!year || t.snapshot.year === year),
  );
  const selectedTickets = (q.data ?? []).filter((t) => selected.includes(t.id));
  const allVisibleSelected = rows.length > 0 && rows.every((t) => selected.includes(t.id));

  function toggleAllVisible(checked: boolean) {
    const visibleIds = rows.map((t) => t.id);
    setSelected((ids) =>
      checked
        ? Array.from(new Set([...ids, ...visibleIds]))
        : ids.filter((id) => !visibleIds.includes(id)),
    );
  }

  async function output(mode: TicketOutputMode) {
    if (!staging.current || !selectedTickets.length) return;
    setBusy(true);
    setOutputError(null);
    try {
      const elements = await waitForTicketElements(staging.current, selectedTickets.length);
      const filename =
        selectedTickets.length === 1 && selectedTickets[0]
          ? selectedTickets[0].number
          : "Adadi-Maryam-selected-tickets";
      await administratorTicketOutput(() => authorize(), elements, mode, filename);
    } catch (e) {
      setOutputError(e instanceof Error ? e : new Error("Ticket output failed. Please retry."));
    } finally {
      setBusy(false);
    }
  }

  function exportData() {
    const text = [
      ["Ticket", "Student", "Department", "Year", "Reference", "Status"].map(csvCell).join(","),
      ...rows.map((t) =>
        [
          t.number,
          t.snapshot.fullName,
          t.snapshot.department,
          t.snapshot.year,
          t.snapshot.reference,
          t.status,
        ]
          .map(csvCell)
          .join(","),
      ),
    ].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "tickets.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <AdminHeading
        title="Digital tickets"
        sub="Issued only through verified administrator approval. Select one or many tickets to print or download as PDF."
      />
      <div className="no-print mb-5 flex flex-wrap gap-3">
        <Input
          aria-label="Search tickets"
          placeholder="Ticket number or student name"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-44 flex-1"
        />
        <select
          aria-label="Department filter"
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="rounded-md border bg-card px-3"
        >
          <option value="">All departments</option>
          {[...new Set(q.data?.map((t) => t.snapshot.department))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <select
          aria-label="Year filter"
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="rounded-md border bg-card px-3"
        >
          <option value="">All years</option>
          {[...new Set(q.data?.map((t) => t.snapshot.year))].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
        <Button variant="outline" onClick={exportData} disabled={!rows.length}>
          <Download />
          CSV
        </Button>
        <Button
          disabled={!selectedTickets.length || busy}
          variant="outline"
          onClick={() => void output("pdf")}
        >
          <Download />
          {busy ? "Preparing…" : `Download PDF (${selectedTickets.length})`}
        </Button>
        <Button disabled={!selectedTickets.length || busy} onClick={() => void output("print")}>
          <Printer />
          {busy ? "Preparing…" : `Print selected (${selectedTickets.length})`}
        </Button>
      </div>
      <ErrorNotice error={q.error ?? outputError} />
      <div className="no-print overflow-x-auto rounded-lg border bg-card">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead className="border-b bg-secondary/50">
            <tr>
              <th className="p-3">
                <div className="flex items-center gap-2">
                  <Checkbox
                    aria-label="Select all visible tickets"
                    checked={allVisibleSelected}
                    disabled={!rows.length}
                    onCheckedChange={(v) => toggleAllVisible(v === true)}
                  />
                  <span>Select</span>
                </div>
              </th>
              {["Ticket", "Student", "Department", "Year", "Status", "Actions"].map((k) => (
                <th key={k} className="p-3">
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} className="border-b last:border-0">
                <td className="p-3">
                  <Checkbox
                    aria-label={`Select ${t.number}`}
                    checked={selected.includes(t.id)}
                    onCheckedChange={(v) =>
                      setSelected((ids) =>
                        v === true
                          ? Array.from(new Set([...ids, t.id]))
                          : ids.filter((id) => id !== t.id),
                      )
                    }
                  />
                </td>
                <td className="p-3 font-mono">{t.number}</td>
                <td className="p-3 font-semibold">{t.snapshot.fullName}</td>
                <td className="p-3">{t.snapshot.department}</td>
                <td className="p-3">{t.snapshot.year}</td>
                <td className="p-3 text-primary">
                  {t.status === "valid" ? "RESERVED" : t.status.toUpperCase()}
                </td>
                <td className="p-3">
                  <Button size="sm" variant="outline" onClick={() => setView(t)}>
                    View ticket
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-8 text-center text-muted-foreground">
            {q.isPending ? "Loading tickets…" : "No issued tickets match these filters."}
          </p>
        )}
      </div>
      <Dialog open={!!view} onOpenChange={(v) => !v && setView(null)}>
        <DialogContent className="max-h-[90svh] max-w-3xl overflow-y-auto">
          <DialogTitle>Digital boarding pass</DialogTitle>
          <DialogDescription>Student ticket and secure verification code.</DialogDescription>
          {view && <BoardingPass ticket={view} controls />}
        </DialogContent>
      </Dialog>
      <div ref={staging} aria-hidden="true" className="ticket-output-staging no-print">
        {selectedTickets.map((t) => (
          <BoardingPass key={t.id} ticket={t} />
        ))}
      </div>
    </>
  );
}
