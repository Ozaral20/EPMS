// src/pages/GivenFeedbackList.tsx
import { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppSelector } from "../app/hooks";
import {
  useGetFeedbacksByGiverQuery,
  useMarkAsReadMutation,
} from "../features/feedback/feedbackApi";
import {
  ChatBubbleLeftRightIcon,
  EyeIcon,
  UserCircleIcon,
  CalendarIcon,
  ArrowLeftIcon,
  MagnifyingGlassIcon as SearchIcon,
  FunnelIcon,
  XMarkIcon,
  PlusIcon, // ✅ Add PlusIcon here
} from "@heroicons/react/24/outline";

const GivenFeedbackList = () => {
  const { user } = useAppSelector((state) => state.auth);
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [receiverFilter, setReceiverFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [markAsRead] = useMarkAsReadMutation();

  const { data, isLoading, refetch } = useGetFeedbacksByGiverQuery({
    giverId: user?.id!,
    page,
    size: 10,
  });

  const allFeedbacks = data?.content || [];
  const totalElements = data?.totalElements || 0;
  const totalPages = data?.totalPages || 0;

  // Frontend filtering
  const filteredFeedbacks = useMemo(() => {
    return allFeedbacks.filter((fb) => {
      const matchesSearch =
        !search ||
        fb.receiverName.toLowerCase().includes(search.toLowerCase()) ||
        fb.title.toLowerCase().includes(search.toLowerCase());
      const matchesReceiver =
        !receiverFilter ||
        fb.receiverName.toLowerCase().includes(receiverFilter.toLowerCase());
      const matchesType = !typeFilter || fb.type === typeFilter;
      const fbDate = new Date(fb.givenAt);
      const matchesStart = !startDate || fbDate >= new Date(startDate);
      const matchesEnd = !endDate || fbDate <= new Date(endDate);
      return (
        matchesSearch &&
        matchesReceiver &&
        matchesType &&
        matchesStart &&
        matchesEnd
      );
    });
  }, [allFeedbacks, search, receiverFilter, typeFilter, startDate, endDate]);

  const handleViewFeedback = async (id: number) => {
    try {
      await markAsRead(id).unwrap();
      navigate(`/feedback/${id}`);
    } catch {
      navigate(`/feedback/${id}`);
    }
  };

  const getTypeBadge = (type: string) => {
    const styles: Record<string, string> = {
      POSITIVE: "bg-green-100 text-green-800",
      CONSTRUCTIVE: "bg-yellow-100 text-yellow-800",
      COACHING: "bg-blue-100 text-blue-800",
      NEGATIVE: "bg-red-100 text-red-800",
    };
    return styles[type] || "bg-gray-100 text-gray-800";
  };

  const clearFilters = () => {
    setSearch("");
    setReceiverFilter("");
    setTypeFilter("");
    setStartDate("");
    setEndDate("");
    setPage(0);
  };

  const activeFilterCount = [
    search,
    receiverFilter,
    typeFilter,
    startDate,
    endDate,
  ].filter(Boolean).length;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-gray-500">Loading your given feedback...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate("/feedback")}
          className="p-2 rounded-full hover:bg-gray-100 transition"
          title="Back to My Feedback"
        >
          <ArrowLeftIcon className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Feedback I've Given
          </h1>
          <p className="text-gray-500 text-sm mt-0.5">
            All feedback you have shared – filter by employee, type, or date
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Total Given</p>
          <p className="text-2xl font-bold text-gray-900">{totalElements}</p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">With Replies</p>
          <p className="text-2xl font-bold text-blue-600">
            {allFeedbacks.filter((f) => f.replyCount > 0).length}
          </p>
        </div>
        <div className="bg-white rounded-lg border p-4">
          <p className="text-sm text-gray-500">Most Recent</p>
          <p className="text-sm font-medium text-gray-600 truncate">
            {allFeedbacks[0]?.title || "-"}
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-lg border p-4 mb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-gray-700 hover:text-gray-900"
          >
            <FunnelIcon className="w-5 h-5" />
            <span className="font-medium">Filters</span>
            {activeFilterCount > 0 && (
              <span className="ml-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded-full">
                {activeFilterCount}
              </span>
            )}
          </button>
          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1"
            >
              <XMarkIcon className="w-4 h-4" />
              Clear all
            </button>
          )}
        </div>

        {showFilters && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="relative">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by employee name or title..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border rounded-lg"
              />
            </div>
            <input
              type="text"
              placeholder="Employee name (receiver)"
              value={receiverFilter}
              onChange={(e) => setReceiverFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            >
              <option value="">All Types</option>
              <option value="POSITIVE">Positive</option>
              <option value="CONSTRUCTIVE">Constructive</option>
              <option value="COACHING">Coaching</option>
              <option value="NEGATIVE">Negative</option>
            </select>
            <input
              type="date"
              placeholder="Start Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            />
            <input
              type="date"
              placeholder="End Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border rounded-lg"
            />
          </div>
        )}
      </div>

      {/* Feedback List */}
      <div className="space-y-4">
        {filteredFeedbacks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border">
            <ChatBubbleLeftRightIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">No matching feedback found.</p>
            <Link
              to="/feedback/create"
              state={{ refetchList: refetch }}
              className="inline-flex items-center gap-2 mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <PlusIcon className="w-5 h-5" />
              Give Feedback Now
            </Link>
          </div>
        ) : (
          filteredFeedbacks.map((feedback) => (
            <div
              key={feedback.id}
              className="bg-white rounded-lg border shadow-sm hover:shadow-md transition p-5"
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getTypeBadge(feedback.type)}`}
                    >
                      {feedback.type}
                    </span>
                    {!feedback.isShared && (
                      <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                        Private
                      </span>
                    )}
                    {feedback.scheduledFor && (
                      <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-600 rounded-full">
                        Scheduled
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {feedback.title}
                  </h3>
                  <p className="text-gray-600 line-clamp-2 mb-3">
                    {feedback.content}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <UserCircleIcon className="w-4 h-4" />
                      <span>To: {feedback.receiverName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <CalendarIcon className="w-4 h-4" />
                      <span>
                        {new Date(feedback.givenAt).toLocaleDateString()}
                      </span>
                    </div>
                    {feedback.replyCount > 0 && (
                      <span className="text-blue-600">
                        💬 {feedback.replyCount}{" "}
                        {feedback.replyCount === 1 ? "reply" : "replies"}
                      </span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => handleViewFeedback(feedback.id)}
                  className="p-2 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-gray-100"
                  title="View details"
                >
                  <EyeIcon className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="px-3 py-1 border rounded-lg disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="px-3 py-1 border rounded-lg disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default GivenFeedbackList;
