'use client';

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { apiUrl } from "@/lib/api";
import StudentPageShell from "../components/page-shell";

interface StudentAttendance {
  name: string;
  studentcode: string;
  attendanceDays?: string[];
  solvedexercises?: SolvedExercise[];
}

interface SolvedExercise {
  id: number;
  type: string;
  senddate: string | null;
  exercise?: {
    evaluationNum: number;
    subjects?: {
      subjectName: string;
    };
  };
}

function getDateKey(value: string) {
  return value.split("T")[0];
}

function addDays(value: string, days: number) {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getSchoolWeekStart(value: string) {
  const date = new Date(`${getDateKey(value)}T00:00:00`);
  return addDays(getDateKey(value), -date.getDay());
}

function formatAttendanceDate(value: string) {
  const dateKey = getDateKey(value);
  const date = new Date(`${dateKey}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function formatSchoolWeekRange(start: string) {
  const formatDate = (value: string) => new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(`${value}T00:00:00`));

  const end = addDays(start, 4);
  const startYear = start.slice(0, 4);
  const endYear = end.slice(0, 4);

  return `${formatDate(start)} – ${formatDate(end)}${startYear === endYear ? `, ${endYear}` : `, ${startYear} – ${endYear}`}`;
}

function formatExerciseTime(value: string | null) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function StudentAttendancePage() {
  const router = useRouter();
  const [data, setData] = useState<StudentAttendance | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadAttendance = async () => {
      const token = localStorage.getItem("token");
      if (token === null) {
        router.push("/login");
        return;
      }

      try {
        const response = await fetch(apiUrl("/students/0"), {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("expiration");
          router.push("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(`Unable to load attendance (${response.status}).`);
        }

        const student: StudentAttendance = await response.json();
        if (isActive) {
          setData(student);
        }
      } catch (loadError) {
        if (isActive) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load attendance.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadAttendance();
    return () => {
      isActive = false;
    };
  }, [router]);

  const attendanceDays = useMemo(() => {
    const days = data?.attendanceDays ?? [];
    return [...new Set(days.map(getDateKey))].sort((a, b) => b.localeCompare(a));
  }, [data]);

  const attendanceWeeks = useMemo(() => {
    const weeks = new Map<string, string[]>();

    for (const day of attendanceDays) {
      const weekStart = getSchoolWeekStart(day);
      const weekDays = weeks.get(weekStart) ?? [];
      weekDays.push(day);
      weeks.set(weekStart, weekDays);
    }

    return [...weeks.entries()]
      .sort(([firstWeek], [secondWeek]) => secondWeek.localeCompare(firstWeek))
      .map(([weekStart, days]) => ({ weekStart, days }));
  }, [attendanceDays]);

  const exercisesByDay = useMemo(() => {
    const exercises = new Map<string, SolvedExercise[]>();

    for (const solvedExercise of data?.solvedexercises ?? []) {
      if (!solvedExercise.senddate) {
        continue;
      }

      const day = getDateKey(solvedExercise.senddate);
      const dayExercises = exercises.get(day) ?? [];
      dayExercises.push(solvedExercise);
      exercises.set(day, dayExercises);
    }

    return exercises;
  }, [data]);

  return (
    <StudentPageShell
      title="Attendance"
      subtitle={data?.name ? `${data.name} · ${data.studentcode} · Review your attendance and daily activity.` : "Review your attendance history and daily activity."}
      backHref="/student"
    >
        <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-xl shadow-blue-100/70">
          <div className="flex items-center justify-between border-b border-blue-100 bg-gradient-to-r from-indigo-600 to-cyan-500 px-6 py-5">
            <h2 className="text-lg font-bold text-white">Attendance history</h2>
            {!isLoading && !error && (
              <span className="rounded-full bg-white/20 px-3 py-1 text-sm font-bold text-white ring-1 ring-white/30">
                {attendanceDays.length} {attendanceDays.length === 1 ? "day" : "days"}
              </span>
            )}
          </div>

          {isLoading && <p className="px-6 py-10 text-center text-sm text-gray-500">Loading attendance...</p>}
          {error && <p className="px-6 py-10 text-center text-sm text-red-600">{error}</p>}
          {!isLoading && !error && attendanceDays.length === 0 && (
            <p className="px-6 py-10 text-center text-sm text-gray-500">No attendance days recorded yet.</p>
          )}
          {!isLoading && !error && attendanceWeeks.length > 0 && (
            <div className="space-y-5 p-4 sm:p-6">
              {attendanceWeeks.map(({ weekStart, days }) => (
                <section key={weekStart} className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm transition-shadow hover:shadow-md">
                  <div className="flex flex-col gap-1 border-b border-indigo-100 bg-indigo-50/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                       <h3 className="font-bold text-indigo-950">School week · {formatSchoolWeekRange(weekStart)}</h3>
                       <p className="text-sm text-indigo-600">Sunday to Thursday</p>
                    </div>
                     <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-indigo-700 shadow-sm">
                      {days.length} recorded {days.length === 1 ? "day" : "days"}
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                       <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Day</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3 font-semibold">Exercises solved</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {days.map((day) => {
                          const isSchoolDay = new Date(`${day}T00:00:00`).getDay() <= 4;
                          const dayExercises = exercisesByDay.get(day) ?? [];

                          return (
                             <tr key={day} className="bg-white transition-colors hover:bg-blue-50/60">
                               <td className="px-4 py-4 font-bold text-slate-800">{formatAttendanceDate(day)}</td>
                              <td className="px-4 py-4">
                                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                  isSchoolDay ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
                                }`}>
                                  {isSchoolDay ? "Present" : "Weekend record"}
                                </span>
                              </td>
                              <td className="px-4 py-4">
                                {dayExercises.length > 0 ? (
                                  <ul className="space-y-2">
                                    {dayExercises.map((solvedExercise) => {
                                      const exerciseTime = formatExerciseTime(solvedExercise.senddate);
                                      return (
                                         <li key={solvedExercise.id} className="rounded-xl border border-cyan-100 bg-cyan-50/60 px-3 py-2">
                                           <p className="font-semibold text-cyan-950">
                                            {solvedExercise.exercise?.subjects?.subjectName ?? "Exercise"}
                                            {solvedExercise.exercise?.evaluationNum != null && ` · #${solvedExercise.exercise.evaluationNum}`}
                                          </p>
                                          <p className="mt-0.5 text-xs text-gray-500">
                                            {solvedExercise.type}
                                            {exerciseTime && ` · ${exerciseTime}`}
                                          </p>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                ) : (
                                  <span className="text-sm text-gray-500">No exercises solved</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>
    </StudentPageShell>
  );
}
