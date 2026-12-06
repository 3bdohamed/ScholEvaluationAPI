'use client';
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";
import StudentPageShell from "./components/page-shell";

interface Subject {
  subjectName: string;
}

interface Teacher {
  firstname: string;
  lastname: string;
  subjects: Subject;
}

interface TeacherStudent {
  teacher: Teacher;
}

interface StudentClasses {
  name: string;
  teatcherstudents: TeacherStudent[];
}

interface Exercise {
  subjects: Subject;
  evaluationNum: number;
}

interface SolvedExercise {
  id: number;
  type: string;
  senddate: string;
  iscorrected: boolean;
  correctanswer: number;
  totalanswer: number;
  exercise: Exercise;
}

interface Student {
  id: number;
  authority: number | string;
  name: string;
  studentcode: string;
  studentclass: string;
  studentclasses: StudentClasses;
  group: string;
  attendanceDays?: string[];
  solvedexercises: SolvedExercise[];
}

export default function StudentDashboard() {
  const router = useRouter();
  const [data, setData] = useState<Student | null>(null);
  useEffect(() => {
    const checkToken = async () => {
      console.log("Checking token in localStorage...");
      if (localStorage.getItem("token") == null) {
        router.push("/login");
      } else {
        const response = await fetch(apiUrl("/students/0"), {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem("token")}`
          }
        });
        const result = await response.json();
        setData(result);
        console.log(result)
        if (!response.ok) {

          localStorage.removeItem("token");
          localStorage.removeItem("expiration");
          router.push("/login");
          throw new Error(result.message || 'Failed to fetch student data.');
        }
      }
    }
    checkToken();

  }
    , [])
  const collectdegree = function (a: SolvedExercise[]) {
    let totaldegree = 0;
    let correctdegree = 0;
    a.forEach(b => { correctdegree += b.correctanswer; totaldegree += b.totalanswer })
    if (a.length === 0)
      return "0/100"
    return  Math.round( correctdegree / (totaldegree == 0 ? 0 : totaldegree) * 100) + "/100"
  }
  const attendanceDayCount = new Set((data?.attendanceDays ?? []).map(day => day.split("T")[0])).size;

  return (
    <StudentPageShell
      title={data?.name ? `Welcome back, ${data.name}` : "Student dashboard"}
      subtitle={`Student code ${data?.studentcode ?? "—"} · Class ${data?.studentclass ?? "—"} · ${data?.studentclasses?.name ?? "Your learning overview"}`}
      action={data && Number(data.authority) > 0 ? (
        <Link
          href="/student/takeexercise"
          className="inline-flex items-center rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 px-4 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200/50 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Start exercise
          <span aria-hidden="true" className="ml-2">↗</span>
        </Link>
      ) : undefined}
    >
      <section aria-label="Student overview" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/student/attendance" className="group rounded-2xl border border-indigo-100 bg-white p-5 shadow-lg shadow-blue-100/50 transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600">
          <p className="text-sm font-semibold text-indigo-600">Attendance</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-800">{attendanceDayCount} <span className="text-base font-semibold text-slate-500">{attendanceDayCount === 1 ? "day" : "days"}</span></p>
          <p className="mt-2 text-xs font-semibold text-slate-500 transition group-hover:text-indigo-600">View attendance history →</p>
        </Link>
        <Link href="/student/degrees" className="group rounded-2xl border border-cyan-100 bg-white p-5 shadow-lg shadow-cyan-100/50 transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600">
          <p className="text-sm font-semibold text-cyan-700">Subjects</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-800">{data?.studentclasses?.teatcherstudents?.length ?? 0}</p>
          <p className="mt-2 text-xs font-semibold text-slate-500 transition group-hover:text-cyan-700">Explore your grades →</p>
        </Link>
        <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-indigo-600 to-cyan-600 p-5 text-white shadow-lg shadow-indigo-200/50">
          <p className="text-sm font-semibold text-blue-50">Work completed</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{data?.solvedexercises?.length ?? 0}</p>
          <p className="mt-2 text-xs font-semibold text-blue-100">Assignments, homework & evaluations</p>
        </div>
        <Link href="/student/news" className="group rounded-2xl border border-cyan-100 bg-white p-5 shadow-lg shadow-cyan-100/50 transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-600">
          <p className="text-sm font-semibold text-cyan-700">School news</p>
          <p className="mt-2 text-lg font-extrabold tracking-tight text-slate-800">Announcements</p>
          <p className="mt-2 text-xs font-semibold text-slate-500 transition group-hover:text-cyan-700">Read school news →</p>
        </Link>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-100/50 transition hover:shadow-2xl sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-800">
            <Link href="/student/degrees" className="transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600">
              Subjects & degrees <span className="ml-1 text-sm font-semibold text-indigo-600">View all →</span>
            </Link>
          </h2>
          <div className="space-y-3">
            {data?.studentclasses?.teatcherstudents?.map((sub, index) => (
              <div key={index} className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-slate-50 p-3">
                <span className="min-w-0 flex-1 text-sm font-medium text-slate-700">{sub.teacher.firstname} {sub.teacher.lastname}</span>
                <span className="text-sm font-bold text-blue-600">{sub.teacher.subjects.subjectName}</span>
                <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                  Average {collectdegree(data.solvedexercises.filter((exercise) => exercise.exercise.subjects.subjectName === sub.teacher.subjects.subjectName))}
                </span>
              </div>
            ))}
            {data?.studentclasses?.teatcherstudents?.length === 0 && (
              <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No subjects are assigned yet.</p>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-100/50 transition hover:shadow-2xl sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-800">
            <Link href="/student/evaluations" className="transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600">
              Week evaluations <span className="ml-1 text-sm font-semibold text-indigo-600">View all →</span>
            </Link>
          </h2>
          <div className="space-y-3">
            {data?.solvedexercises?.filter((item) => item.type === `Evaluation ${data.group}`).slice().reverse().slice(0, 5).map((item) => (
              <div key={item.id} className="space-y-2 rounded-xl border border-indigo-100 bg-indigo-50/70 p-3">
                <div className="flex justify-between gap-3 text-sm font-semibold text-slate-800">
                  <span>{item.exercise?.subjects?.subjectName} <span className="rounded bg-white px-2 py-0.5 text-xs font-mono text-indigo-700">Ev-{item.exercise.evaluationNum}</span></span>
                  <span className="shrink-0 text-blue-600">{item.correctanswer}/{item.totalanswer}</span>
                </div>
                <div className="flex justify-between gap-3 text-xs text-slate-500">
                  <span>{item.senddate}</span>
                  <span className={`rounded-full px-2 py-0.5 font-semibold ${item.iscorrected ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {item.iscorrected ? "Corrected" : "Not corrected"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-100/50 transition hover:shadow-2xl sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-800">
            <Link href="/student/exercises?type=assignment" className="transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600">
              Class assignments <span className="ml-1 text-sm font-semibold text-indigo-600">View all →</span>
            </Link>
          </h2>
          <div className="space-y-3">
            {data?.solvedexercises?.filter((item) => item.type === "Class Assiment").slice().reverse().slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-slate-50 p-3">
                <div>
                  <p className="font-semibold text-slate-800">{item.exercise?.subjects?.subjectName}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.senddate}</p>
                </div>
                <span className="shrink-0 rounded-lg bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">ASM-{item.exercise.evaluationNum}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-100/50 transition hover:shadow-2xl sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-slate-800">
            <Link href="/student/exercises?type=homework" className="transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600">
              Homework <span className="ml-1 text-sm font-semibold text-indigo-600">View all →</span>
            </Link>
          </h2>
          <div className="space-y-3">
            {data?.solvedexercises?.filter((item) => item.type === "Home Assiment").slice().reverse().slice(0, 5).map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-cyan-100 bg-cyan-50/60 p-3">
                <div>
                  <p className="font-semibold text-slate-800">{item.exercise?.subjects?.subjectName}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.senddate}</p>
                </div>
                <span className="shrink-0 rounded-lg bg-cyan-100 px-2.5 py-1 text-xs font-bold text-cyan-800">HW-{item.exercise.evaluationNum}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </StudentPageShell>
  );
}