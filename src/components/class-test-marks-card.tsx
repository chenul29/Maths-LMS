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
      pillClass: "bg-emerald-400/15 text-emerald-300 border-emerald-400/30",
      label: "විශිෂ්ටයි",
    };
  }
  if (pct >= 65) {
    return {
      grade: "B",
      barClass: "bg-gradient-to-t from-blue-600 to-sky-400",
      pillClass: "bg-sky-400/15 text-sky-300 border-sky-400/30",
      label: "ඉතා හොඳයි",
    };
  }
  if (pct >= 50) {
    return {
      grade: "C",
      barClass: "bg-gradient-to-t from-amber-500 to-amber-300",
      pillClass: "bg-amber-400/15 text-amber-300 border-amber-400/30",
      label: "හොඳයි",
    };
  }
  if (pct >= 35) {
    return {
      grade: "S",
      barClass: "bg-gradient-to-t from-orange-600 to-orange-400",
      pillClass: "bg-orange-400/15 text-orange-300 border-orange-400/30",
      label: "සාමාන්‍යයි",
    };
  }
  return {
    grade: "W",
    barClass: "bg-gradient-to-t from-rose-600 to-rose-400",
    pillClass: "bg-rose-500/15 text-rose-300 border-rose-400/30",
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
    <Card className="border-border bg-card/90 p-5 sm:p-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-sky-400/25 bg-sky-400/12 text-sky-300">
            <BarChart3 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-white sm:text-lg">
              පන්ති පරීක්ෂණ ලකුණු
            </h2>
            <p className="text-xs text-slate-400">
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
              className="text-xs font-bold text-sky-300 transition hover:text-amber-300 cursor-pointer"
            >
              සියල්ල →
            </button>
          )}
        </div>
      </div>

      {/* Smart KPI Strip */}
      <div className="mb-5 grid grid-cols-3 gap-2.5 sm:gap-3">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0a1428] p-3 text-center">
          <p className="text-[11px] font-semibold text-slate-400">
            අවසාන ලකුණු
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-sky-300 sm:text-2xl">
            {stats.latest}%
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0a1428] p-3 text-center">
          <p className="text-[11px] font-semibold text-slate-400">
            වැඩිම ලකුණු
          </p>
          <p className="mt-0.5 text-xl font-extrabold text-emerald-400 sm:text-2xl">
            {stats.highest}%
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#0a1428] p-3 text-center">
          <p className="text-[11px] font-semibold text-slate-400">
            ප්‍රගතිය
          </p>
          <p
            className={`mt-0.5 inline-flex items-center gap-1 text-xl font-extrabold sm:text-2xl ${
              stats.trend >= 0 ? "text-emerald-400" : "text-rose-400"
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
      <div className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#091225] to-[#0c1831] p-4">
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
                    isSelected ? "scale-110 text-amber-300" : "text-slate-400 group-hover:text-slate-200"
                  }`}
                >
                  {pct}%
                </span>
                <div className="relative flex h-32 w-full max-w-[44px] items-end rounded-xl bg-white/[0.05] p-0.5">
                  {/* Class average marker line */}
                  {m.class_average !== null && (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-dashed border-white/40"
                      style={{ bottom: `${Math.min(100, m.class_average)}%` }}
                      title={`පන්ති සාමාන්‍යය: ${m.class_average}%`}
                    />
                  )}
                  <div
                    style={{ height: `${Math.max(8, pct)}%` }}
                    className={`w-full rounded-lg transition-all duration-500 ${info.barClass} ${
                      isSelected
                        ? "ring-2 ring-amber-300 ring-offset-1 ring-offset-[#0b152a] shadow-md"
                        : "opacity-80 group-hover:opacity-100"
                    }`}
                  />
                </div>
                <span
                  className={`text-[10px] font-bold sm:text-[11px] ${
                    isSelected ? "text-sky-300" : "text-slate-400"
                  }`}
                >
                  T{idx + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* Grade Legend */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5 text-[10px] text-slate-400">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-400" /> A (75+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-sky-400" /> B (65+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-300" /> C (50+)
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-orange-400" /> S (35+)
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <span className="w-3 border-t-2 border-dashed border-white/45" />
            පන්ති සාමාන්‍යය
          </span>
        </div>
      </div>

      {/* Selected Test Detail Panel */}
      {selected && (
        <div className="mt-4 rounded-2xl border border-sky-400/20 bg-sky-400/[0.05] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-sm font-extrabold text-white">
                {selected.test_name_si} — {selected.topic_si}
              </p>
              <p className="text-xs text-slate-400">
                දිනය: {selected.test_date}
                {selected.class_average !== null &&
                  ` · පන්ති සාමාන්‍යය: ${selected.class_average}%`}
              </p>
            </div>
            <Badge
              tone={
                Math.round((selected.marks / selected.max_marks) * 100) >= 65
                  ? "success"
                  : Math.round((selected.marks / selected.max_marks) * 100) >= 50
                  ? "gold"
                  : "red"
              }
            >
              {selected.marks} / {selected.max_marks} (
              {getOlGrade(Math.round((selected.marks / selected.max_marks) * 100)).grade})
            </Badge>
          </div>
          {selected.remark_si && (
            <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-slate-300">
              <MessageSquareQuote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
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
              <tr className="border-b border-white/[0.09] text-slate-400">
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
                    className={`border-b border-white/[0.05] transition cursor-pointer hover:bg-white/[0.04] ${
                      selected?.id === m.id ? "bg-sky-400/[0.08]" : ""
                    }`}
                  >
                    <td className="py-2.5 pr-3 font-bold text-slate-100">
                      {m.test_name_si}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-400">
                      {m.topic_si}
                    </td>
                    <td className="py-2.5 pr-3 text-slate-400">
                      {m.test_date}
                    </td>
                    <td className="py-2.5 pr-3 text-right font-extrabold text-sky-300">
                      {m.marks}/{m.max_marks}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-slate-400">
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
