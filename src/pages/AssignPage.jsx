import { useState } from "react";
import { Link } from "react-router-dom";
import CheckboxMultiSelect from "../components/ui/CheckboxMultiSelect";
import CustomCalendar from "../components/ui/CustomCalendar";
import { useData, run } from "../hooks/useData";
import { api } from "../services/api";

const types = [
  ["one_time", "One-time"],
  ["daily", "Daily"],
  ["custom", "Custom dates"],
];
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const getToday = () =>
  new Date(Date.now() + 6 * 36e5).toISOString().slice(0, 10);

export default function AssignPage() {
  const today = getToday();
  const [users] = useData("/users");
  const [templates] = useData("/templates");
  const [holidays] = useData("/holidays");
  const [type, setType] = useState("one_time");
  const [templateIds, setTemplateIds] = useState([]);
  const [userIds, setUserIds] = useState([]);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState("");
  const [repeatDays, setRepeatDays] = useState([0, 1, 2, 3, 4]);
  const [dates, setDates] = useState([]);
  const [busy, setBusy] = useState(false);
  if (!users || !templates || !holidays) return <p>Loading...</p>;

  const startHoliday = type === "one_time" ? holidays.find((h) => h.date === startDate) : null;
  const ready =
    templateIds.length &&
    userIds.length &&
    (type === "custom"
      ? dates.length
      : startDate && !startHoliday && (type !== "daily" || repeatDays.length));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    await run(async () => {
      const when =
        type === "custom"
          ? { dates }
          : type === "daily"
            ? { startDate, endDate: endDate || null, repeatDays }
            : { startDate };
      await api("/assignments", "POST", {
        type,
        templateIds,
        userIds,
        ...when,
      });
      setTemplateIds([]);
      setUserIds([]);
      setDates([]);
    }, "Tasks assigned.");
    setBusy(false);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1>Assign tasks</h1>
        <Link className="btn-outline" to="/admin/assignments">
          View assignments
        </Link>
      </div>
      <form onSubmit={submit} className="card space-y-4">
        <div className="grid gap-2 sm:grid-cols-3">
          {types.map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setType(v)}
              className={`rounded-xl border px-3 py-3 font-medium ${type === v ? "border-primary bg-soft text-primary" : "border-line bg-white"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div>
          <span className="mb-1 block font-medium">Templates</span>
          <CheckboxMultiSelect
            items={templates
              .filter((t) => t.isActive)
              .map((t) => ({
                id: t._id,
                label: t.title,
                subtitle: t.description,
              }))}
            selected={templateIds}
            setSelected={setTemplateIds}
            placeholder="Select templates"
            searchPlaceholder="Search templates"
            emptyText="No templates found."
          />
        </div>
        <div>
          <span className="mb-1 block font-medium">Employees</span>
          <CheckboxMultiSelect
            items={users
              .filter((u) => u.isActive)
              .map((u) => ({ id: u._id, label: u.name, subtitle: u.email }))}
            selected={userIds}
            setSelected={setUserIds}
            placeholder="Select employees"
            searchPlaceholder="Search employees"
            emptyText="No employees found."
          />
        </div>
        {type === "custom" ? (
          <CustomCalendar
            selected={dates}
            setSelected={setDates}
            today={today}
            holidays={holidays}
          />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              {type === "daily" ? "Start date" : "Date"}
              <input
                type="date"
                className="input"
                min={today}
                value={startDate}
                required
                onChange={(e) => setStartDate(e.target.value)}
              />
              {startHoliday && (
                <span className="mt-1 block text-xs text-red-600">
                  {startHoliday.date} is a holiday ({startHoliday.name}). Choose another date.
                </span>
              )}
            </label>
            {type === "daily" && (
              <>
                <label>
                  End date (optional)
                  <input
                    type="date"
                    className="input"
                    min={startDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </label>
                <div className="flex flex-wrap gap-3 sm:col-span-2">
                  {dayNames.map((d, n) => (
                    <label key={d} className="flex gap-1">
                      <input
                        type="checkbox"
                        checked={repeatDays.includes(n)}
                        onChange={() =>
                          setRepeatDays((v) =>
                            v.includes(n)
                              ? v.filter((x) => x !== n)
                              : [...v, n],
                          )
                        }
                      />
                      {d}
                    </label>
                  ))}
                </div>
                <p className="text-xs text-muted sm:col-span-2">
                  Active holidays are skipped automatically and the task continues on the next selected day.
                </p>
              </>
            )}
          </div>
        )}
        <button className="btn" disabled={busy || !ready}>
          {busy ? "Assigning..." : "Assign"}
        </button>
      </form>
    </>
  );
}
