"use client";

import { useMemo, useState } from "react";
import { AlertCircle, BarChart3, CheckCircle2, Loader2, Plus, Trash2 } from "lucide-react";
import type { ClassTestMark, Profile } from "@/lib/types";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

interface StudentMarksDialogProps {
  student: Profile | null;
  marks: ClassTestMark[];
  isDemoMode: boolean;
  onClose: () => void;
  onMarkAdded: (mark: ClassTestMark) => void;
  onMarkDeleted: (markId: string) => void;
}

function getGradeBadge(pct: number): { grade: string; tone: "success" | "orange" | "red" } {
  if (pct >= 75) return { grade: "A", tone: "success" };
  if (pct >= 65) return { grade: "B", tone: "orange" };
  if (pct >= 50) return { grade: "C", tone: "orange" };
  if (pct >= 35) return { grade: "S", tone: "red" };
  return { grade: "W", tone: "red" };
}

export function StudentMarksDialog({
  student,
  marks,
  isDemoMode,
  onClose,
  onMarkAdded,
  onMarkDeleted,
}: StudentMarksDialogProps) {
  const [testName, setTestName] = useState("");
  const [topic, setTopic] = useState("");
  const [testDate, setTestDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [score, setScore] = useState("");
  const [maxMarks, setMaxMarks] = useState("100");
  const [classAverage, setClassAverage] = useState("");
  const [remark, setRemark] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const sortedMarks = useMemo(
    () => [...marks].sort((a, b) => b.test_date.localeCompare(a.test_date)),
    [marks]
  );

  const averagePct = useMemo(() => {
    if (marks.length === 0) return null;
    const sum = marks.reduce(
      (acc, m) => acc + (m.max_marks > 0 ? (m.marks / m.max_marks) * 100 : 0),
      0
    );
    return Math.round(sum / marks.length);
  }, [marks]);

  async function handleAddMark(e: React.FormEvent) {
    e.preventDefault();
    if (!student) return;
    setError(null);
    setSuccess(null);

    const parsedMarks = Number(score);
    const parsedMax = Number(maxMarks);
    const parsedAvg = classAverage.trim() ? Number(classAverage) : null;

    if (!testName.trim() || !topic.trim()) {
      setError("පරීක්ෂණයේ නම සහ මාතෘකාව ඇතුළත් කරන්න.");
      return;
    }
    if (Number.isNaN(parsedMarks) || parsedMarks < 0 || Number.isNaN(parsedMax) || parsedMax <= 0) {
      setError("නිවැරදි ලකුණු අගයක් ඇතුළත් කරන්න.");
      return;
    }
    if (parsedMarks > parsedMax) {
      setError("ලකුණු උපරිම ලකුණුවලට වඩා වැඩි විය නොහැක.");
      return;
    }

    setSaving(true);
    try {
      if (isDemoMode) {
        onMarkAdded({
          id: `mark-${Date.now()}`,
          user_id: student.id,
          test_name_si: testName.trim(),
          topic_si: topic.trim(),
          test_date: testDate,
          marks: parsedMarks,
          max_marks: parsedMax,
          class_average: parsedAvg,
          remark_si: remark.trim() || null,
        });
      } else {
        const supabase = createSupabaseBrowserClient();
        if (!supabase) {
          setError("Supabase සම්බන්ධතාවය ලබා ගත නොහැක.");
          return;
        }
        const { data, error: insertError } = await supabase
          .from("class_test_marks")
          .insert({
            user_id: student.id,
            test_name_si: testName.trim(),
            topic_si: topic.trim(),
            test_date: testDate,
            marks: parsedMarks,
            max_marks: parsedMax,
            class_average: parsedAvg,
            remark_si: remark.trim() || null,
          })
          .select("*")
          .single();

        if (insertError) {
          setError(
            insertError.code === "42P01" || insertError.code === "PGRST205"
              ? "class_test_marks වගුව තවමත් Supabase හි සාදා නැත. supabase/class_test_marks_table.sql ධාවනය කරන්න."
              : `ලකුණු සුරැකීමේ ගැටලුවක්: ${insertError.message}`
          );
          return;
        }

        onMarkAdded(data as ClassTestMark);
      }

      setTestName("");
      setTopic("");
      setScore("");
      setClassAverage("");
      setRemark("");
      setSuccess("ලකුණු සාර්ථකව සුරකින ලදී!");
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteMark(markId: string) {
    setError(null);
    setSuccess(null);
    setDeletingId(markId);
    try {
      if (!isDemoMode) {
        const supabase = createSupabaseBrowserClient();
        if (supabase) {
          const { error: delError } = await supabase
            .from("class_test_marks")
            .delete()
            .eq("id", markId);
          if (delError) {
            setError(`මැකීමේ ගැටලුවක්: ${delError.message}`);
            return;
          }
        }
      }
      onMarkDeleted(markId);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Dialog
      open={Boolean(student)}
      onOpenChange={(open) => {
        if (!open) {
          setError(null);
          setSuccess(null);
          onClose();
        }
      }}
    >
      <DialogContent
        title={student ? `${student.full_name} — පන්ති ලකුණු` : "පන්ති ලකුණු"}
        description={
          student
            ? `${student.ol_year} O/L · ${student.mobile_number}${
                averagePct !== null ? ` · සාමාන්‍යය: ${averagePct}%` : ""
              }`
            : undefined
        }
      >
        <div className="max-h-[75vh] space-y-5 overflow-y-auto pr-1">
          {/* Add Mark Form */}
          <form
            onSubmit={handleAddMark}
            className="space-y-3 rounded-2xl border border-white/10 bg-[#091225] p-4"
          >
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-sky-300">
              <Plus className="h-4 w-4" />
              නව ලකුණු ඇතුළත් කරන්න
            </h3>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="markTestName" className="text-xs">
                  පරීක්ෂණයේ නම
                </Label>
                <Input
                  id="markTestName"
                  placeholder="උදා: පන්ති පරීක්ෂණය 01"
                  value={testName}
                  onChange={(e) => setTestName(e.target.value)}
                  className="h-10 text-sm"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="markTopic" className="text-xs">
                  මාතෘකාව
                </Label>
                <Input
                  id="markTopic"
                  placeholder="උදා: ත්‍රිකෝණමිතිය"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="h-10 text-sm"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="markScore" className="text-xs">
                  ලකුණු
                </Label>
                <Input
                  id="markScore"
                  type="number"
                  min="0"
                  step="any"
                  placeholder="82"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  className="h-10 text-sm"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="markMax" className="text-xs">
                  උපරිම ලකුණු
                </Label>
                <Input
                  id="markMax"
                  type="number"
                  min="1"
                  step="any"
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(e.target.value)}
                  className="h-10 text-sm"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="markDate" className="text-xs">
                  දිනය
                </Label>
                <Input
                  id="markDate"
                  type="date"
                  value={testDate}
                  onChange={(e) => setTestDate(e.target.value)}
                  className="h-10 text-sm"
                  required
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="markClassAvg" className="text-xs">
                  පන්ති සාමාන්‍යය (විකල්ප)
                </Label>
                <Input
                  id="markClassAvg"
                  type="number"
                  min="0"
                  max="100"
                  step="any"
                  placeholder="65"
                  value={classAverage}
                  onChange={(e) => setClassAverage(e.target.value)}
                  className="h-10 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="markRemark" className="text-xs">
                ගුරු සටහන (විකල්ප)
              </Label>
              <Input
                id="markRemark"
                placeholder="උදා: විශිෂ්ට ප්‍රගතියක්!"
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                className="h-10 text-sm"
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/12 p-2.5 text-xs text-rose-200">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/12 p-2.5 text-xs text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{success}</span>
              </div>
            )}

            <Button type="submit" size="sm" variant="accent" disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  සුරකිමින්...
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  ලකුණු එක් කරන්න
                </>
              )}
            </Button>
          </form>

          {/* Existing Marks List */}
          <div>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-sm font-extrabold text-white">
              <BarChart3 className="h-4 w-4 text-sky-400" />
              ඇතුළත් කළ ලකුණු ({sortedMarks.length})
            </h3>

            {sortedMarks.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border py-6 text-center text-xs text-muted-foreground">
                මෙම සිසුවාට තවමත් ලකුණු ඇතුළත් කර නොමැත.
              </p>
            ) : (
              <div className="space-y-2">
                {sortedMarks.map((m) => {
                  const pct =
                    m.max_marks > 0 ? Math.round((m.marks / m.max_marks) * 100) : 0;
                  const info = getGradeBadge(pct);
                  return (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0a1326] p-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-foreground">
                          {m.test_name_si}
                          <span className="ml-2 text-xs font-normal text-muted-foreground">
                            · {m.topic_si}
                          </span>
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {m.test_date}
                          {m.class_average !== null &&
                            ` · පන්ති සාමාන්‍යය: ${m.class_average}%`}
                          {m.remark_si && ` · "${m.remark_si}"`}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Badge tone={info.tone}>
                          {m.marks}/{m.max_marks} ({info.grade})
                        </Badge>
                        <button
                          type="button"
                          disabled={deletingId === m.id}
                          onClick={() => handleDeleteMark(m.id)}
                          aria-label="ලකුණු මකන්න"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/15 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
