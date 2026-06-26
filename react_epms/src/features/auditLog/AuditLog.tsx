// features/auditLog/AuditLog.tsx
import React, { useState } from "react";
import {
  useGetAuditLogsQuery,
  useGetModulesQuery,
  useGetActionsQuery,
  useGetActionsByModuleQuery,
  useGetUsersQuery,
} from "../../services/auditLogApi";
import { format } from "date-fns";
import { 
  Search, Filter, X, ChevronLeft, ChevronRight, 
  Eye, FileText, Calendar
} from "lucide-react";
import Toast from "../../components/Toast";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Custom calendar header with year/month navigation
const CustomCalendarHeader = ({ 
  date, 
  decreaseMonth, 
  increaseMonth, 
  prevMonthButtonDisabled, 
  nextMonthButtonDisabled,
  decreaseYear,
  increaseYear,
  prevYearButtonDisabled,
  nextYearButtonDisabled,
  changeYear,
  changeMonth,
  viewDate
}: any) => {
  const years = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - 5 + i);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  return (
    <div className="bg-[#044f76] text-white p-2 rounded-t-lg">
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={decreaseYear}
          disabled={prevYearButtonDisabled}
          className="p-1 hover:bg-white/20 rounded transition-colors disabled:opacity-50"
        >
          {"<<"}
        </button>
        <button
          onClick={decreaseMonth}
          disabled={prevMonthButtonDisabled}
          className="p-1 hover:bg-white/20 rounded transition-colors disabled:opacity-50"
        >
          {"<"}
        </button>
        
        <div className="flex gap-2">
          <select
            value={format(date, "MMMM")}
            onChange={({ target: { value } }) => changeMonth(months.indexOf(value))}
            className="bg-white/20 text-white rounded px-2 py-1 text-sm cursor-pointer hover:bg-white/30 transition-colors"
          >
            {months.map(month => (
              <option key={month} value={month} className="text-gray-900">
                {month}
              </option>
            ))}
          </select>
          
          <select
            value={format(date, "yyyy")}
            onChange={({ target: { value } }) => changeYear(parseInt(value))}
            className="bg-white/20 text-white rounded px-2 py-1 text-sm cursor-pointer hover:bg-white/30 transition-colors"
          >
            {years.map(year => (
              <option key={year} value={year} className="text-gray-900">
                {year}
              </option>
            ))}
          </select>
        </div>
        
        <button
          onClick={increaseMonth}
          disabled={nextMonthButtonDisabled}
          className="p-1 hover:bg-white/20 rounded transition-colors disabled:opacity-50"
        >
          {">"}
        </button>
        <button
          onClick={increaseYear}
          disabled={nextYearButtonDisabled}
          className="p-1 hover:bg-white/20 rounded transition-colors disabled:opacity-50"
        >
          {">>"}
        </button>
      </div>
    </div>
  );
};

const AuditLog: React.FC = () => {
  // ==================== FILTER STATES ====================
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [selectedModule, setSelectedModule] = useState<string>("");
  const [selectedAction, setSelectedAction] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [selectedLog, setSelectedLog] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  
  // ==================== DATE RANGE STATES ====================
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [quickRange, setQuickRange] = useState<string>("");
  
  // ==================== TOAST STATE ====================
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);
  
  const pageSize = 15;

  // ==================== FETCH DATA ====================
  const { data: users } = useGetUsersQuery();
  const { data: modules } = useGetModulesQuery();
  const { data: allActions } = useGetActionsQuery();
  
  const { data: actionsByModule } = useGetActionsByModuleQuery(selectedModule, {
    skip: !selectedModule,
  });
  
  const displayActions = selectedModule ? (actionsByModule || []) : (allActions || []);
  
  const formatDateForAPI = (date: Date | null) => {
    if (!date) return undefined;
    return format(date, "yyyy-MM-dd");
  };
  
  // ==================== HELPER FUNCTION FOR YEAR PARAM ====================
  const getYearParam = () => {
    const hasActiveFilters = 
      selectedUserId !== "" ||
      selectedModule !== "" ||
      selectedAction !== "" ||
      searchTerm !== "" ||
      quickRange !== "" ||
      startDate !== null ||
      endDate !== null;
    
    if (!hasActiveFilters) {
      return new Date().getFullYear();
    }
    return undefined;
  };
  
  const { data, isLoading, isError } = useGetAuditLogsQuery({
    userId: selectedUserId ? parseInt(selectedUserId) : undefined,
    module: selectedModule || undefined,
    action: selectedAction || undefined,
    year: getYearParam(),
    startDate: startDate ? formatDateForAPI(startDate) : undefined,
    endDate: endDate ? formatDateForAPI(endDate) : undefined,
    search: searchTerm || undefined,
    page,
    size: pageSize,
  });

  // ==================== HELPER FUNCTIONS ====================
  const getActionBadgeColor = (action: string) => {
    switch (action?.toUpperCase()) {
      case "UPDATE": return "bg-blue-100 text-blue-800";
      case "CREATE": return "bg-green-100 text-green-800";
      case "DELETE": return "bg-red-100 text-red-800";
      case "LOGIN_SUCCESS": return "bg-purple-100 text-purple-800";
      case "LOGIN_FAILED": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getModuleBadgeColor = (module: string) => {
    switch (module) {
      case "PROFILE": return "bg-indigo-100 text-indigo-800";
      case "PROFILE_IMAGE": return "bg-cyan-100 text-cyan-800";
      case "AUTH": return "bg-yellow-100 text-yellow-800";
      case "KPI": return "bg-emerald-100 text-emerald-800";
      case "APPRAISAL": return "bg-rose-100 text-rose-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatDateDisplay = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy HH:mm:ss");
    } catch {
      return dateString;
    }
  };

  const resetFilters = () => {
    setSelectedUserId("");
    setSelectedModule("");
    setSelectedAction("");
    setSearchTerm("");
    setStartDate(null);
    setEndDate(null);
    setQuickRange("");
    setPage(0);
  };

  const handleViewChanges = (log: any) => {
    setSelectedLog(log);
    setShowModal(true);
  };

  // ==================== QUICK DATE RANGE ====================
  const handleQuickRange = (range: string) => {
    setQuickRange(range);
    
    if (!range) {
      setStartDate(null);
      setEndDate(null);
      setPage(0);
      return;
    }
    
    const today = new Date();
    let start: Date = new Date();
    let end: Date = new Date();
    
    switch(range) {
      case "today":
        start = today;
        end = today;
        break;
      case "yesterday":
        start = new Date(today);
        start.setDate(today.getDate() - 1);
        end = new Date(today);
        end.setDate(today.getDate() - 1);
        break;
      case "last7days":
        start = new Date(today);
        start.setDate(today.getDate() - 7);
        end = today;
        break;
      case "last30days":
        start = new Date(today);
        start.setDate(today.getDate() - 30);
        end = today;
        break;
      case "thisMonth":
        start = new Date(today.getFullYear(), today.getMonth(), 1);
        end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        break;
      case "lastMonth":
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0);
        break;
      case "thisYear":
        start = new Date(today.getFullYear(), 0, 1);
        end = new Date(today.getFullYear(), 11, 31);
        break;
      default:
        return;
    }
    
    setStartDate(start);
    setEndDate(end);
    setPage(0);
  };

  const activeFilterCount = [
    selectedUserId, selectedModule, selectedAction, searchTerm,
    startDate || endDate ? "dateRange" : null
  ].filter(f => f && f !== "").length;

  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-3">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#044f76]"></div>
        <div className="text-[#044f76]">Loading audit logs...</div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Header */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold text-[#044f76] flex items-center gap-2">
          <FileText className="w-5 h-5 md:w-6 md:h-6" />
          Audit Logs
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">Track and monitor all system activities</p>
      </div>

      {/* Filters Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        {/* Filter Header */}
        <div className="px-4 py-2 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-xs font-medium text-gray-700">Filters</span>
            {activeFilterCount > 0 && (
              <span className="px-1.5 py-0.5 text-xs bg-[#044f76] text-white rounded-full">
                {activeFilterCount}
              </span>
            )}
          </div>
          {activeFilterCount > 0 && (
            <button onClick={resetFilters} className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700">
              <X className="w-3 h-3" />
              Clear all
            </button>
          )}
        </div>
        
        {/* Filter Body */}
        <div className="p-3 space-y-3">
          {/* Row 1: Employee + Module + Action */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <select
              value={selectedUserId}
              onChange={(e) => { setSelectedUserId(e.target.value); setPage(0); }}
              className="w-full border border-gray-300 rounded-lg p-1.5 text-sm focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76]"
            >
              <option value="">👤 All Employees</option>
              {users?.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.staffNo} - {user.staffName}
                </option>
              ))}
            </select>
            
            <select
              value={selectedModule}
              onChange={(e) => { setSelectedModule(e.target.value); setSelectedAction(""); setPage(0); }}
              className="w-full border border-gray-300 rounded-lg p-1.5 text-sm focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76]"
            >
              <option value="">📦 All Modules</option>
              {modules?.map((mod) => (
                <option key={mod} value={mod}>{mod}</option>
              ))}
            </select>
            
            <select
              value={selectedAction}
              onChange={(e) => { setSelectedAction(e.target.value); setPage(0); }}
              className="w-full border border-gray-300 rounded-lg p-1.5 text-sm focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76]"
            >
              <option value="">⚡ All Actions</option>
              {displayActions.map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>

          {/* Row 2: Date Range - Simple and Clean */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={quickRange}
              onChange={(e) => handleQuickRange(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-1.5 text-sm bg-white focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76]"
            >
              <option value="">📅 Quick Date Range</option>
              <option value="today">Today</option>
              <option value="yesterday">Yesterday</option>
              <option value="last7days">Last 7 Days</option>
              <option value="last30days">Last 30 Days</option>
              <option value="thisMonth">This Month</option>
              <option value="lastMonth">Last Month</option>
              <option value="thisYear">This Year</option>
            </select>
            
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <DatePicker
                  selected={startDate}
                  onChange={(date: Date | null) => {
                    setStartDate(date);
                    if (date) setQuickRange("");
                    setPage(0);
                  }}
                  className="w-full border border-gray-300 rounded-lg p-1.5 text-sm pl-8 focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76]"
                  placeholderText="Start Date"
                  dateFormat="dd/MM/yyyy"
                  isClearable
                  showYearDropdown
                  showMonthDropdown
                  dropdownMode="select"
                  yearDropdownItemNumber={15}
                  scrollableYearDropdown
                  renderCustomHeader={CustomCalendarHeader}
                />
                <Calendar className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              </div>
              <span className="text-gray-400 text-xs">→</span>
              <div className="relative flex-1">
                <DatePicker
                  selected={endDate}
                  onChange={(date: Date | null) => {
                    setEndDate(date);
                    if (date) setQuickRange("");
                    setPage(0);
                  }}
                  className="w-full border border-gray-300 rounded-lg p-1.5 text-sm pl-8 focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76]"
                  placeholderText="End Date"
                  dateFormat="dd/MM/yyyy"
                  isClearable
                  showYearDropdown
                  showMonthDropdown
                  dropdownMode="select"
                  yearDropdownItemNumber={15}
                  scrollableYearDropdown
                  renderCustomHeader={CustomCalendarHeader}
                />
                <Calendar className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Row 3: Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by user, module, action, or reason..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(0); }}
              className="w-full border border-gray-300 rounded-lg p-1.5 pl-8 text-sm focus:ring-1 focus:ring-[#044f76] focus:border-[#044f76]"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Active Filters Badges */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedUserId && users?.find(u => u.id.toString() === selectedUserId) && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs flex items-center gap-1">
              👤 {users.find(u => u.id.toString() === selectedUserId)?.staffName}
              <button onClick={() => setSelectedUserId("")}><X className="w-2.5 h-2.5" /></button>
            </span>
          )}
          {selectedModule && (
            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs flex items-center gap-1">
              📦 {selectedModule}
              <button onClick={() => setSelectedModule("")}><X className="w-2.5 h-2.5" /></button>
            </span>
          )}
          {selectedAction && (
            <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs flex items-center gap-1">
              ⚡ {selectedAction}
              <button onClick={() => setSelectedAction("")}><X className="w-2.5 h-2.5" /></button>
            </span>
          )}
          {quickRange && (
            <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs flex items-center gap-1">
              📅 {quickRange}
              <button onClick={() => handleQuickRange("")}><X className="w-2.5 h-2.5" /></button>
            </span>
          )}
          {(startDate || endDate) && !quickRange && (
            <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs flex items-center gap-1">
              📅 {startDate ? format(startDate, "dd/MM/yy") : "?"} → {endDate ? format(endDate, "dd/MM/yy") : "?"}
              <button onClick={() => { setStartDate(null); setEndDate(null); }}><X className="w-2.5 h-2.5" /></button>
            </span>
          )}
          {searchTerm && (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full text-xs flex items-center gap-1">
              🔍 {searchTerm.length > 15 ? searchTerm.substring(0, 15) + "..." : searchTerm}
              <button onClick={() => setSearchTerm("")}><X className="w-2.5 h-2.5" /></button>
            </span>
          )}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        {isError ? (
          <div className="p-8 text-center text-red-500">Failed to load audit logs.</div>
        ) : data?.content?.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No audit logs found.</div>
        ) : (
          <>
            <table className="w-full min-w-[600px]">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Time</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">User</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Module</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Action</th>
                  <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500">Reason</th>
                  <th className="px-3 py-2 text-center text-xs font-semibold text-gray-500">View</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data?.content?.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-3 py-2 text-xs text-gray-600 whitespace-nowrap">{formatDateDisplay(log.timestamp)}</td>
                    <td className="px-3 py-2">
                      <div className="text-xs font-medium truncate max-w-[100px]" title={log.userName}>{log.userName}</div>
                      <div className="text-xs text-gray-400 truncate max-w-[100px]" title={log.userStaffNo}>{log.userStaffNo}</div>
                    </td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded-full text-xs ${getModuleBadgeColor(log.module)}`}>{log.module}</span>
                    </td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded-full text-xs ${getActionBadgeColor(log.action)}`}>{log.action}</span>
                    </td>
                    <td className="px-3 py-2 text-xs text-gray-600 max-w-[200px] truncate" title={log.reason || "-"}>
                      {log.reason || "-"}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button onClick={() => handleViewChanges(log)} className="text-blue-500 hover:text-blue-700">
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {/* Pagination */}
            {data && data.totalPages > 1 && (
              <div className="px-3 py-2 border-t flex justify-between items-center flex-wrap gap-2">
                <span className="text-xs text-gray-500">Page {data.number + 1} of {data.totalPages}</span>
                <div className="flex gap-1">
                  <button onClick={() => setPage(p => p - 1)} disabled={page === 0} className="px-2 py-1 text-xs border rounded disabled:opacity-50 hover:bg-gray-50 flex items-center gap-1">
                    <ChevronLeft className="w-3 h-3" /> Prev
                  </button>
                  <button onClick={() => setPage(p => p + 1)} disabled={page >= data.totalPages - 1} className="px-2 py-1 text-xs border rounded disabled:opacity-50 hover:bg-gray-50 flex items-center gap-1">
                    Next <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Details Modal */}
      {showModal && selectedLog && (
        <>
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[80vh] overflow-hidden">
              <div className="flex justify-between items-center p-3 border-b bg-gray-50">
                <h3 className="text-base font-semibold">Audit Log Details</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-4 overflow-auto space-y-3">
                <div className="bg-gray-50 p-2 rounded">
                  <div className="text-xs text-gray-500">Timestamp</div>
                  <div className="text-sm font-medium">{formatDateDisplay(selectedLog.timestamp)}</div>
                </div>
                
                {(selectedLog.recordId || selectedLog.userAgent) && (
                  <div className="grid grid-cols-1 gap-2">
                    {selectedLog.recordId && (
                      <div className="bg-gray-50 p-2 rounded">
                        <div className="text-xs text-gray-500">Record ID</div>
                        <div className="text-sm font-mono text-gray-700">{selectedLog.recordId}</div>
                      </div>
                    )}
                    {selectedLog.userAgent && (
                      <div className="bg-gray-50 p-2 rounded">
                        <div className="text-xs text-gray-500">User Agent</div>
                        <div className="text-xs text-gray-600 break-all">{selectedLog.userAgent}</div>
                      </div>
                    )}
                  </div>
                )}
                
                {(selectedLog.oldValue || selectedLog.newValue) && (
                  <div className="grid grid-cols-2 gap-2">
                    {selectedLog.oldValue && (
                      <div className="bg-red-50 p-2 rounded">
                        <div className="text-xs font-semibold text-red-600">Old Value</div>
                        <pre className="text-xs text-gray-700 mt-1 whitespace-pre-wrap max-h-32 overflow-auto">
                          {(() => {
                            try {
                              return JSON.stringify(JSON.parse(selectedLog.oldValue), null, 2);
                            } catch {
                              return selectedLog.oldValue;
                            }
                          })()}
                        </pre>
                      </div>
                    )}
                    {selectedLog.newValue && (
                      <div className="bg-green-50 p-2 rounded">
                        <div className="text-xs font-semibold text-green-600">New Value</div>
                        <pre className="text-xs text-gray-700 mt-1 whitespace-pre-wrap max-h-32 overflow-auto">
                          {(() => {
                            try {
                              return JSON.stringify(JSON.parse(selectedLog.newValue), null, 2);
                            } catch {
                              return selectedLog.newValue;
                            }
                          })()}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
               
                <div className="bg-blue-50 p-2 rounded">
                  <div className="text-xs font-semibold text-blue-600">Reason</div>
                  <p className="text-sm text-gray-700 mt-1">{selectedLog.reason || "No reason provided"}</p>
                </div>
              </div>
              <div className="flex justify-end p-3 border-t bg-gray-50">
                <button onClick={() => setShowModal(false)} className="px-4 py-1.5 text-sm bg-[#044f76] text-white rounded-lg hover:bg-[#066a9e]">
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AuditLog;