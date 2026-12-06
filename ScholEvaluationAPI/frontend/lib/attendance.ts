export interface AcademicAttendanceSettings {
  termStartDate: string;
  termEndDate: string;
  holidays?: { date: string }[] | null;
}

export interface StudentAttendanceRecord {
  attendanceDays?: string[] | null;
  create_at?: string | null;
}

export interface AttendanceSummary {
  presentDays: number;
  schoolDays: number;
  absentDays: number;
  holidayDays: number;
  attendancePercentage: number | null;
}

function getDateKey(value: string) {
  return value.slice(0, 10);
}

function formatLocalDateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function addOneDay(value: string) {
  const date = new Date(`${value}T00:00:00`);
  date.setDate(date.getDate() + 1);
  return formatLocalDateKey(date);
}

export function isAcademicAttendanceSettings(value: unknown): value is AcademicAttendanceSettings {
  if (!value || typeof value !== "object") {
    return false;
  }

  const setting = value as Record<string, unknown>;
  return typeof setting.termStartDate === "string"
    && typeof setting.termEndDate === "string"
    && (setting.holidays === undefined
      || setting.holidays === null
      || (Array.isArray(setting.holidays)
        && setting.holidays.every((holiday) => (
          holiday !== null
          && typeof holiday === "object"
          && typeof (holiday as Record<string, unknown>).date === "string"
        ))));
}

export function calculateAttendanceSummary(
  student: StudentAttendanceRecord,
  setting: AcademicAttendanceSettings,
  currentDate = new Date(),
): AttendanceSummary {
  const termStart = getDateKey(setting.termStartDate);
  const enrollmentDate = student.create_at ? getDateKey(student.create_at) : termStart;
  const start = enrollmentDate > termStart ? enrollmentDate : termStart;
  const termEnd = getDateKey(setting.termEndDate);
  const today = formatLocalDateKey(currentDate);
  const end = termEnd < today ? termEnd : today;

  if (start > end || Number.isNaN(new Date(`${start}T00:00:00`).getTime())) {
    return { presentDays: 0, schoolDays: 0, absentDays: 0, holidayDays: 0, attendancePercentage: null };
  }

  const attendanceDays = new Set((student.attendanceDays ?? []).map(getDateKey));
  const holidays = new Set((setting.holidays ?? []).map((holiday) => getDateKey(holiday.date)));
  const holidayDays = [...holidays].filter((holiday) => holiday >= start && holiday <= end).length;
  let presentDays = 0;
  let schoolDays = 0;

  for (let day = start; day <= end; day = addOneDay(day)) {
    const weekday = new Date(`${day}T00:00:00`).getDay();
    if (weekday > 4 || holidays.has(day)) {
      continue;
    }

    schoolDays += 1;
    if (attendanceDays.has(day)) {
      presentDays += 1;
    }
  }

  const absentDays = schoolDays - presentDays;
  return {
    presentDays,
    schoolDays,
    absentDays,
    holidayDays,
    attendancePercentage: schoolDays === 0 ? null : Math.round((presentDays / schoolDays) * 100),
  };
}
