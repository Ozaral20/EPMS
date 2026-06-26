import React, { useState, useEffect, useCallback } from "react";
import type { FeedbackResponse } from "../../types/feedback.types";

interface AdminFilters {
  fromUserId: string;
  toUserId: string;
  department: string;
  type: string;
  startDate: string;
  endDate: string;
}

interface AdminApiResponse {
  content: FeedbackResponse[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

export default function AdminContinuousFeedback(): React.ReactElement {
  const [feedbacks, setFeedbacks] = useState<FeedbackResponse[]>([]);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  const [filters, setFilters] = useState<AdminFilters>({
    fromUserId: "",
    toUserId: "",
    department: "",
    type: "",
    startDate: "",
    endDate: "",
  });

  const fetchFeedbacks = useCallback(async (): Promise<void> => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.fromUserId)
        queryParams.append("fromUserId", filters.fromUserId);
      if (filters.toUserId) queryParams.append("toUserId", filters.toUserId);
      if (filters.department)
        queryParams.append("department", filters.department);
      if (filters.type) queryParams.append("type", filters.type);
      if (filters.startDate) queryParams.append("startDate", filters.startDate);
      if (filters.endDate) queryParams.append("endDate", filters.endDate);

      // ⚠️ သင့် backend API endpoint အတိုင်း ပြင်ပါ
      const response = await fetch(
        `/api/admin/continuous-feedbacks?${queryParams.toString()}`,
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data: AdminApiResponse = await response.json();

      console.log("API Response:", data);

      if (data && Array.isArray(data.content)) {
        setFeedbacks(data.content);
        setTotalElements(data.totalElements || 0);
      } else {
        console.error("Invalid response structure", data);
        setFeedbacks([]);
      }
    } catch (error) {
      console.error("Failed to fetch feedbacks:", error);
      setFeedbacks([]);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchFeedbacks();
  }, [fetchFeedbacks]);

  const handleFilterChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ): void => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = (): void => {
    fetchFeedbacks();
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Continuous Feedback</h1>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 p-4 border rounded">
        <input
          type="text"
          name="fromUserId"
          placeholder="From User ID"
          value={filters.fromUserId}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        />
        <input
          type="text"
          name="toUserId"
          placeholder="To User ID"
          value={filters.toUserId}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        />
        <select
          name="type"
          value={filters.type}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        >
          <option value="">All Types</option>
          <option value="POSITIVE">Positive</option>
          <option value="CONSTRUCTIVE">Constructive</option>
        </select>
        <input
          type="date"
          name="startDate"
          value={filters.startDate}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        />
        <input
          type="date"
          name="endDate"
          value={filters.endDate}
          onChange={handleFilterChange}
          className="border p-2 rounded"
        />
        <button
          onClick={handleApplyFilters}
          className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700"
        >
          Apply Filters
        </button>
      </div>

      {/* Total Count */}
      <div className="mb-4 font-semibold">Total: {totalElements} feedbacks</div>

      {/* Table */}
      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : feedbacks.length === 0 ? (
        <div className="text-gray-500 text-center py-8">
          No feedbacks found.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2 text-left">ID</th>
                <th className="border p-2 text-left">Title</th>
                <th className="border p-2 text-left">From (Giver)</th>
                <th className="border p-2 text-left">To (Receiver)</th>
                <th className="border p-2 text-left">Type</th>
                <th className="border p-2 text-left">Date</th>
                <th className="border p-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {feedbacks.map((fb) => (
                <tr key={fb.id} className="hover:bg-gray-50">
                  <td className="border p-2">{fb.id}</td>
                  <td className="border p-2">{fb.title}</td>
                  <td className="border p-2">
                    {fb.giverName} ({fb.giverStaffNo})
                  </td>
                  <td className="border p-2">
                    {fb.receiverName} ({fb.receiverStaffNo})
                  </td>
                  <td className="border p-2">
                    <span
                      className={`px-2 py-1 rounded text-xs ${
                        fb.type === "POSITIVE"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {fb.type}
                    </span>
                  </td>
                  <td className="border p-2">
                    {new Date(fb.givenAt).toLocaleDateString()}
                  </td>
                  <td className="border p-2">
                    {fb.isRead ? "✓ Read" : "● Unread"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
