"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageCircle,
  Receipt,
  Wallet,
} from "lucide-react";
import type { ClassPayment, PaymentStatus, Profile } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/lib/site-config";

const MONTHS_META = [
  { num: "01", si: "ජනවාරි", short: "Jan" },
  { num: "02", si: "පෙබරවාරි", short: "Feb" },
  { num: "03", si: "මාර්තු", short: "Mar" },
  { num: "04", si: "අප්‍රේල්", short: "Apr" },
  { num: "05", si: "මැයි", short: "May" },
  { num: "06", si: "ජූනි", short: "Jun" },
  { num: "07", si: "ජූලි", short: "Jul" },
  { num: "08", si: "අගෝස්තු", short: "Aug" },
  { num: "09", si: "සැප්තැම්බර්", short: "Sep" },
  { num: "10", si: "ඔක්තෝබර්", short: "Oct" },
  { num: "11", si: "නොවැම්බර්", short: "Nov" },
  { num: "12", si: "දෙසැම්බර්", short: "Dec" },
];

const STATUS_META: Record<
  PaymentStatus,
  {
    label: string;
    short: string;
    cardClass: string;
    badgeClass: string;
    dotClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  paid: {
    label: "ගෙවා ඇත",
    short: "Paid",
    cardClass:
      "border-emerald-400/25 bg-emerald-500/[0.06] hover:border-emerald-400/50 hover:bg-emerald-500/[0.11]",
    badgeClass: "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
    dotClass: "bg-emerald-400",
    Icon: CheckCircle2,
  },
  pending: {
    label: "තහවුරු වෙමින්",
    short: "Pending",
    cardClass:
      "border-amber-400/25 bg-amber-400/[0.06] hover:border-amber-400/50 hover:bg-amber-400/[0.11]",
    badgeClass: "border-amber-400/30 bg-amber-400/15 text-amber-300",
    dotClass: "bg-amber-400",
    Icon: Clock,
  },
  unpaid: {
    label: "ගෙවා නොමැත",
    short: "Unpaid",
    cardClass:
      "border-rose-400/25 bg-rose-500/[0.06] hover:border-rose-400/50 hover:bg-rose-500/[0.11]",
    badgeClass: "border-rose-400/30 bg-rose-500/15 text-rose-300",
    dotClass: "bg-rose-400",
    Icon: AlertCircle,
  },
};

function formatLkr(amount: number): string {
  return `රු. ${amount.toLocaleString("en-US")}`;
}

export function ClassPaymentsCard({
  payments = [],
  student,
  compact = false,
  onViewAll,
  isDemoMode = false,
}: {
  payments?: ClassPayment[];
  student: Profile;
  compact?: boolean;
  onViewAll?: () => void;
  isDemoMode?: boolean;
}) {
  const years = useMemo(() => {
    const set = new Set<string>();
    for (const p of payments) {
      const y = p.month_key.slice(0, 4);
      if (/^\d{4}$/.test(y)) set.add(y);
    }
    const list = Array.from(set).sort((a, b) => b.localeCompare(a));
    return list.length > 0 ? list : [student.ol_year || String(new Date().getFullYear())];
  }, [payments, student.ol_year]);

  const [selectedYear, setSelectedYear] = useState<string>(years[0]);

  const yearMap = useMemo(() => {
    const map = new Map<string, ClassPayment>();
    for (const p of payments) {
      if (p.month_key.startsWith(`${selectedYear}-`)) {
        map.set(p.month_key, p);
      }
    }
    return map;
  }, [payments, selectedYear]);

  const months = useMemo(
    () =>
      MONTHS_META.map((m) => {
        const key = `${selectedYear}-${m.num}`;
        const record = yearMap.get(key) ?? null;
        return { ...m, key, record };
      }),
    [selectedYear, yearMap]
  );

  const stats = useMemo(() => {
    const recorded = months.map((m) => m.record).filter(Boolean) as ClassPayment[];
    const paid = recorded.filter((r) => r.status === "paid");
    const pending = recorded.filter((r) => r.status === "pending");
    const unpaid = recorded.filter((r) => r.status === "unpaid");
    const totalPaid = paid.reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
    return {
      paidCount: paid.length,
      pendingCount: pending.length,
      unpaidCount: unpaid.length,
      totalRecorded: recorded.length,
      totalPaid,
    };
  }, [months]);

  const defaultSelectedKey = useMemo(() => {
    const due = months.find((m) => m.record?.status === "unpaid");
    if (due) return due.key;
    const pend = months.find((m) => m.record?.status === "pending");
    if (pend) return pend.key;
    const lastPaid = [...months].reverse().find((m) => m.record?.status === "paid");
    return lastPaid?.key ?? months[0].key;
  }, [months]);

  const [selectedKey, setSelectedKey] = useState<string>(defaultSelectedKey);
  const selectedMonth =
    months.find((m) => m.key === selectedKey) ??
    months.find((m) => m.key === defaultSelectedKey) ??
    months[0];

  const hasAnyRecords = payments.length > 0;

  if (compact) {
    return (
      <Card className="border-border bg-card/90 p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/25 bg-emerald-400/12 text-emerald-300">
              <Wallet className="h-4.5 w-4.5" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-white sm:text-base">
                පන්ති ගාස්තු ({selectedYear})
              </h2>
              <p className="text-[11px] text-slate-400">
                මාසික ගෙවීම් තත්ත්වය
              </p>
            </div>
          </div>

          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-bold text-sky-300 transition hover:text-amber-300 cursor-pointer"
            >
              විස්තර →
            </button>
          )}
        </div>

        {!hasAnyRecords ? (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {months.map((m) => (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => {
                    setSelectedKey(m.key);
                    onViewAll?.();
                  }}
                  className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0a1428]/70 px-2 py-2.5 text-center transition hover:border-sky-400/35 cursor-pointer"
                  title={`${m.si} ${selectedYear}: වාර්තා නොමැත`}
                >
                  <span className="text-xs font-bold text-slate-300">
                    {m.short}
                  </span>
                  <span className="mt-1 text-[9px] font-semibold text-slate-500">
                    —
                  </span>
                </button>
              ))}
            </div>
            <p className="text-center text-[11px] text-slate-400">
              පන්ති ගාස්තු වාර්තා තවමත් ඇතුළත් කර නොමැත.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 font-bold text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                ගෙවූ: {stats.paidCount}
              </span>
              {stats.pendingCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-1 font-bold text-amber-300">
                  <Clock className="h-3.5 w-3.5" />
                  තහවුරු වෙමින්: {stats.pendingCount}
                </span>
              )}
              {stats.unpaidCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-2.5 py-1 font-bold text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5" />
                  ගෙවීමට ඇති: {stats.unpaidCount}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {months.map((m) => {
                const status = m.record?.status;
                const meta = status ? STATUS_META[status] : null;
                const Icon = meta?.Icon;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => {
                      setSelectedKey(m.key);
                      onViewAll?.();
                    }}
                    className={`flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition cursor-pointer ${
                      meta
                        ? meta.cardClass
                        : "border-dashed border-white/10 bg-[#0a1428]/60 text-slate-500 hover:border-white/25"
                    }`}
                    title={
                      m.record
                        ? `${m.si} ${selectedYear}: ${meta?.label}`
                        : `${m.si} ${selectedYear}: වාර්තා නොමැත`
                    }
                  >
                    <span className="text-xs font-extrabold text-slate-100">
                      {m.short}
                    </span>
                    {Icon ? (
                      <span
                        className={`mt-1 inline-flex items-center gap-0.5 text-[9px] font-bold ${
                          status === "paid"
                            ? "text-emerald-300"
                            : status === "pending"
                            ? "text-amber-300"
                            : "text-rose-300"
                        }`}
                      >
                        <Icon className="h-3 w-3" />
                        {status === "paid"
                          ? "Paid"
                          : status === "pending"
                          ? "Pending"
                          : "Unpaid"}
                      </span>
                    ) : (
                      <span className="mt-1 text-[9px] font-semibold text-slate-500">
                        —
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </Card>
    );
  }

  // Full Payments View
  const whatsappPayHref = `${SITE_CONFIG.contact.whatsapp}?text=${encodeURIComponent(
    `ආයුබෝවන්,\nනම: ${student.full_name}\nදුරකථන: ${student.mobile_number}\nBatch: ${student.ol_year} O/L\n${selectedMonth.si} ${selectedYear} පන්ති ගාස්තු ගෙවීම පිළිබඳ විස්තර / රිසිට්පත මෙයින් යොමු කරමි.`
  )}`;

  return (
    <div className="space-y-5">
      {/* Header & Year Switcher */}
      <Card className="border-border bg-card/90 p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/25 bg-emerald-400/12 text-emerald-300">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-white sm:text-xl">
                මාසික පන්ති ගාස්තු විස්තර
              </h2>
              <p className="text-xs text-slate-400 sm:text-sm">
                මාසය මත ක්ලික් කර ගෙවීම් දිනය සහ රිසිට්පත් විස්තර බලන්න.
              </p>
            </div>
          </div>

          {years.length > 1 && (
            <div className="flex gap-1.5 rounded-full border border-white/[0.08] bg-[#0a1428] p-1">
              {years.map((y) => (
                <button
                  key={y}
                  type="button"
                  onClick={() => setSelectedYear(y)}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold transition cursor-pointer ${
                    selectedYear === y
                      ? "bg-sky-500 text-[#061224] shadow-sm"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {y}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary KPI Cards */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              ගෙවූ මාස
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-white">
              {stats.paidCount}
              <span className="text-sm font-semibold text-slate-400">
                {" "}
                / {stats.totalRecorded || 12}
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
              <AlertCircle className="h-4 w-4" />
              ගෙවීමට ඇති / තහවුරු වෙමින්
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-white">
              {stats.unpaidCount + stats.pendingCount}
              <span className="ml-1.5 text-xs font-medium text-slate-400">
                ({stats.unpaidCount} ගෙවා නැත · {stats.pendingCount} pending)
              </span>
            </p>
          </div>

          <div className="rounded-2xl border border-sky-400/20 bg-sky-500/[0.06] p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-sky-300">
              <Wallet className="h-4 w-4" />
              මුළු ගෙවූ මුදල ({selectedYear})
            </p>
            <p className="mt-1.5 text-2xl font-extrabold text-amber-300">
              {formatLkr(stats.totalPaid)}
            </p>
          </div>
        </div>
      </Card>

      {isDemoMode && (
        <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs leading-relaxed text-amber-200">
          <strong>ආදර්ශ දත්ත:</strong> සැබෑ ගෙවීම් දත්ත සක්‍රීය කිරීමට <code className="rounded bg-black/30 px-1.5 py-0.5">supabase/class_payments_table.sql</code> Supabase SQL Editor හි ධාවනය කරන්න.
        </div>
      )}

      {/* 12-Month Payment Grid — Always Shows All 12 Months */}
      <Card className="border-border bg-card/90 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-white sm:text-base">
            <CalendarDays className="h-4 w-4 text-sky-400" />
            {selectedYear} මාසික ගෙවීම් සටහන (මාස 12)
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              ගෙවා ඇත
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              තහවුරු වෙමින්
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-400" />
              ගෙවා නොමැත
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {months.map((m) => {
            const record = m.record;
            const status = record?.status;
            const meta = status ? STATUS_META[status] : null;
            const Icon = meta?.Icon;
            const isSelected = selectedMonth.key === m.key;

            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setSelectedKey(m.key)}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition cursor-pointer ${
                  meta
                    ? meta.cardClass
                    : "border-dashed border-white/12 bg-[#0a1428]/70 hover:border-white/25"
                } ${
                  isSelected
                    ? "ring-2 ring-sky-400/80 ring-offset-2 ring-offset-[#0e182f]"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-white">
                      {m.si}
                    </p>
                    <p className="text-[11px] font-medium text-slate-400">
                      {m.short} {selectedYear}
                    </p>
                  </div>
                  {Icon && (
                    <Icon
                      className={`h-4.5 w-4.5 shrink-0 ${
                        status === "paid"
                          ? "text-emerald-400"
                          : status === "pending"
                          ? "text-amber-400"
                          : "text-rose-400"
                      }`}
                    />
                  )}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-slate-200">
                    {record ? formatLkr(record.amount) : "—"}
                  </span>
                  {meta ? (
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium text-slate-500">
                      වාර්තා නැත
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {!hasAnyRecords && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0a1428] px-4 py-3 text-xs text-slate-300">
          <span>
            ගුරුතුමා ඔබගේ මාසික ගෙවීම් යාවත්කාලීන කළ පසු මෙහි එක් එක් මාසයේ තත්ත්වය දිස්වනු ඇත.
          </span>
          <Button asChild variant="outline" size="sm">
            <a
              href={whatsappPayHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400" />
              WhatsApp විමසන්න
            </a>
          </Button>
        </div>
      )}

      {/* Selected Month Detail Card */}
      {hasAnyRecords && (
        <Card className="border-sky-400/20 bg-gradient-to-r from-[#0c1a33] to-[#0e1d38] p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Receipt className="h-4 w-4 text-sky-400" />
                <h4 className="text-base font-extrabold text-white">
                  {selectedMonth.si} {selectedYear}
                </h4>
                {selectedMonth.record ? (
                  <Badge
                    tone={
                      selectedMonth.record.status === "paid"
                        ? "success"
                        : selectedMonth.record.status === "pending"
                        ? "gold"
                        : "red"
                    }
                  >
                    {STATUS_META[selectedMonth.record.status].label}
                  </Badge>
                ) : (
                  <Badge tone="sky">වාර්තා නොමැත</Badge>
                )}
              </div>

              {selectedMonth.record ? (
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-300">
                  <span>
                    මුදල:{" "}
                    <strong className="text-white">
                      {formatLkr(selectedMonth.record.amount)}
                    </strong>
                  </span>
                  {selectedMonth.record.paid_date && (
                    <span>
                      ගෙවූ දිනය:{" "}
                      <strong className="text-white">
                        {selectedMonth.record.paid_date}
                      </strong>
                    </span>
                  )}
                  {selectedMonth.record.method && (
                    <span>
                      ක්‍රමය:{" "}
                      <strong className="text-white">
                        {selectedMonth.record.method}
                      </strong>
                    </span>
                  )}
                  {selectedMonth.record.receipt_no && (
                    <span>
                      රිසිට් අංකය:{" "}
                      <strong className="font-mono text-sky-300">
                        {selectedMonth.record.receipt_no}
                      </strong>
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  මෙම මාසය සඳහා ගෙවීම් වාර්තාවක් තවමත් ඇතුළත් කර නොමැත.
                </p>
              )}

              {selectedMonth.record?.note_si && (
                <p className="text-xs text-amber-200/90">
                  {selectedMonth.record.note_si}
                </p>
              )}
            </div>

            {selectedMonth.record?.status !== "paid" && (
              <Button
                asChild
                size="sm"
                className="shrink-0 bg-emerald-500 text-[#04130d] hover:bg-emerald-400"
              >
                <a
                  href={whatsappPayHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp හරහා රිසිට්පත යවන්න
                </a>
              </Button>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
