

import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";

import {
  useGetMyMeetingsAsManagerQuery,
  useGetSharedMeetingsForEmployeeQuery,
  useCancelMeetingMutation, // ✅ FIXED: Changed from useDeleteMeetingWithReasonMutation
  useRescheduleMeetingMutation,
  useGetAllMeetingsAsAdminQuery,
} from "../features/meetings/meetingApi";
import { useGetEligibleEmployeesForMeetingQuery } from "../features/meetings/meetingApi";
import CreateMeetingModal from "../components/CreateMeetingModal";
import DeleteMeetingModal from "../components/DeleteMeetingModal";
// import AttendanceStatus from "../components/AttendanceStatus";
import Toast from "../components/Toast";
import {
  Plus,
  Trash2,
  Calendar,
  MapPin,
  Clock,
  Eye,
  Search,
  Filter,
  X,
  Users,
  User,
  ChevronDown,
  ChevronUp,
  RefreshCw,
} from "lucide-react";
import type { MeetingResponse } from "../features/meetings/meetingApi";
import {formatDate} from "../utils/dateUtils";
type ViewType = "grid" | "list";
type FilterStatus = "ALL" | "SCHEDULED" | "COMPLETED" | "CANCELLED";
type FilterAttendance = "ALL" | "PENDING" | "CONFIRMED" | "DECLINED";

export default function MeetingsPage() {
  const navigate = useNavigate();
  const { user } = useAppSelector((state) => state.auth);

  // State
  const [page, setPage] = useState<number>(0);
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [rescheduleId, setRescheduleId] = useState<number | null>(null);
  const [newDate, setNewDate] = useState<string>("");
  const [rescheduleReason, setRescheduleReason] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    title: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | "info";
  } | null>(null);
  const [optimisticMeetingCount, setOptimisticMeetingCount] = useState(0);
  const [optimisticSharedCount, setOptimisticSharedCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  // Filter states
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [attendanceFilter, setAttendanceFilter] =
    useState<FilterAttendance>("ALL");
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({
    start: "",
    end: "",
  });
  const [viewType, setViewType] = useState<ViewType>("list");
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"date" | "name">("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Permissions
  const userPermissions = user?.permissions || [];
  const userRole = user?.role;
  const isAdmin =
    userRole === "ADMIN" ||
    userRole === "Admin" ||
    userPermissions.includes("ROLE_ADMIN") ||
    userPermissions.includes("ADMIN");

  const hasCreatePermission = userPermissions.includes(
    "ContinuousFeedback:CREATE",
  );
  const hasReadPermission =
    userPermissions.includes("ContinuousFeedback:READ") ||
    userPermissions.includes("ContinuousFeedback:VIEW_OWN_FEEDBACK") ||
    userPermissions.includes("ContinuousFeedback:VIEW_TEAM_FEEDBACK") ||
    userPermissions.includes("ContinuousFeedback:VIEW_DEPARTMENT_FEEDBACK");

  const canViewMeetings = hasCreatePermission || hasReadPermission || isAdmin;
  const canCreateMeeting = hasCreatePermission || isAdmin;

  // Queries
  const {
    data: adminMeetings,
    refetch: refetchAdmin,
    isLoading: adminLoading,
  } = useGetAllMeetingsAsAdminQuery(
    {
      page,
      size: 20,
      search: searchTerm,
      status: statusFilter !== "ALL" ? statusFilter : undefined,
      _refresh: refreshKey, // ✅ ထည့်ပါ
    },
    { skip: !isAdmin },
  );

  const {
    data: managerMeetings,
    refetch: refetchManager,
    isLoading: managerLoading,
  } = useGetMyMeetingsAsManagerQuery(
    { page, size: 20, _refresh: refreshKey },
    { skip: !hasCreatePermission || isAdmin },
  );

  const {
    data: employeeMeetings,
    refetch: refetchEmployee,
    isLoading: employeeLoading,
  } = useGetSharedMeetingsForEmployeeQuery(
    { page, size: 20, _refresh: refreshKey },
    { skip: hasCreatePermission || isAdmin },
  );

  const { data: employees = [] } = useGetEligibleEmployeesForMeetingQuery();
  const [cancelMeeting] = useCancelMeetingMutation(); // ✅ FIXED: Changed from useDeleteMeetingWithReasonMutation
  const [rescheduleMeeting] = useRescheduleMeetingMutation();

  // Determine which meetings to display and get totalElements
  let meetings: MeetingResponse[] = [];
  let totalPages: number = 0;
  let totalElementsCount: number = 0;
  let isLoading: boolean = false;

  if (isAdmin && adminMeetings) {
    meetings = adminMeetings?.content || [];
    totalPages = adminMeetings?.totalPages || 0;
    totalElementsCount = adminMeetings?.totalElements || 0;
    isLoading = adminLoading;
  } else if (hasCreatePermission && managerMeetings) {
    meetings = managerMeetings?.content || [];
    totalPages = managerMeetings?.totalPages || 0;
    totalElementsCount = managerMeetings?.totalElements || 0;
    isLoading = managerLoading;
  } else if (employeeMeetings && canViewMeetings) {
    meetings = employeeMeetings?.content || [];
    totalPages = employeeMeetings?.totalPages || 0;
    totalElementsCount = employeeMeetings?.totalElements || 0;
    isLoading = employeeLoading;
  }

  // Filtered meetings (for display on current page)
  const filteredMeetings = useMemo(() => {
    let filtered = [...meetings];

    if (searchTerm) {
      filtered = filtered.filter(
        (m) =>
          m.employeeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          m.managerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          m.discussionTopics?.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    if (statusFilter !== "ALL") {
      filtered = filtered.filter((m) => m.status === statusFilter);
    }

    if ((isAdmin || hasCreatePermission) && attendanceFilter !== "ALL") {
      filtered = filtered.filter((m) => {
        if (attendanceFilter === "PENDING")
          return !m.attendanceStatus || m.attendanceStatus === "SCHEDULED";
        if (attendanceFilter === "CONFIRMED")
          return m.attendanceStatus === "CONFIRMED";
        if (attendanceFilter === "DECLINED")
          return m.attendanceStatus === "DECLINED";
        return true;
      });
    }

    if (dateRange.start) {
      filtered = filtered.filter(
        (m) => new Date(m.meetingDate) >= new Date(dateRange.start),
      );
    }
    if (dateRange.end) {
      filtered = filtered.filter(
        (m) => new Date(m.meetingDate) <= new Date(dateRange.end),
      );
    }

    filtered.sort((a, b) => {
      if (sortBy === "date") {
        const dateA = new Date(a.meetingDate).getTime();
        const dateB = new Date(b.meetingDate).getTime();
        return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
      }
      if (sortBy === "name") {
        const nameA =
          isAdmin || hasCreatePermission ? a.employeeName : a.managerName;
        const nameB =
          isAdmin || hasCreatePermission ? b.employeeName : b.managerName;
        return sortOrder === "asc"
          ? nameA.localeCompare(nameB)
          : nameB.localeCompare(nameA);
      }
      return 0;
    });

    return filtered;
  }, [
    meetings,
    searchTerm,
    statusFilter,
    attendanceFilter,
    dateRange,
    sortBy,
    sortOrder,
    isAdmin,
    hasCreatePermission,
  ]);

  // ✅ CORRECTED: Refetch based on user role
  const refetch = () => {
    if (isAdmin) {
      refetchAdmin();
    } else if (hasCreatePermission) {
      refetchManager();
    } else {
      refetchEmployee();
    }
  };

  // Auto-refresh on new notification
  // useEffect(() => {
  //   const handleNewNotification = (event: CustomEvent) => {
  //     const notification = event.detail;
  //     if (notification.type?.startsWith("MEETING_")) {
  //       setToast({ message: notification.message, type: "success" });
  //       refetch();
  //     }
  //   };
  //   window.addEventListener(
  //     "new-notification",
  //     handleNewNotification as EventListener,
  //   );
  //   return () =>
  //     window.removeEventListener(
  //       "new-notification",
  //       handleNewNotification as EventListener,
  //     );
  // }, [refetch]);
  // useEffect(() => {
  //   const handleNewNotification = (event: CustomEvent) => {
  //     const notification = event.detail;

  //     // ✅ Meeting created notification ရောက်ရင် optimistic တိုးမယ်
  //     if (notification.type?.startsWith("MEETING")) {
  //       setToast({ message: notification.message, type: "success" });

  //       // ✅ optimistic count တိုးမယ်
  //       setOptimisticMeetingCount((prev) => prev + 1);
  //       if (notification.type === "MEETING_CREATED") {
  //         setOptimisticSharedCount((prev) => prev + 1);
  //       }

  //       refetch();
  //     }
  //   };

  //   window.addEventListener(
  //     "new-notification",
  //     handleNewNotification as EventListener,
  //   );
  //   return () =>
  //     window.removeEventListener(
  //       "new-notification",
  //       handleNewNotification as EventListener,
  //     );
  // }, [refetch]);
  // Auto-refresh on new notification (WebSocket)
  useEffect(() => {
    const handleNewNotification = (event: CustomEvent) => {
      const notification = event.detail;
      if (notification.type?.startsWith("MEETING_")) {
        setToast({ message: notification.message, type: "success" });
        setOptimisticMeetingCount((prev) => prev + 1);
        setOptimisticSharedCount((prev) => prev + 1);

        // ✅ Force fresh fetch – change cache key
        setRefreshKey((prev) => prev + 1);
        refetch();
      }
    };
    window.addEventListener(
      "new-notification",
      handleNewNotification as EventListener,
    );
    return () =>
      window.removeEventListener(
        "new-notification",
        handleNewNotification as EventListener,
      );
  }, [refetch]);

  // ✅ Polling fallback – ဒီမှာ ထည့်ပါ (WebSocket effect ပြီးရင်)
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Reset optimistic when real data changes

  // Handlers for delete, reschedule, etc.
  // ✅ FIXED: Using cancelMeeting instead of deleteWithReason
  const handleDeleteWithReason = async (reason: string) => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await cancelMeeting({ id: deleteTarget.id, reason }).unwrap();
      refetch();
      setPage(0);
      setDeleteTarget(null);
      setToast({ message: "Meeting cancelled successfully", type: "success" });
    } catch (err: any) {
      setToast({
        message: err?.data?.message || "Failed to cancel meeting",
        type: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleReschedule = async (id: number) => {
    if (!newDate) return;
    try {
      await rescheduleMeeting({
        id,
        meetingDateTime: newDate,
        rescheduleReason: rescheduleReason || undefined,
      }).unwrap();
      setRescheduleId(null);
      setNewDate("");
      setRescheduleReason("");
      // ✅ Force fresh fetch
      setRefreshKey((prev) => prev + 1);
      refetch();
      setPage(0);
      setToast({
        message: "Meeting rescheduled successfully",
        type: "success",
      });
    } catch (err: any) {
      setToast({
        message: err?.data?.message || "Failed to reschedule meeting",
        type: "error",
      });
    }
  };

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setAttendanceFilter("ALL");
    setDateRange({ start: "", end: "" });
    setSortBy("date");
    setSortOrder("desc");
  };

  // ✅ CORRECTED STATS - using API response stats if available, otherwise calculate from current page
  const total = totalElementsCount;

  // Get stats from API response (preferred) or calculate from current page
  let scheduled = 0;
  let completed = 0;
  let cancelled = 0;
  let shared = 0;

  if (isAdmin && adminMeetings) {
    // Try to get stats from API response
    scheduled =
      (adminMeetings as any).totalScheduled ??
      meetings.filter((m) => m.status === "SCHEDULED").length;
    completed =
      (adminMeetings as any).totalCompleted ??
      meetings.filter((m) => m.status === "COMPLETED").length;
    cancelled =
      (adminMeetings as any).totalCancelled ??
      meetings.filter((m) => m.status === "CANCELLED").length;
    shared =
      (adminMeetings as any).totalShared ??
      meetings.filter((m) => m.isShared).length;
  } else if (hasCreatePermission && managerMeetings) {
    scheduled =
      (managerMeetings as any).totalScheduled ??
      meetings.filter((m) => m.status === "SCHEDULED").length;
    completed =
      (managerMeetings as any).totalCompleted ??
      meetings.filter((m) => m.status === "COMPLETED").length;
    cancelled =
      (managerMeetings as any).totalCancelled ??
      meetings.filter((m) => m.status === "CANCELLED").length;
    shared =
      (managerMeetings as any).totalShared ??
      meetings.filter((m) => m.isShared).length;
  } else if (employeeMeetings && canViewMeetings) {
    scheduled =
      (employeeMeetings as any).totalScheduled ??
      meetings.filter((m) => m.status === "SCHEDULED").length;
    completed =
      (employeeMeetings as any).totalCompleted ??
      meetings.filter((m) => m.status === "COMPLETED").length;
    cancelled =
      (employeeMeetings as any).totalCancelled ??
      meetings.filter((m) => m.status === "CANCELLED").length;
    shared =
      (employeeMeetings as any).totalShared ??
      meetings.filter((m) => m.isShared).length;
  }
  // 3. နောက်မှ useEffect ကို ထည့်ပါ
  useEffect(() => {
    if (optimisticMeetingCount > 0 || optimisticSharedCount > 0) {
      setOptimisticMeetingCount(0);
      setOptimisticSharedCount(0);
    }
  }, [total, shared]);
  const getViewTypeText = () => {
    if (isAdmin) return "Admin View";
    if (hasCreatePermission) return "Manager View";
    return "My Meetings";
  };

  const getViewTypeColor = () => {
    if (isAdmin) return "bg-purple-100 text-purple-800";
    if (hasCreatePermission) return "bg-blue-100 text-blue-800";
    return "bg-gray-100 text-gray-800";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-3" />
          <p className="text-gray-500">Loading meetings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">
                  One on One Meetings
                </h1>
                <span
                  className={`text-xs px-2 py-1 rounded-full ${getViewTypeColor()}`}
                >
                  {getViewTypeText()}
                </span>
              </div>
              <p className="text-gray-500 text-sm">
                {isAdmin
                  ? "View and manage all meetings across the organization"
                  : hasCreatePermission
                    ? "Manage your team meetings - create, edit, and track attendance"
                    : "View meetings scheduled with your manager"}
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() =>
                  setViewType(viewType === "list" ? "grid" : "list")
                }
                className="p-2 border rounded-lg hover:bg-gray-50 transition"
              >
                {viewType === "list" ? "Grid View" : "List View"}
              </button>
              <button
                onClick={refetch}
                className="p-2 border rounded-lg hover:bg-gray-50 transition"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
              {canCreateMeeting && (
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition"
                >
                  <Plus className="w-4 h-4" /> New Meeting
                </button>
              )}
            </div>
          </div>

          {/* Stats Cards */}
          {/* <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-600">{total}</p>
              <p className="text-xs text-gray-600">Total Meetings</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-yellow-600">{scheduled}</p>
              <p className="text-xs text-gray-600">Scheduled</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-green-600">{completed}</p>
              <p className="text-xs text-gray-600">Completed</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-red-600">{cancelled}</p>
              <p className="text-xs text-gray-600">Cancelled</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-purple-600">{shared}</p>
              <p className="text-xs text-gray-600">Shared</p>
            </div>
          </div> */}
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
            <div className="bg-blue-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-blue-600">
                {total + optimisticMeetingCount}
              </p>
              <p className="text-xs text-gray-600">Total Meetings</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-yellow-600">{scheduled}</p>
              <p className="text-xs text-gray-600">Scheduled</p>
            </div>
            <div className="bg-green-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-green-600">{completed}</p>
              <p className="text-xs text-gray-600">Completed</p>
            </div>
            <div className="bg-red-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-red-600">{cancelled}</p>
              <p className="text-xs text-gray-600">Cancelled</p>
            </div>
            <div className="bg-purple-50 rounded-lg p-3 text-center">
              <p className="text-2xl font-bold text-purple-600">
                {shared + optimisticSharedCount}
              </p>
              <p className="text-xs text-gray-600">Shared</p>
            </div>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="bg-white rounded-xl shadow-sm border p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by employee, manager, or topics..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-4 py-2 border rounded-lg flex items-center gap-2 hover:bg-gray-50 transition"
            >
              <Filter className="w-4 h-4" />
              Filters
              {showFilters ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {(searchTerm ||
              statusFilter !== "ALL" ||
              attendanceFilter !== "ALL" ||
              dateRange.start ||
              dateRange.end) && (
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-red-600 border rounded-lg flex items-center gap-2 hover:bg-red-50 transition"
              >
                <X className="w-4 h-4" />
                Clear
              </button>
            )}
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium mb-1">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as FilterStatus)
                  }
                  className="w-full border rounded-lg p-2"
                >
                  <option value="ALL">All Status</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
              </div>
              {/* {(isAdmin || hasCreatePermission) && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Attendance
                  </label>
                  <select
                    value={attendanceFilter}
                    onChange={(e) =>
                      setAttendanceFilter(e.target.value as FilterAttendance)
                    }
                    className="w-full border rounded-lg p-2"
                  >
                    <option value="ALL">All</option>
                    <option value="PENDING">Pending</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="DECLINED">Declined</option>
                  </select>
                </div>
              )} */}
              <div>
                <label className="block text-sm font-medium mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, start: e.target.value })
                  }
                  className="w-full border rounded-lg p-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, end: e.target.value })
                  }
                  className="w-full border rounded-lg p-2"
                />
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-500">
            Showing {filteredMeetings.length} of {meetings.length} meetings
          </p>
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "date" | "name")}
              className="border rounded-lg p-1 text-sm"
            >
              <option value="date">Sort by Date</option>
              <option value="name">Sort by Name</option>
            </select>
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="border rounded-lg p-1 px-2 text-sm"
            >
              {sortOrder === "asc" ? "↑" : "↓"}
            </button>
          </div>
        </div>

        {/* Meeting List/Grid */}
        {filteredMeetings.length === 0 ? (
          <div className="bg-white rounded-xl border p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">
              {searchTerm || statusFilter !== "ALL"
                ? "No meetings match your filters"
                : isAdmin
                  ? "No meetings found in the system."
                  : hasCreatePermission
                    ? "No meetings yet. Click 'New Meeting' to create one."
                    : "No shared meetings yet. Your manager will share meeting notes with you."}
            </p>
          </div>
        ) : viewType === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMeetings.map((meeting) => (
              <MeetingCard
                key={meeting.id}
                meeting={meeting}
                isAdmin={isAdmin}
                isManager={hasCreatePermission}
                onView={() => navigate(`/meetings/${meeting.id}`)}
                onReschedule={() => {
                  setRescheduleId(meeting.id);
                  setNewDate(meeting.meetingDate.slice(0, 16));
                }}
                onDelete={() =>
                  setDeleteTarget({
                    id: meeting.id,
                    title: `Meeting with ${isAdmin || hasCreatePermission ? meeting.employeeName : meeting.managerName} on ${new Date(meeting.meetingDate).toLocaleString()}`,
                  })
                }
                showReschedule={rescheduleId === meeting.id}
                rescheduleData={{
                  newDate,
                  rescheduleReason,
                  setNewDate,
                  setRescheduleReason,
                  handleReschedule,
                  setRescheduleId,
                }}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMeetings.map((meeting) => (
              <MeetingListItem
                key={meeting.id}
                meeting={meeting}
                isAdmin={isAdmin}
                isManager={hasCreatePermission}
                isEmployee={!isAdmin && !hasCreatePermission}
                onView={() => navigate(`/meetings/${meeting.id}`)}
                onReschedule={() => {
                  setRescheduleId(meeting.id);
                  setNewDate(meeting.meetingDate.slice(0, 16));
                }}
                onDelete={() =>
                  setDeleteTarget({
                    id: meeting.id,
                    title: `Meeting with ${isAdmin || hasCreatePermission ? meeting.employeeName : meeting.managerName} on ${new Date(meeting.meetingDate).toLocaleString()}`,
                  })
                }
                showReschedule={rescheduleId === meeting.id}
                rescheduleData={{
                  newDate,
                  rescheduleReason,
                  setNewDate,
                  setRescheduleReason,
                  handleReschedule,
                  setRescheduleId,
                }}
              />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            <button
              disabled={page === 0}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm py-1">
              Page {page + 1} of {totalPages}
            </span>
            <button
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 border rounded hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreateModal && (
        <CreateMeetingModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            setPage(0);
            refetch();
            setShowCreateModal(false);
          }}
        />
      )}
      {deleteTarget && (
        <DeleteMeetingModal
          meetingId={deleteTarget.id}
          meetingTitle={deleteTarget.title}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteWithReason}
          isLoading={isDeleting}
        />
      )}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
          duration={4000}
        />
      )}
    </div>
  );
}

// Grid Card Component
function MeetingCard({
  meeting,
  isAdmin,
  isManager,
  onView,
  onReschedule,
  onDelete,
  showReschedule,
  rescheduleData,
}: any) {
  return (
    <div
      className="bg-white rounded-xl border shadow-sm hover:shadow-md transition cursor-pointer"
      onClick={onView}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            {isAdmin || isManager ? (
              <Users className="w-4 h-4 text-gray-400" />
            ) : (
              <User className="w-4 h-4 text-gray-400" />
            )}
            <span className="font-medium text-sm">
              {isAdmin
                ? `${meeting.managerName} → ${meeting.employeeName}`
                : isManager
                  ? `With: ${meeting.employeeName}`
                  : `With: ${meeting.managerName}`}
            </span>
          </div>
          <span
            className={`text-xs px-2 py-0.5 rounded-full ${
              meeting.status === "SCHEDULED"
                ? "bg-yellow-100 text-yellow-800"
                : meeting.status === "COMPLETED"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
            }`}
          >
            {meeting.status}
          </span>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-gray-500">
            <Calendar className="w-3 h-3" />
            <span>{new Date(meeting.meetingDate).toLocaleString()}</span>
          </div>

          {meeting.location && (
            <div className="flex items-center gap-2 text-gray-500">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{meeting.location}</span>
            </div>
          )}
        </div>

        {(isAdmin || isManager) && (
          <div className="mt-3 pt-3 border-t flex justify-end gap-2">
            {meeting.status === "SCHEDULED" && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onReschedule();
                }}
                className="text-blue-500 hover:bg-blue-50 p-1 rounded"
              >
                <Calendar className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete();
              }}
              className="text-red-500 hover:bg-red-50 p-1 rounded"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {showReschedule && (
        <div
          className="p-4 border-t bg-gray-50"
          onClick={(e) => e.stopPropagation()}
        >
          <RescheduleForm {...rescheduleData} meetingId={meeting.id} />
        </div>
      )}
    </div>
  );
}

function MeetingListItem({
  meeting,
  isAdmin,
  isManager,
  isEmployee,
  onView,
  onReschedule,
  onDelete,
  showReschedule,
  rescheduleData,
}: any) {
  return (
    <div className="bg-white rounded-xl border shadow-sm hover:shadow-md transition">
      <div className="p-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          {/* ✅ Remove onClick from this div */}
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {/* ✅ Add onClick only to the title */}
              <h3
                className="font-semibold cursor-pointer hover:text-blue-600"
                onClick={(e) => {
                  e.preventDefault();
                  onView();
                }}
              >
                {isAdmin
                  ? `${meeting.managerName} → ${meeting.employeeName}`
                  : isManager
                    ? `With: ${meeting.employeeName} (${meeting.employeeStaffNo})`
                    : `With: ${meeting.managerName}`}
              </h3>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  meeting.status === "SCHEDULED"
                    ? "bg-yellow-100 text-yellow-800"
                    : meeting.status === "COMPLETED"
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                }`}
              >
                {meeting.status}
              </span>
              {/* {(isAdmin || isManager) && (
                // <AttendanceStatus
                //   meetingId={meeting.id}
                //   currentStatus={meeting.attendanceStatus || "SCHEDULED"}
                //   onUpdate={() => {}}
                // />
                // Use this:

                // <AttendanceStatus
                //   meetingId={meeting.id}
                //   currentStatus={meeting.attendanceStatus || "SCHEDULED"}
                //   // onUpdate is optional - can be omitted
                // />
              )} */}
              {meeting.isShared && (
                <span className="text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                  Shared
                </span>
              )}
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {formatDate(meeting.meetingDate)}
              </span>
              {/* <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {meeting.durationMinutes} min
              </span> */}
              {meeting.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {meeting.location}
                </span>
              )}
            </div>
            {meeting.discussionTopics && (
              <p className="text-sm text-gray-600 mt-2">
                <strong>Topics:</strong>{" "}
                {meeting.discussionTopics.substring(0, 80)}...
              </p>
            )}
          </div>

          {/* ✅ Manager/Admin Action Buttons */}
          {(isAdmin || isManager) && meeting.status !== "CANCELLED" && (
            <div className="flex gap-2 items-center">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onView();
                }}
                className="text-gray-500 hover:text-blue-600 hover:bg-gray-100 p-1.5 rounded transition"
                title="View Details"
              >
                <Eye className="w-4 h-4" />
              </button>
              {meeting.status === "SCHEDULED" && (
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onReschedule();
                  }}
                  className="text-gray-500 hover:text-blue-600 hover:bg-blue-50 p-1.5 rounded transition"
                  title="Reschedule"
                >
                  <Calendar className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDelete();
                }}
                className="text-gray-500 hover:text-red-600 hover:bg-red-50 p-1.5 rounded transition"
                title="Cancel Meeting"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ✅ Employee Action Button */}
          {isEmployee && (
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onView();
              }}
              className="text-gray-500 hover:text-blue-600 hover:bg-gray-100 p-1.5 rounded transition"
              title="View Details"
            >
              <Eye className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {showReschedule && (
        <div
          className="p-4 border-t bg-gray-50"
          onClick={(e) => e.stopPropagation()}
        >
          <RescheduleForm {...rescheduleData} meetingId={meeting.id} />
        </div>
      )}
    </div>
  );
}

// function RescheduleForm({
//   meetingId,
//   newDate,
//   rescheduleReason,
//   setNewDate,
//   setRescheduleReason,
//   handleReschedule,
//   setRescheduleId,
// }: any) {
//   return (
//     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//       <div>
//         <label className="block text-sm font-medium mb-1">
//           New Date & Time
//         </label>
//         <input
//           type="datetime-local"
//           value={newDate}
//           onChange={(e) => setNewDate(e.target.value)}
//           className="border rounded-lg p-2 w-full text-sm"
//           min={new Date().toISOString().slice(0, 16)}
//         />
//       </div>
//       <div>
//         <label className="block text-sm font-medium mb-1">
//           Reason (optional)
//         </label>
//         <input
//           type="text"
//           placeholder="Why reschedule?"
//           value={rescheduleReason}
//           onChange={(e) => setRescheduleReason(e.target.value)}
//           className="border rounded-lg p-2 w-full text-sm"
//         />
//       </div>
//       <div className="flex justify-end gap-2 md:col-span-2">
//         <button
//           onClick={() => setRescheduleId(null)}
//           className="px-3 py-1 border rounded-lg text-sm hover:bg-gray-100"
//         >
//           Cancel
//         </button>
//         <button
//           onClick={() => handleReschedule(meetingId)}
//           className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
//         >
//           Confirm Reschedule
//         </button>
//       </div>
//     </div>
//   );
// }

// Reschedule Form Component - SIMPLE FIX
function RescheduleForm({
  meetingId,
  newDate,
  rescheduleReason,
  setNewDate,
  setRescheduleReason,
  handleReschedule,
  setRescheduleId,
}: any) {
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await handleReschedule(meetingId);
  };

  return (
    <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">
            New Date & Time
          </label>
          <input
            type="datetime-local"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="border rounded-lg p-2 w-full text-sm"
            min={new Date().toISOString().slice(0, 16)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">
            Reason (optional)
          </label>
          <input
            type="text"
            placeholder="Why reschedule?"
            value={rescheduleReason}
            onChange={(e) => setRescheduleReason(e.target.value)}
            className="border rounded-lg p-2 w-full text-sm"
          />
        </div>
        <div className="flex justify-end gap-2 md:col-span-2">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setRescheduleId(null);
            }}
            className="px-3 py-1 border rounded-lg text-sm hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
          >
            Confirm Reschedule
          </button>
        </div>
      </div>
    </form>
  );
}
