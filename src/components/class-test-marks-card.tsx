"use client";

import { useMemo, useState } from "react";
import { Award, TrendingDown, TrendingUp, BarChart3, MessageSquareQuote } from "lucide-react";
import type { ClassTestMark } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function getOlGrade(pct: number): {
  grade: string;
  barClass: string;
  pillClass: string;
  label: string;
} {
  if (pct >= 75) {
    return {
      grade: "A",
      barClass: "bg-gradient-to-t from-emerald-600 to-emerald-400",
      pillClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
      label: "විශිෂ්ටයි",
    };
  }
  if (pct >= 65) {
    return {
      grade: "B",
      barClass: "bg-gradient-to-t from-blue-600 to-blue-400",
      pillClass: "bg-blue-100 text-blue-800 border-blue-200",
      label: "ඉතා හොඳයි",
    };
  }
  if (pct >= 50) {
    return {
      grade: "C",
      barClass: "bg-gradient-to-t from-amber-500 to-amber-300",
      pillClass: "bg-amber-100 text-amber-800 border-amber-200",
      label: "හොඳයි",
    };
  }
  if (pct >= 35) {
    return {
      grade: "S",
      barClass: "bg-gradient-to-t from-orange-500 to-orange-300",
      pillClass: "bg-orange-100 text-orange-800 border-orange-200",
      label: "සාමාන්‍යයි",
    };
  }
  return {
    grade: "W",
    barClass: "bg-gradient-to-t from-red-600 to-red-400",
    pillClass: "bg-red-100 text-red-800 border-red-200",
    label: "වැඩි උත්සාහයක්",
  };
}

export function ClassTestMarksCard({
  marks,
  compact = false,
  onViewAll,
}: {
  marks: ClassTestMark[];
  compact?: boolean;
  onViewAll?: () => void;
}) {
  const sortedMarks = useMemo(
    () =>
      [...marks].sort((a, b) =>
        a.test_date.localeCompare(b.test_date)
      ),
    [marks]
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    sortedMarks.length > 0 ? sortedMarks[sortedMarks.length - 1].id : null
  );

  const stats = useMemo(() => {
    if (sortedMarks.length === 0) {
      return { avg: 0, highest: 0, latest: 0, trend: 0, avgGrade: getOlGrade(0) };
    }
    const pcts = sortedMarks.map((m) =>
      m.max_marks > 0 ? Math.round((m.marks / m.max_marks) * 100) : 0
    );
    const avg = Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length);
    const highest = Math.max(...pcts);
    const latest = pcts[pcts.length - 1];
    const prev = pcts.length > 1 ? pcts[pcts.length - 2] : latest;
    const trend = latest - prev;
    return { avg, highest, latest, trend, avgGrade: getOlGrade(avg) };
  }, [sortedMarks]);

  const selected =
    sortedMarks.find((m) => m.id === selectedId) ??
    sortedMarks[sortedMarks.length - 1] ??
    null;

  if (sortedMarks.length === 0) {
    return (
      <Card className="p-6 text-center text-sm text-muted-foreground">
        පන්ති පරීක්ෂණ ලකුණු තවමත් ඇතුළත් කර නොමැත.
      </Card>
    );
  }

  return (
    <Card className="border-border bg-white p-5 sm:p-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BarChart3 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-foreground sm:text-lg">
              පන්ති පරීක්ෂණ ලකුණු
            </h2>
            <p className="text-xs text-muted-foreground">
              පරීක්ෂණයක් මත ක්ලික් කර විස්තර බලන්න
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-extrabold ${stats.avgGrade.pillClass}`}
          >
            <Award className="h-3.5 w-3.5" />
            සාමාන්‍යය: {stats.avg}% ({stats.avgGrade.grade})
          </span>
          {compact && onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-bold text-primary hover:text-accent cursor-pointer"
            >
              සියල්ල →
            </button>
          )}
        </div>
      </div>

      {/* Smart KPI Strip */}
      <div className="mb-5 grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-2xl border border-border/70 bg-[#fffaf5] p-3 text-center">
          <p className="text-[11px] font-semibold text-muted-foreground">
            අවසාන ලකුණු
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-primary sm:text-2xl">
            {stats.latest}%
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-[#fffaf5] p-3 text-center">
          <p className="text-[11px] font-semibold text-muted-foreground">
            වැඩිම ලකුණු
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-emerald-700 sm:text-2xl">
            {stats.highest}%
          </p>
        </div>
        <div className="rounded-2xl border border-border/70 bg-[#fffaf5] p-3 text-center">
          <p className="text-[11px] font-semibold text-muted-foreground">
            ප්‍රගතිය
          </p>
          <p
            className={`mt-0.5 inline-flex items-center gap-1 text-xl font-extrabold sm:text-2xl ${
              stats.trend >= 0 ? "text-emerald-700" : "text-red-600"
            }`}
          >
            {stats.trend >= 0 ? (
              <TrendingUp className="h-4.5 w-4.5" />
            ) : (
              <TrendingDown className="h-4.5 w-4.5" />
            )}
            {stats.trend >= 0 ? `+${stats.trend}` : stats.trend}%
          </p>
        </div>
      </div>

      {/* Interactive Bar Chart */}
      <div className="rounded-2xl border border-border/70 bg-gradient-to-b from-[#fffaf5] to-white p-4">
        <div className="flex h-44 items-end gap-2.5 sm:gap-4">
          {sortedMarks.map((m, idx) => {
            const pct =
              m.max_marks > 0 ? Math.round((m.marks / m.max_marks) * 100) : 0;
            const info = getOlGrade(pct);
            const isSelected = selected?.id === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedId(m.id)}
                className="group flex h-full flex-1 flex-col items-center justify-end gap-1.5 cursor-pointer"
                title={`${m.test_name_si}: ${pct}%`}
              >
                <span
                  className={`text-[11px] font-extrabold transition ${
                    isSelected ? "text-primary scale-110" : "text-muted-foreground"
                  }`}
                >
                  {pct}%
                </span>
                <div className="relative flex h-32 w-full max-w-[44px] items-end rounded-xl bg-muted/60 p-0.5">
                  {/* Class average marker line */}
                  {m.class_average !== null && (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-foreground/40"
                      style={{ bottom: `${Math.min(100, m.class_average)}%` }}
                      title={`පන්ති සාමාන්‍යය: ${m.class_average}%`}
                    />
                  )}
                  <div
                    style={{ height: `${Math.max(8, pct)}%` }}
                    className={`w-full rounded-lg transition-all duration-300 ${info.barClass} ${
                      isSelected
                        ? "ring-2 ring-primary ring-offset-1"
                        : "opacity-85 group-hover:opacity-100"
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] font-bold sm:text-[11px] ${
                    isSelected ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  T{idx + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grade Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-[10px] text-muted-foreground">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> A (75+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-blue-500" /> B (65+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-400" /> C (50+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-orange-400" /> S (35+)
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 border-t-2 border-dashed border-foreground/50" />
            පන්ති සාමාන්‍යය
          </span>
        </div>
      </div>

      {/* Selected Test Detail Panel */}
      {selected && (
        <div className="mt-4 rounded-2xl border border-primary/15 bg-primary/[0.03] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-extrabold text-primary">
                {selected.test_name_si} — {selected.topic_si}
              </p>
              <p className="text-xs text-muted-foreground">
                දිනය: {selected.test_date}
                {selected.class_average !== null &&
                  ` · පන්ති සාමාන්‍යය: ${selected.class_average}%`}
              </p>
            </div>
            <Badge
              tone={
                Math.round((selected.marks / selected.max_marks) * 100) >= 65
                  ? "orange"
                  : "red"
              }
            >
              {selected.marks} / {selected.max_marks} (
              {getOlGrade(Math.round((selected.marks / selected.max_marks) * 100)).grade})
            </Badge>
          </div>
          {selected.remark_si && (
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-foreground/85">
              <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
              {selected.remark_si}
            </p>
          )}
        </div>
      )}

      {/* Full Table (in full tab view) */}
      {!compact && (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[460px] text-left text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="py-2 pr-3 font-bold">පරීක්ෂණය</th>
                <th className="py-2 pr-3 font-bold">මාතෘකාව</th>
                <th className="py-2 pr-3 font-bold">දිනය</th>
                <th className="py-2 pr-3 text-right font-bold">ලකුණු</th>
                <th className="py-2 pr-3 text-right font-bold">සාමාන්‍යය</th>
                <th className="py-2 text-right font-bold">ශ්‍රේණිය</th>
              </tr>
            </thead>
            <tbody>
              {[...sortedMarks].reverse().map((m) => {
                const pct =
                  m.max_marks > 0 ? Math.round((m.marks / m.max_marks) * 100) : 0;
                const info = getOlGrade(pct);
                return (
                  <tr
                    key={m.id}
                    onClick={() => setSelectedId(m.id)}
                    className={`border-b border-border/50 transition cursor-pointer hover:bg-[#fffaf5] ${
                      selected?.id === m.id ? "bg-primary/[0.04]" : ""
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-bold text-foreground">
                      {m.test_name_si}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {m.topic_si}
                    </td>
                    <td className="py-2.5 pr-3 text-muted-foreground">
                      {m.test_date}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-extrabold text-primary">
                      {m.marks}/{m.max_marks}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-muted-foreground">
                      {m.class_average !== null ? `${m.class_average}%` : "—"}
                    </td>
                    <td className="py-2.5 text-right">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-extrabold ${info.pillClass}`}
                      >
                        {info.grade}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
