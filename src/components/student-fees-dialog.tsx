"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Save,
} from "lucide-react";
import type { ClassPayment, PaymentStatus, Profile } from "@/lib/types";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const MONTHS = [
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

const YEAR_OPTIONS = ["2026", "2027", "2028"];

const STATUS_STYLE: Record<
  PaymentStatus,
  {
    label: string;
    boxClass: string;
    badgeClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  paid: {
    label: "Collected",
    boxClass: "border-emerald-400/35 bg-emerald-500/[0.09]",
    badgeClass: "border-emerald-400/30 bg-emerald-400/15 text-emerald-300",
    Icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    boxClass: "border-amber-400/35 bg-amber-400/[0.09]",
    badgeClass: "border-amber-400/30 bg-amber-400/15 text-amber-300",
    Icon: Clock,
  },
  unpaid: {
    label: "Not Paid",
    boxClass: "border-rose-400/25 bg-rose-500/[0.07]",
    badgeClass: "border-rose-400/30 bg-rose-500/15 text-rose-300",
    Icon: AlertCircle,
  },
};

const METHOD_PRESETS = [
  "Methwin - Cash",
  "Siyas - Cash",
  "Bank Transfer",
  "Online",
];

interface StudentFeesDialogProps {
  student: Profile | null;
  payments: ClassPayment[];
  isDemoMode: boolean;
  onClose: () => void;
  onPaymentSaved: (payment: ClassPayment) => void;
}

export function StudentFeesDialog({
  student,
  payments = [],
  isDemoMode,
  onClose,
  onPaymentSaved,
}: StudentFeesDialogProps) {
  const defaultYear = useMemo(() => {
    const first = payments[0]?.month_key.slice(0, 4);
    if (first && YEAR_OPTIONS.includes(first)) return first;
    const cur = String(new Date().getFullYear());
    return YEAR_OPTIONS.includes(cur) ? cur : "2026";
  }, [payments]);

  const [selectedYear, setSelectedYear] = useState<string>(defaultYear);
  const [defaultAmount, setDefaultAmount] = useState("2500");
  const [busyMonth, setBusyMonth] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState("2500");
  const [editPaidDate, setEditPaidDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [editMethod, setEditMethod] = useState("Methwin - Cash");
  const [editReceipt, setEditReceipt] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editStatus, setEditStatus] = useState<PaymentStatus>("paid");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const monthMap = useMemo(() => {
    const map = new Map<string, ClassPayment>();
    for (const p of payments) {
      if (p.month_key.startsWith(`${selectedYear}-`)) {
        map.set(p.month_key, p);
      }
    }
    return map;
  }, [payments, selectedYear]);

  const summary = useMemo(() => {
    const list = Array.from(monthMap.values());
    const paid = list.filter((p) => p.status === "paid");
    const pending = list.filter((p) => p.status === "pending");
    const unpaid = list.filter((p) => p.status === "unpaid");
    const total = paid.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
    return {
      paidCount: paid.length,
      pendingCount: pending.length,
      unpaidCount: unpaid.length,
      totalPaid: total,
    };
  }, [monthMap]);

  function openMonthEditor(monthNum: string, monthSi: string) {
    const key = `${selectedYear}-${monthNum}`;
    const existing = monthMap.get(key);
    setEditingKey(key);
    setEditStatus(existing?.status ?? "paid");
    setEditAmount(String(existing?.amount ?? (Number(defaultAmount) || 2500)));
    setEditPaidDate(existing?.paid_date ?? new Date().toISOString().slice(0, 10));
    setEditMethod(existing?.method ?? "Methwin - Cash");
    setEditReceipt(existing?.receipt_no ?? "");
    setEditNote(existing?.note_si ?? "");
    setError(null);
    setSuccess(null);
  }

  async function savePaymentStatus({
    monthNum,
    monthSi,
    status,
    amount,
    paidDate,
    method,
    receiptNo,
    noteSi,
  }: {
    monthNum: string;
    monthSi: string;
    status: PaymentStatus;
    amount: number;
    paidDate: string | null;
    method: string | null;
    receiptNo: string | null;
    noteSi: string | null;
  }) {
    if (!student) return;
    const key = `${selectedYear}-${monthNum}`;
    const label = `${monthSi} ${selectedYear}`;
    setError(null);
    setSuccess(null);
    setBusyMonth(key);

    try {
      const normalizedPaidDate =
        status === "paid" ? paidDate || new Date().toISOString().slice(0, 10) : null;

      if (isDemoMode) {
        onPaymentSaved({
          id: monthMap.get(key)?.id ?? `pay-${student.id}-${key}`,
          user_id: student.id,
          month_key: key,
          month_label_si: label,
          amount,
          status,
          paid_date: normalizedPaidDate,
          method: status === "unpaid" ? null : method,
          receipt_no: status === "paid" ? receiptNo : null,
          note_si: noteSi,
        });
        setSuccess(`${label} — ${STATUS_STYLE[status].label} ලෙස යාවත්කාලීන කරන ලදී.`);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Supabase සම්බන්ධතාවය ලබා ගත නොහැක.");
        return;
      }

      const { data, error: upsertError } = await supabase
        .from("class_payments")
        .upsert(
          {
            user_id: student.id,
            month_key: key,
            month_label_si: label,
            amount,
            status,
            paid_date: normalizedPaidDate,
            method: status === "unpaid" ? null : method,
            receipt_no: status === "paid" ? receiptNo : null,
            note_si: noteSi,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,month_key" }
        )
        .select("*")
        .single();

      if (upsertError) {
        setError(
          upsertError.code === "42P01" || upsertError.code === "PGRST205"
            ? "class_payments වගුව තවමත් Supabase හි සාදා නැත. supabase/class_payments_table.sql SQL Editor හි ධාවනය කරන්න."
            : `ගාස්තු සුරැකීමේ ගැටලුවක්: ${upsertError.message}`
        );
        return;
      }

      onPaymentSaved(data as ClassPayment);
      setSuccess(`${label} — ${STATUS_STYLE[status].label} ලෙස සුරකින ලදී.`);
    } finally {
      setBusyMonth(null);
    }
  }

  async function handleQuickStatus(
    monthNum: string,
    monthSi: string,
    nextStatus: PaymentStatus
  ) {
    const key = `${selectedYear}-${monthNum}`;
    const existing = monthMap.get(key);
    const amount = existing?.amount ?? (Number(defaultAmount) || 0);
    await savePaymentStatus({
      monthNum,
      monthSi,
      status: nextStatus,
      amount,
      paidDate:
        nextStatus === "paid"
          ? existing?.paid_date ?? new Date().toISOString().slice(0, 10)
          : null,
      method: existing?.method ?? "Methwin - Cash",
      receiptNo: existing?.receipt_no ?? null,
      noteSi: existing?.note_si ?? null,
    });
  }

  async function handleSaveEditor(e: React.FormEvent) {
    e.preventDefault();
    if (!editingKey) return;
    const monthNum = editingKey.slice(5, 7);
    const meta = MONTHS.find((m) => m.num === monthNum);
    if (!meta) return;

    const parsedAmount = Number(editAmount);
    if (Number.isNaN(parsedAmount) || parsedAmount < 0) {
      setError("නිවැරදි මුදල් අගයක් ඇතුළත් කරන්න.");
      return;
    }

    await savePaymentStatus({
      monthNum: meta.num,
      monthSi: meta.si,
      status: editStatus,
      amount: parsedAmount,
      paidDate: editStatus === "paid" ? editPaidDate : null,
      method: editMethod.trim() || null,
      receiptNo: editReceipt.trim() || null,
      noteSi: editNote.trim() || null,
    });
  }

  const editingMeta = editingKey
    ? MONTHS.find((m) => `${selectedYear}-${m.num}` === editingKey)
    : null;

  return (
    <Dialog
      open={Boolean(student)}
      onOpenChange={(open) => {
        if (!open) {
          setEditingKey(null);
          setError(null);
          setSuccess(null);
          onClose();
        }
      }}
    >
      <DialogContent
        className="max-w-4xl"
        title={student ? `${student.full_name} — පන්ති ගාස්තු` : "පන්ති ගාස්තු"}
        description={
          student
            ? `${student.ol_year} O/L · ${student.mobile_number} · Collected: ${summary.paidCount}/12 · Total: රු. ${summary.totalPaid.toLocaleString("en-US")}`
            : undefined
        }
      >
        <div className="max-h-[76vh] space-y-4 overflow-y-auto pr-1">
          {/* Controls Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#091225] p-3.5">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-sky-400" />
              <span className="text-xs font-bold text-slate-300">වර්ෂය:</span>
              <div className="flex gap-1 rounded-full border border-white/10 bg-[#060c1a] p-0.5">
                {YEAR_OPTIONS.map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => {
                      setSelectedYear(y);
                      setEditingKey(null);
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold transition cursor-pointer ${
                      selectedYear === y
                        ? "bg-sky-500 text-[#061224]"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {y}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Label htmlFor="defaultMonthlyFee" className="text-xs text-slate-300">
                මාසික ගාස්තුව (රු.):
              </Label>
              <Input
                id="defaultMonthlyFee"
                type="number"
                min="0"
                value={defaultAmount}
                onChange={(e) => setDefaultAmount(e.target.value)}
                className="h-8 w-28 text-xs font-bold"
              />
            </div>
          </div>

          {/* Summary Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Collected: {summary.paidCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-3 py-1 text-amber-300">
              <Clock className="h-3.5 w-3.5" />
              Pending: {summary.pendingCount}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/25 bg-rose-500/10 px-3 py-1 text-rose-300">
              <AlertCircle className="h-3.5 w-3.5" />
              Not Paid: {summary.unpaidCount}
            </span>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/12 p-3 text-xs text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/12 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>{success}</span>
            </div>
          )}

          {/* 12-Month Interactive Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {MONTHS.map((m) => {
              const key = `${selectedYear}-${m.num}`;
              const record = monthMap.get(key);
              const status = record?.status;
              const style = status ? STATUS_STYLE[status] : null;
              const isBusy = busyMonth === key;
              const isEditing = editingKey === key;

              return (
                <div
                  key={key}
                  className={`flex flex-col justify-between rounded-2xl border p-3 transition ${
                    style
                      ? style.boxClass
                      : "border-white/10 bg-[#0a1326]/90"
                  } ${isEditing ? "ring-2 ring-sky-400" : ""}`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-extrabold text-white">
                          {m.si}
                        </p>
                        <p className="text-[11px] font-medium text-slate-400">
                          {m.short} {selectedYear}
                          {record ? ` · රු. ${record.amount.toLocaleString("en-US")}` : ""}
                        </p>
                      </div>
                      {isBusy ? (
                        <Loader2 className="h-4 w-4 animate-spin text-sky-300" />
                      ) : style ? (
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${style.badgeClass}`}
                        >
                          {style.label}
                        </span>
                      ) : (
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-slate-400">
                          —
                        </span>
                      )}
                    </div>

                    {record?.paid_date && status === "paid" && (
                      <p className="mt-1.5 text-[10px] text-emerald-300/85">
                        Paid: {record.paid_date}
                        {record.receipt_no ? ` · #${record.receipt_no}` : ""}
                      </p>
                    )}
                  </div>

                  {/* Quick Status Action Buttons */}
                  <div className="mt-3 space-y-1.5">
                    <div className="grid grid-cols-3 gap-1">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickStatus(m.num, m.si, "paid")}
                        className={`rounded-lg py-1 text-[10px] font-bold transition cursor-pointer ${
                          status === "paid"
                            ? "bg-emerald-500 text-[#04130d] shadow-sm"
                            : "border border-emerald-400/25 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/25"
                        }`}
                        title="Mark as Collected"
                      >
                        Paid
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickStatus(m.num, m.si, "pending")}
                        className={`rounded-lg py-1 text-[10px] font-bold transition cursor-pointer ${
                          status === "pending"
                            ? "bg-amber-400 text-[#181002] shadow-sm"
                            : "border border-amber-400/25 bg-amber-400/10 text-amber-300 hover:bg-amber-400/25"
                        }`}
                        title="Mark as Pending"
                      >
                        Pending
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleQuickStatus(m.num, m.si, "unpaid")}
                        className={`rounded-lg py-1 text-[10px] font-bold transition cursor-pointer ${
                          status === "unpaid"
                            ? "bg-rose-500 text-white shadow-sm"
                            : "border border-rose-400/25 bg-rose-500/10 text-rose-300 hover:bg-rose-500/25"
                        }`}
                        title="Mark as Not Paid"
                      >
                        Unpaid
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openMonthEditor(m.num, m.si)}
                      className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] py-1 text-[10px] font-semibold text-slate-300 transition hover:border-sky-400/35 hover:text-sky-300 cursor-pointer"
                    >
                      විස්තර සංස්කරණය
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Optional Detail Editor for Selected Month */}
          {editingKey && editingMeta && (
            <form
              onSubmit={handleSaveEditor}
              className="space-y-3 rounded-2xl border border-sky-400/25 bg-[#091225] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-sky-300">
                  <CreditCard className="h-4 w-4" />
                  {editingMeta.si} {selectedYear} — විස්තර සංස්කරණය
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingKey(null)}
                  className="text-xs font-semibold text-slate-400 hover:text-white cursor-pointer"
                >
                  වසන්න
                </button>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
                <div className="space-y-1">
                  <Label htmlFor="feeStatus" className="text-xs">
                    තත්ත්වය
                  </Label>
                  <select
                    id="feeStatus"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as PaymentStatus)}
                    className="h-9 w-full rounded-xl border border-input bg-[#0a1326] px-3 text-xs font-semibold text-foreground outline-none focus:border-sky-400/70"
                  >
                    <option value="paid">Collected (ගෙවා ඇත)</option>
                    <option value="pending">Pending (තහවුරු වෙමින්)</option>
                    <option value="unpaid">Not Paid (ගෙවා නොමැත)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="feeAmount" className="text-xs">
                    මුදල (රු.)
                  </Label>
                  <Input
                    id="feeAmount"
                    type="number"
                    min="0"
                    value={editAmount}
                    onChange={(e) => setEditAmount(e.target.value)}
                    className="h-9 text-xs"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="feeDate" className="text-xs">
                    ගෙවූ දිනය
                  </Label>
                  <Input
                    id="feeDate"
                    type="date"
                    value={editPaidDate}
                    onChange={(e) => setEditPaidDate(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="feeMethod" className="text-xs">
                    ගෙවීම් ක්‍රමය
                  </Label>
                  <Input
                    id="feeMethod"
                    list="fee-method-options"
                    value={editMethod}
                    onChange={(e) => setEditMethod(e.target.value)}
                    placeholder="Methwin - Cash / Bank Transfer"
                    className="h-9 text-xs"
                  />
                  <datalist id="fee-method-options">
                    {METHOD_PRESETS.map((m) => (
                      <option key={m} value={m} />
                    ))}
                  </datalist>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="feeReceipt" className="text-xs">
                    රිසිට් අංකය (විකල්ප)
                  </Label>
                  <Input
                    id="feeReceipt"
                    value={editReceipt}
                    onChange={(e) => setEditReceipt(e.target.value)}
                    placeholder="LM-2601-042"
                    className="h-9 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="feeNote" className="text-xs">
                    සටහන (විකල්ප)
                  </Label>
                  <Input
                    id="feeNote"
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    placeholder="අතිරේක සටහනක්..."
                    className="h-9 text-xs"
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="sm"
                variant="accent"
                disabled={busyMonth === editingKey}
              >
                {busyMonth === editingKey ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    සුරකිමින්...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    සුරකින්න
                  </>
                )}
              </Button>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
