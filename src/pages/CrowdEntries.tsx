import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSite } from "../hooks/useSite";
import { analyticsApi } from "../api/endpoints";
import DatePicker from "../components/DatePicker";
import { EmptyState, ErrorMessage, Loading } from "../components/StatusMessage";
import { getErrorMessage } from "../utils/errors";
import {
  formatClock,
  formatDuration,
  getRangeForDate,
  pageList,
  toEpochMs,
  todayInTz,
} from "../utils/time";
import type { EntryExitResponse, EntryRecordWithGender } from "../types";

const PAGE_SIZE = 10;

// The Swagger schema has no gender field yet; show it if the backend sends one
const genderOf = (r: EntryRecordWithGender) => {
  const g = (r.gender ?? r.sex ?? "").toString().trim().toLowerCase();
  if (g.startsWith("f")) return "Female";
  if (g.startsWith("m")) return "Male";
  return "--";
};

const AVATAR_COLORS = [
  "bg-teal-100 text-teal-800",
  "bg-amber-100 text-amber-800",
  "bg-sky-100 text-sky-800",
  "bg-rose-100 text-rose-800",
];
const avatarColor = (name: string) =>
  AVATAR_COLORS[
    [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length
  ];

// Exit time and dwell for one record; people still inside have no exit yet ("--")
function exitAndDwell(r: EntryRecordWithGender) {
  const entry = toEpochMs(r.entryUtc);
  const exit = toEpochMs(r.exitUtc) ?? toEpochMs(r.exitLocal);
  const dwell =
    typeof r.dwellMinutes === "number"
      ? r.dwellMinutes
      : entry && exit
        ? (exit - entry) / 60000
        : null;
  return { entry, exit, dwell };
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

export default function CrowdEntries() {
  const { selectedSite, error: sitesError } = useSite();
  const [pickedDate, setPickedDate] = useState<string | null>(null);

  const timeZone = selectedSite?.timezone ?? "UTC";
  const today = todayInTz(timeZone);
  const date = pickedDate && pickedDate <= today ? pickedDate : today;

  // The page number belongs to one site + date; changing either starts again at page 1
  const filterKey = `${selectedSite?.siteId}|${date}`;
  const [pageState, setPageState] = useState({ filterKey: "", page: 1 });
  const page = pageState.filterKey === filterKey ? pageState.page : 1;
  const goToPage = (p: number) => setPageState({ filterKey, page: p });

  const requestKey = `${filterKey}|${page}`;
  const [result, setResult] = useState<{
    key: string;
    data?: EntryExitResponse;
    error?: string;
  }>({
    key: "",
  });

  useEffect(() => {
    if (!selectedSite) return;
    let cancelled = false;
    analyticsApi
      .entryExit({
        siteId: selectedSite.siteId,
        ...getRangeForDate(selectedSite.timezone, date),
        pageNumber: page,
        pageSize: PAGE_SIZE,
      })
      .then((data) => !cancelled && setResult({ key: requestKey, data }))
      .catch(
        (err) =>
          !cancelled &&
          setResult({ key: requestKey, error: getErrorMessage(err) }),
      );
    return () => {
      cancelled = true;
    };
  }, [selectedSite, date, page, requestKey]);

  if (sitesError) return <ErrorMessage text={sitesError} />;
  if (!selectedSite) return <Loading text="Loading sites…" />;

  const isCurrent = result.key === requestKey;
  const data = isCurrent ? result.data : undefined;
  const totalPages = data ? Math.max(1, data.totalPages) : 1;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-medium text-gray-900">Crowd Entries</h1>
        <DatePicker value={date} max={today} onChange={setPickedDate} />
      </div>

      <section className="bg-white rounded-md shadow-[0_1px_2px_rgba(0,0,0,0.06)] overflow-hidden">
        {!isCurrent && <Loading text="Loading entries…" />}
        {isCurrent && result.error && (
          <div className="p-4">
            <ErrorMessage text={result.error} />
          </div>
        )}
        {data && data.records.length === 0 && (
          <EmptyState text="No entries recorded for this site and date." />
        )}

        {data && data.records.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <caption className="sr-only">
                People who entered {selectedSite.name}
              </caption>
              <thead className="bg-[#e6e6e6] text-left text-gray-900">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Sex
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Entry
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Exit
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Dwell Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-gray-600">
                {(data.records as EntryRecordWithGender[]).map((r) => {
                  const { entry, exit, dwell } = exitAndDwell(r);
                  return (
                    <tr
                      key={`${r.personId}-${r.entryUtc}`}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`h-6 w-6 shrink-0 rounded-full flex items-center justify-center text-[10px] font-semibold ${avatarColor(r.personName || "?")}`}
                            aria-hidden="true"
                          >
                            {initials(r.personName || "?")}
                          </span>
                          <span>{r.personName || "Unknown"}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5">{genderOf(r)}</td>
                      <td className="px-4 py-2.5">
                        {entry ? formatClock(entry, timeZone) : "--"}
                      </td>
                      <td className="px-4 py-2.5">
                        {exit ? formatClock(exit, timeZone) : "--"}
                      </td>
                      <td className="px-4 py-2.5">
                        {dwell !== null ? formatDuration(dwell) : "--"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {data && data.totalRecords > 0 && totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-1 text-[13px] text-gray-700"
        >
          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            aria-label="Previous page"
            className="p-1.5 rounded disabled:opacity-30 hover:bg-gray-200"
          >
            <ChevronLeft size={15} />
          </button>
          {pageList(page, totalPages).map((p, i) =>
            p === "…" ? (
              <span
                key={`gap-${i}`}
                className="px-1.5 py-0.5 border border-gray-400 rounded text-xs"
                aria-hidden="true"
              >
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => goToPage(p)}
                aria-label={`Page ${p}`}
                aria-current={p === page ? "page" : undefined}
                className={`min-w-7 px-1.5 py-1 ${
                  p === page
                    ? "font-semibold text-gray-900 border-b-2 border-brand"
                    : "hover:text-gray-900"
                }`}
              >
                {p}
              </button>
            ),
          )}
          <button
            type="button"
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            aria-label="Next page"
            className="p-1.5 rounded disabled:opacity-30 hover:bg-gray-200"
          >
            <ChevronRight size={15} />
          </button>
        </nav>
      )}
    </div>
  );
}
