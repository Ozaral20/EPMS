import { useState, useEffect } from "react";
import { useCreateMeetingMutation } from "../features/meetings/meetingApi";
import { useAppSelector } from "../app/hooks";
import { X } from "lucide-react";
import { useGetAllEmployeesForFeedbackQuery } from "../features/feedback/feedbackApi";

interface Employee {
  id: number;
  staffName?: string;
  name?: string;
  fullName?: string;
  staffNo?: string;
  employeeId?: string;
}

interface Props {
  onClose: () => void;
  onSuccess: () => void;
}

export default function CreateMeetingModal({ onClose, onSuccess }: Props) {
  const { user, accessToken } = useAppSelector((state) => state.auth);
  const isAdmin = user?.role === "ADMIN";
  const [createMeeting, { isLoading }] = useCreateMeetingMutation();

  // ✅ For Admin: Get all employees from feedback API
  const { data: allEmployees = [], isLoading: isLoadingAllEmployees } =
    useGetAllEmployeesForFeedbackQuery(undefined, { skip: !isAdmin });

  // ✅ For Manager: Fetch subordinates directly
  const [subordinates, setSubordinates] = useState<Employee[]>([]);
  const [loadingSubordinates, setLoadingSubordinates] = useState(true);

  // Get current date and time
  const now = new Date();
  const currentDate = now.toISOString().split("T")[0];

  const currentHour = now.getHours();
  const currentMinute = now.getMinutes();
  const currentTotalMinutes = currentHour * 60 + currentMinute;

  let defaultMinute = 0;
  let defaultHour = currentHour;

  if (currentMinute <= 15) {
    defaultMinute = 15;
  } else if (currentMinute <= 30) {
    defaultMinute = 30;
  } else if (currentMinute <= 45) {
    defaultMinute = 45;
  } else {
    defaultMinute = 0;
    defaultHour = currentHour + 1;
  }

  if (defaultHour >= 24) {
    defaultHour = 1;
    defaultMinute = 0;
  }

  const defaultBackendTime = `${defaultHour.toString().padStart(2, "0")}:${defaultMinute.toString().padStart(2, "0")}:00`;

  const [form, setForm] = useState({
    employeeId: 0,
    meetingDate: currentDate,
    meetingTime: defaultBackendTime,
    location: "",
    discussionTopics: "",
    isShared: true,
  });

  // Fetch subordinates for Manager (not Admin)
  useEffect(() => {
    const fetchSubordinates = async () => {
      // Skip if Admin
      if (isAdmin) {
        setLoadingSubordinates(false);
        return;
      }

      if (!accessToken) {
        setLoadingSubordinates(false);
        return;
      }

      try {
        setLoadingSubordinates(true);
        const response = await fetch(
          "http://localhost:8080/api/v1/one-on-one-meetings/subordinates-for-filter",
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
            credentials: "include",
          },
        );
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        console.log("✅ Subordinates fetched:", data);
        setSubordinates(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch subordinates:", err);
        setSubordinates([]);
      } finally {
        setLoadingSubordinates(false);
      }
    };

    fetchSubordinates();
  }, [accessToken, isAdmin]);

  // ✅ Determine which employee list to use based on role
  const employeeList = isAdmin ? allEmployees : subordinates;
  const employeesLoading = isAdmin
    ? isLoadingAllEmployees
    : loadingSubordinates;

  // Convert 24-hour format to 12-hour display format
  const convertTo12HourFormat = (time24: string): string => {
    const [hour, minute] = time24.split(":");
    const hourNum = parseInt(hour);
    const period = hourNum >= 12 ? "PM" : "AM";
    let displayHour = hourNum % 12;
    displayHour = displayHour === 0 ? 12 : displayHour;
    const minuteNum = parseInt(minute);
    const minuteStr = minuteNum.toString().padStart(2, "0");
    return `${displayHour}:${minuteStr} ${period}`;
  };

  const getTimeInMinutes = (time24: string): number => {
    const [hour, minute] = time24.split(":");
    return parseInt(hour) * 60 + parseInt(minute);
  };

  const isTimeDisabled = (time24: string): boolean => {
    const isToday = form.meetingDate === currentDate;
    if (!isToday) return false;
    const timeMinutes = getTimeInMinutes(time24);
    return timeMinutes < currentTotalMinutes;
  };

  const generateTimeOptions = () => {
    const options = [];
    const isToday = form.meetingDate === currentDate;
    const minutesList = [0, 15, 30, 45];
    const hours = [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
      22, 23, 0,
    ];

    for (let hour of hours) {
      for (let minute of minutesList) {
        let backendHour: string;
        let displayHour: number;
        let period: string;

        if (hour === 0) {
          backendHour = "00";
          displayHour = 12;
          period = "AM";
        } else if (hour === 12) {
          backendHour = "12";
          displayHour = 12;
          period = "PM";
        } else if (hour < 12) {
          backendHour = hour.toString().padStart(2, "0");
          displayHour = hour;
          period = "AM";
        } else {
          backendHour = hour.toString().padStart(2, "0");
          displayHour = hour - 12;
          period = "PM";
        }

        const backendMinute = minute.toString().padStart(2, "0");
        const backendValue = `${backendHour}:${backendMinute}:00`;
        const minuteStr = minute.toString().padStart(2, "0");
        const displayLabel = `${displayHour}:${minuteStr} ${period}`;
        const isDisabled = isTimeDisabled(backendValue);
        const isCurrent =
          isToday && !isDisabled && backendValue === defaultBackendTime;

        options.push(
          <option
            key={backendValue}
            value={backendValue}
            disabled={isDisabled}
            className={isDisabled ? "text-gray-400" : ""}
          >
            {displayLabel} {isCurrent ? "(current)" : ""}{" "}
            {isDisabled ? "(past)" : ""}
          </option>,
        );
      }
    }
    return options;
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setForm({ ...form, meetingTime: e.target.value });
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setForm({ ...form, meetingDate: newDate });
    if (newDate !== currentDate) {
      setForm((prev) => ({
        ...prev,
        meetingDate: newDate,
        meetingTime: "09:00:00",
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        meetingDate: newDate,
        meetingTime: defaultBackendTime,
      }));
    }
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value.length <= 100) {
      setForm({ ...form, location: value });
    }
  };

  const handleTopicsChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    if (value.length <= 500) {
      setForm({ ...form, discussionTopics: value });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.employeeId) {
      alert("Please select an employee");
      return;
    }
    if (!form.location.trim()) {
      alert("Please enter a location");
      return;
    }
    if (!form.discussionTopics.trim()) {
      alert("Please enter discussion topics");
      return;
    }
    if (form.meetingDate === currentDate && isTimeDisabled(form.meetingTime)) {
      alert("Cannot select a time that has already passed for today");
      return;
    }

    try {
      const meetingDateTime = `${form.meetingDate}T${form.meetingTime}`;
      const payload = {
        employeeId: form.employeeId,
        meetingDate: meetingDateTime,
        durationMinutes: 30,
        location: form.location,
        discussionTopics: form.discussionTopics,
        isShared: form.isShared,
      };
      await createMeeting(payload).unwrap();
      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Create meeting error:", err);
      alert(err?.data?.message || err?.message || "Failed to create meeting");
    }
  };

  const getEmployeeDisplay = (emp: Employee): string => {
    const name = emp.staffName || emp.name || emp.fullName || "Unknown";
    const staffNo = emp.staffNo || emp.employeeId || "";
    return staffNo ? `${name} (${staffNo})` : name;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">New One-on-One Meeting</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Employee *</label>
            <select
              value={form.employeeId}
              onChange={(e) =>
                setForm({ ...form, employeeId: Number(e.target.value) })
              }
              className="w-full border rounded-lg p-2"
              required
              disabled={employeesLoading}
            >
              <option value="">Select employee</option>
              {employeesLoading ? (
                <option disabled>Loading employees...</option>
              ) : employeeList.length === 0 ? (
                <option disabled>
                  {isAdmin ? "No employees found" : "No subordinates found"}
                </option>
              ) : (
                employeeList.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {getEmployeeDisplay(emp)}
                  </option>
                ))
              )}
            </select>
            {!isAdmin && employeeList.length === 0 && !employeesLoading && (
              <p className="text-xs text-amber-500 mt-1">
                You don't have any subordinates yet
              </p>
            )}
          </div>

          {/* Date + Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Date *</label>
              <input
                type="date"
                value={form.meetingDate}
                onChange={handleDateChange}
                className="w-full border rounded-lg p-2"
                min={currentDate}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Time *</label>
              <select
                value={form.meetingTime}
                onChange={handleTimeChange}
                className="w-full border rounded-lg p-2"
                required
              >
                {generateTimeOptions()}
              </select>
              <p className="text-xs text-gray-400 mt-1">
                {form.meetingDate === currentDate
                  ? `Available from ${convertTo12HourFormat(defaultBackendTime)} onwards for today`
                  : "All times (1:00 AM to 12:00 AM/midnight, 15-min intervals) are available for future dates"}
              </p>
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Location *{" "}
              <span className="text-xs text-gray-400">
                (max 100 characters)
              </span>
            </label>
            <input
              type="text"
              value={form.location}
              onChange={handleLocationChange}
              maxLength={100}
              className="w-full border rounded-lg p-2"
              placeholder="Office, Zoom link, meeting room, etc."
              required
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {form.location.length}/100 characters
              </span>
            </div>
          </div>

          {/* Discussion Topics */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Discussion Topics *{" "}
              <span className="text-xs text-gray-400">
                (max 500 characters)
              </span>
            </label>
            <textarea
              rows={4}
              value={form.discussionTopics}
              onChange={handleTopicsChange}
              maxLength={500}
              className="w-full border rounded-lg p-2"
              placeholder="What will be discussed? (e.g., Career development, project updates, feedback)"
              required
            />
            <div className="flex justify-end mt-1">
              <span className="text-xs text-gray-400">
                {form.discussionTopics.length}/500 characters
              </span>
            </div>
          </div>

          {/* Share Checkbox */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.isShared}
              onChange={(e) => setForm({ ...form, isShared: e.target.checked })}
              id="shareCheck"
              className="w-4 h-4 rounded border-gray-300"
            />
            <label htmlFor="shareCheck" className="text-sm text-gray-700">
              Share meeting details with employee
            </label>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isLoading ? "Creating..." : "Create Meeting"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}