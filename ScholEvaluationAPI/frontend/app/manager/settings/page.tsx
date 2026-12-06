'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiUrl } from "@/lib/api";

interface AcademicSetting {
  schoolName: string;
  government: string;
  administration: string;
  termName: string;
  termStartDate: string;
  termEndDate: string;
  requiredAttendancePercentageSec1: number;
  requiredAttendancePercentageSec2: number;
  requiredAttendancePercentageSec3: number;
  maxAllowedAbsencesSec1: number | null;
  maxAllowedAbsencesSec2: number | null;
  maxAllowedAbsencesSec3: number | null;
  passingDegreePercentageSec1: number;
  passingDegreePercentageSec2: number;
  passingDegreePercentageSec3: number;
  autoLockOnTermEnd: boolean;
  enableStudentPortal: boolean;
  defaultLanguage: string;
  isActive: boolean;
  holidays?: Holiday[] | null;
}

interface Holiday {
  id: number;
  name: string;
  date: string;
}

interface SettingsForm {
  schoolName: string;
  government: string;
  administration: string;
  termName: string;
  termStartDate: string;
  termEndDate: string;
  requiredAttendancePercentageSec1: string;
  requiredAttendancePercentageSec2: string;
  requiredAttendancePercentageSec3: string;
  maxAllowedAbsencesSec1: string;
  maxAllowedAbsencesSec2: string;
  maxAllowedAbsencesSec3: string;
  passingDegreePercentageSec1: string;
  passingDegreePercentageSec2: string;
  passingDegreePercentageSec3: string;
  autoLockOnTermEnd: boolean;
  enableStudentPortal: boolean;
  defaultLanguage: string;
  isActive: boolean;
}

function isAcademicSetting(value: unknown): value is AcademicSetting {
  if (!value || typeof value !== "object") {
    return false;
  }

  const setting = value as Record<string, unknown>;
  const isNumber = (field: unknown) => typeof field === "number" && Number.isFinite(field);

  return typeof setting.schoolName === "string"
    && typeof setting.government === "string"
    && typeof setting.administration === "string"
    && typeof setting.termName === "string"
    && typeof setting.termStartDate === "string"
    && typeof setting.termEndDate === "string"
    && isNumber(setting.requiredAttendancePercentageSec1)
    && isNumber(setting.requiredAttendancePercentageSec2)
    && isNumber(setting.requiredAttendancePercentageSec3)
    && (setting.maxAllowedAbsencesSec1 === null || isNumber(setting.maxAllowedAbsencesSec1))
    && (setting.maxAllowedAbsencesSec2 === null || isNumber(setting.maxAllowedAbsencesSec2))
    && (setting.maxAllowedAbsencesSec3 === null || isNumber(setting.maxAllowedAbsencesSec3))
    && isNumber(setting.passingDegreePercentageSec1)
    && isNumber(setting.passingDegreePercentageSec2)
    && isNumber(setting.passingDegreePercentageSec3)
    && typeof setting.autoLockOnTermEnd === "boolean"
    && typeof setting.enableStudentPortal === "boolean"
    && typeof setting.defaultLanguage === "string"
    && typeof setting.isActive === "boolean"
    && (setting.holidays === undefined
      || setting.holidays === null
      || (Array.isArray(setting.holidays) && setting.holidays.every(isHoliday)));
}

function isHoliday(value: unknown): value is Holiday {
  if (!value || typeof value !== "object") {
    return false;
  }

  const holiday = value as Record<string, unknown>;
  return typeof holiday.id === "number"
    && typeof holiday.name === "string"
    && typeof holiday.date === "string";
}

function toForm(setting: AcademicSetting): SettingsForm {
  return {
    schoolName: setting.schoolName,
    government: setting.government,
    administration: setting.administration,
    termName: setting.termName,
    termStartDate: setting.termStartDate,
    termEndDate: setting.termEndDate,
    requiredAttendancePercentageSec1: String(setting.requiredAttendancePercentageSec1),
    requiredAttendancePercentageSec2: String(setting.requiredAttendancePercentageSec2),
    requiredAttendancePercentageSec3: String(setting.requiredAttendancePercentageSec3),
    maxAllowedAbsencesSec1: setting.maxAllowedAbsencesSec1 === null ? "" : String(setting.maxAllowedAbsencesSec1),
    maxAllowedAbsencesSec2: setting.maxAllowedAbsencesSec2 === null ? "" : String(setting.maxAllowedAbsencesSec2),
    maxAllowedAbsencesSec3: setting.maxAllowedAbsencesSec3 === null ? "" : String(setting.maxAllowedAbsencesSec3),
    passingDegreePercentageSec1: String(setting.passingDegreePercentageSec1),
    passingDegreePercentageSec2: String(setting.passingDegreePercentageSec2),
    passingDegreePercentageSec3: String(setting.passingDegreePercentageSec3),
    autoLockOnTermEnd: setting.autoLockOnTermEnd,
    enableStudentPortal: setting.enableStudentPortal,
    defaultLanguage: setting.defaultLanguage,
    isActive: setting.isActive,
  };
}

async function requestApi(path: string, token: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("expiration");
    localStorage.removeItem("userType");
    window.dispatchEvent(new Event("auth-change"));
    window.location.replace("/login/manager");
    throw new Error("Your manager session has expired. Please sign in again.");
  }

  const responseText = await response.text();
  let result: unknown = null;
  if (responseText) {
    try {
      result = JSON.parse(responseText) as unknown;
    } catch {
      result = responseText;
    }
  }

  if (!response.ok) {
    let message = typeof result === "string" ? result : "";
    if (result && typeof result === "object") {
      const details = result as Record<string, unknown>;
      const responseMessage = details.message ?? details.title ?? details.detail;
      if (typeof responseMessage === "string") {
        message = responseMessage;
      } else if (Array.isArray(details.errors)) {
        message = details.errors
          .filter((error): error is string => typeof error === "string")
          .join(" ");
      }
    }
    throw new Error(message || `Request failed (${response.status}).`);
  }

  return result;
}

const fieldClassName = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100";

export default function ManageSettingsPage() {
  const router = useRouter();
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");
  const [editingHolidayId, setEditingHolidayId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSavingHoliday, setIsSavingHoliday] = useState(false);

  useEffect(() => {
    let isActive = true;

    const loadSettings = async () => {
      const token = localStorage.getItem("token");
      if (!token || localStorage.getItem("userType") !== "manager") {
        router.replace("/login/manager");
        return;
      }

      try {
        const result = await requestApi("/setting/getAcademicSetting", token);
        if (!isAcademicSetting(result)) {
          throw new Error("The academic settings returned an unexpected response.");
        }
        if (isActive) {
          setForm(toForm(result));
          setHolidays(result.holidays ?? []);
        }
      } catch (loadError) {
        if (isActive) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load settings.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadSettings();
    return () => {
      isActive = false;
    };
  }, [router]);

  const updateField = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) => {
    setForm((current) => current ? { ...current, [key]: value } : current);
  };

  const resetHolidayForm = () => {
    setHolidayName("");
    setHolidayDate("");
    setEditingHolidayId(null);
  };

  const handleSaveHoliday = async () => {
    const name = holidayName.trim();
    if (!name || !holidayDate) {
      setError("Enter a holiday name and date before adding it.");
      return;
    }

    setError(null);
    setNotice(null);
    setIsSavingHoliday(true);

    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("userType") !== "manager") {
      router.replace("/login/manager");
      setIsSavingHoliday(false);
      return;
    }

    const editingId = editingHolidayId;
    try {
      const result = await requestApi(
        editingId === null ? "/setting/holiday" : `/setting/holiday/${editingId}`,
        token,
        {
          method: editingId === null ? "POST" : "PUT",
          body: JSON.stringify({ name, date: holidayDate }),
        },
      );
      if (!isHoliday(result)) {
        throw new Error("The saved holiday returned an unexpected response.");
      }

      setHolidays((current) => editingId === null
        ? [...current, result]
        : current.map((holiday) => holiday.id === editingId ? result : holiday));
      resetHolidayForm();
      setNotice(editingId === null ? "Holiday added successfully." : "Holiday updated successfully.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save this holiday.");
    } finally {
      setIsSavingHoliday(false);
    }
  };

  const handleEditHoliday = (holiday: Holiday) => {
    setEditingHolidayId(holiday.id);
    setHolidayName(holiday.name);
    setHolidayDate(holiday.date.slice(0, 10));
    setError(null);
    setNotice(null);
  };

  const handleRemoveHoliday = async (holiday: Holiday) => {
    if (!window.confirm(`Remove ${holiday.name}?`)) {
      return;
    }

    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("userType") !== "manager") {
      router.replace("/login/manager");
      return;
    }

    setError(null);
    setNotice(null);
    setIsSavingHoliday(true);
    try {
      await requestApi(`/setting/holiday/${holiday.id}`, token, { method: "DELETE" });
      setHolidays((current) => current.filter((item) => item.id !== holiday.id));
      if (editingHolidayId === holiday.id) {
        resetHolidayForm();
      }
      setNotice("Holiday removed successfully.");
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Unable to remove this holiday.");
    } finally {
      setIsSavingHoliday(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form) {
      return;
    }

    setError(null);
    setNotice(null);
    setIsSaving(true);

    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("userType") !== "manager") {
      router.replace("/login/manager");
      setIsSaving(false);
      return;
    }

    if (form.termStartDate > form.termEndDate) {
      setError("The term start date must be on or before the term end date.");
      setIsSaving(false);
      return;
    }

    const payload = {
      schoolName: form.schoolName.trim(),
      government: form.government.trim(),
      administration: form.administration.trim(),
      termName: form.termName.trim(),
      termStartDate: form.termStartDate,
      termEndDate: form.termEndDate,
      requiredAttendancePercentageSec1: Number(form.requiredAttendancePercentageSec1),
      requiredAttendancePercentageSec2: Number(form.requiredAttendancePercentageSec2),
      requiredAttendancePercentageSec3: Number(form.requiredAttendancePercentageSec3),
      maxAllowedAbsencesSec1: form.maxAllowedAbsencesSec1 === "" ? null : Number(form.maxAllowedAbsencesSec1),
      maxAllowedAbsencesSec2: form.maxAllowedAbsencesSec2 === "" ? null : Number(form.maxAllowedAbsencesSec2),
      maxAllowedAbsencesSec3: form.maxAllowedAbsencesSec3 === "" ? null : Number(form.maxAllowedAbsencesSec3),
      passingDegreePercentageSec1: Number(form.passingDegreePercentageSec1),
      passingDegreePercentageSec2: Number(form.passingDegreePercentageSec2),
      passingDegreePercentageSec3: Number(form.passingDegreePercentageSec3),
      autoLockOnTermEnd: form.autoLockOnTermEnd,
      enableStudentPortal: form.enableStudentPortal,
      defaultLanguage: form.defaultLanguage,
      isActive: form.isActive,
    };

    let saved = false;
    try {
      await requestApi("/setting/updateAcademicSetting", token, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      saved = true;

      const result = await requestApi("/setting/getAcademicSetting", token);
      if (!isAcademicSetting(result)) {
        throw new Error("The saved settings returned an unexpected response.");
      }
      setForm(toForm(result));
      setHolidays(result.holidays ?? []);
      setNotice("Website settings saved successfully.");
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Unable to save settings.";
      setError(saved ? `Settings saved, but could not reload them: ${message}` : message);
    } finally {
      setIsSaving(false);
    }
  };

  const textField = (
    key: "schoolName" | "government" | "administration" | "termName",
    label: string,
  ) => (
    <label className="space-y-1 text-sm font-medium text-gray-700">
      <span>{label}</span>
      <input
        type="text"
        required
        value={form?.[key] ?? ""}
        onChange={(event) => updateField(key, event.target.value)}
        className={fieldClassName}
      />
    </label>
  );

  const dateField = (key: "termStartDate" | "termEndDate", label: string) => (
    <label className="space-y-1 text-sm font-medium text-gray-700">
      <span>{label}</span>
      <input
        type="date"
        required
        value={form?.[key] ?? ""}
        onChange={(event) => updateField(key, event.target.value)}
        className={fieldClassName}
      />
    </label>
  );

  const numberField = (
    key:
      | "requiredAttendancePercentageSec1"
      | "requiredAttendancePercentageSec2"
      | "requiredAttendancePercentageSec3"
      | "maxAllowedAbsencesSec1"
      | "maxAllowedAbsencesSec2"
      | "maxAllowedAbsencesSec3"
      | "passingDegreePercentageSec1"
      | "passingDegreePercentageSec2"
      | "passingDegreePercentageSec3",
    label: string,
    isPercentage = false,
    isOptional = false,
  ) => (
    <label className="space-y-1 text-sm font-medium text-gray-700">
      <span>{label}</span>
      <input
        type="number"
        required={!isOptional}
        min="0"
        max={isPercentage ? "100" : undefined}
        step={isPercentage ? "0.1" : "1"}
        value={form?.[key] ?? ""}
        onChange={(event) => updateField(key, event.target.value)}
        className={fieldClassName}
      />
    </label>
  );

  const toggleField = (
    key: "autoLockOnTermEnd" | "enableStudentPortal" | "isActive",
    label: string,
    description: string,
  ) => (
    <label className="flex items-start gap-3 rounded-lg border border-gray-200 p-4">
      <input
        type="checkbox"
        checked={form?.[key] ?? false}
        onChange={(event) => updateField(key, event.target.checked)}
        className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
      />
      <span>
        <span className="block text-sm font-semibold text-gray-900">{label}</span>
        <span className="mt-1 block text-sm text-gray-600">{description}</span>
      </span>
    </label>
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-xl bg-white p-6 shadow-sm">
          <Link href="/manager" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            ← Manager portal
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Website settings</h1>
          <p className="mt-1 text-sm text-gray-600">Manage school details, academic rules, and portal controls.</p>
        </header>

        {error && (
          <p className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>
        )}
        {notice && (
          <p className="rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-700" role="status">{notice}</p>
        )}

        {isLoading ? (
          <p className="rounded-xl bg-white p-6 text-sm text-gray-600 shadow-sm" role="status">Loading settings…</p>
        ) : form ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">School details</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {textField("schoolName", "School name")}
                {textField("government", "Government")}
                {textField("administration", "Administration")}
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Academic term</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {textField("termName", "Term name")}
                {dateField("termStartDate", "Start date")}
                {dateField("termEndDate", "End date")}
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Attendance requirements</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {numberField("requiredAttendancePercentageSec1", "Required attendance — section 1 (%)", true)}
                {numberField("requiredAttendancePercentageSec2", "Required attendance — section 2 (%)", true)}
                {numberField("requiredAttendancePercentageSec3", "Required attendance — section 3 (%)", true)}
                {numberField("maxAllowedAbsencesSec1", "Maximum absences — section 1", false, true)}
                {numberField("maxAllowedAbsencesSec2", "Maximum absences — section 2", false, true)}
                {numberField("maxAllowedAbsencesSec3", "Maximum absences — section 3", false, true)}
              </div>
              <p className="mt-3 text-sm text-gray-500">
                Leave a maximum blank to keep its current value; blank values already unset remain unlimited.
              </p>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Passing requirements</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {numberField("passingDegreePercentageSec1", "Passing grade — section 1 (%)", true)}
                {numberField("passingDegreePercentageSec2", "Passing grade — section 2 (%)", true)}
                {numberField("passingDegreePercentageSec3", "Passing grade — section 3 (%)", true)}
              </div>
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">School holidays</h2>
              <p className="mt-1 text-sm text-gray-600">Add, edit, or remove school holidays.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <label className="space-y-1 text-sm font-medium text-gray-700">
                  <span>Holiday name</span>
                  <input
                    type="text"
                    value={holidayName}
                    onChange={(event) => setHolidayName(event.target.value)}
                    className={fieldClassName}
                  />
                </label>
                <label className="space-y-1 text-sm font-medium text-gray-700">
                  <span>Date</span>
                  <input
                    type="date"
                    value={holidayDate}
                    onChange={(event) => setHolidayDate(event.target.value)}
                    className={fieldClassName}
                  />
                </label>
                <button
                  type="button"
                  onClick={() => void handleSaveHoliday()}
                  disabled={isSavingHoliday}
                  className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-700 transition-colors hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSavingHoliday ? "Saving…" : editingHolidayId === null ? "Add holiday" : "Save holiday"}
                </button>
                {editingHolidayId !== null && (
                  <button
                    type="button"
                    onClick={resetHolidayForm}
                    disabled={isSavingHoliday}
                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
              {holidays.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500">No holidays have been added.</p>
              ) : (
                <ul className="mt-4 divide-y divide-gray-100 rounded-lg border border-gray-100">
                  {holidays.map((holiday, index) => (
                    <li
                      key={`${holiday.id}-${holiday.date}-${index}`}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
                    >
                      <span className="font-medium text-gray-900">{holiday.name}</span>
                      <div className="flex flex-wrap items-center gap-2">
                        <time dateTime={holiday.date} className="mr-2 text-gray-600">{holiday.date.slice(0, 10)}</time>
                        <button
                          type="button"
                          onClick={() => handleEditHoliday(holiday)}
                          disabled={isSavingHoliday}
                          className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRemoveHoliday(holiday)}
                          disabled={isSavingHoliday}
                          className="rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900">Website and portal</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="space-y-1 text-sm font-medium text-gray-700">
                  <span>Default language</span>
                  <select
                    value={form.defaultLanguage}
                    onChange={(event) => updateField("defaultLanguage", event.target.value)}
                    className={fieldClassName}
                  >
                    <option value="en">English</option>
                    <option value="ar">Arabic</option>
                  </select>
                </label>
                {toggleField("isActive", "Website active", "Allow the website to operate as active.")}
                {toggleField("enableStudentPortal", "Student portal", "Allow students to access the student portal.")}
                {toggleField("autoLockOnTermEnd", "Lock at term end", "Automatically lock the term when its end date is reached.")}
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving…" : "Save settings"}
              </button>
            </div>
          </form>
        ) : !error ? (
          <p className="rounded-xl bg-white p-6 text-sm text-gray-600 shadow-sm">Settings are unavailable.</p>
        ) : null}
      </div>
    </main>
  );
}
