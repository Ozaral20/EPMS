// components/SmallCalendar.tsx
import React, { useState, useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { hasPermission } from '../utils/permissions';
import { ChevronLeft, ChevronRight, Calendar, Clock, MapPin, X, ExternalLink } from 'lucide-react';
import { formatDateDisplay, formatTimeDisplay, parseDisplayDate } from '../utils/pipDate';

interface Meeting {
  displayTime: ReactNode;
  id: number;
  meetingDate: string;
  location?: string;
  agenda?: string;
  meetingNotes?: string;
  status?: string;
  title?: string;
  pipId?: number;
  pip?: { id: number; title?: string };
  createdByName?: string;
  createdByStaffNo?: string;
  createdById?: number;
  // ✅ ADDED: One-on-One meeting fields (same pattern as PIP)
  meetingType?: 'PIP' | 'ONE_ON_ONE';
  employeeName?: string;
  employeeId?: number;
  managerName?: string;
  managerId?: number;
}

interface SmallCalendarProps {
  meetings?: Meeting[];
  oneOnOneMeetings?: Meeting[];  // ✅ ADDED: Separate prop for One-on-One meetings
  onMeetingClick?: (meeting: Meeting) => void;
}

const SmallCalendar: React.FC<SmallCalendarProps> = ({ meetings = [], oneOnOneMeetings = [], onMeetingClick }) => {
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.auth.user);
  const userPermissions = user?.permissions || [];
  
  // Check if user can view PIP details (needs at least READ permission)
  const canViewPipDetails = hasPermission(userPermissions, 'PIP:READ') || user?.role === 'ADMIN';
  const canViewOneOnOneDetails = hasPermission(userPermissions, 'ContinuousFeedback:READ') || 
                                  hasPermission(userPermissions, 'ContinuousFeedback:READ:OWN') ||
                                  hasPermission(userPermissions, 'ContinuousFeedback:READ:TEAM') ||
                                  hasPermission(userPermissions, 'ContinuousFeedback:READ:ALL') ||
                                  user?.role === 'ADMIN';
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Helper function to check if a string is a URL
  const isUrl = (text: string): boolean => {
    if (!text) return false;
    const urlPattern = /^(https?:\/\/|www\.)[a-zA-Z0-9\-._~:/?#[\]@!$&'()*+,;=]+$/i;
    return urlPattern.test(text.trim());
  };

  // Helper function to open URL
  const openUrl = (url: string) => {
    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = 'https://' + formattedUrl;
    }
    window.open(formattedUrl, '_blank', 'noopener,noreferrer');
  };

  // Helper function to render location (clickable if URL)
  const renderLocation = (location?: string) => {
    if (!location) return null;
    
    if (isUrl(location)) {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation();
            openUrl(location);
          }}
          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 hover:underline"
        >
          <MapPin className="w-3 h-3" />
          <span className="text-xs">Join Meeting</span>
          <ExternalLink className="w-2.5 h-2.5" />
        </button>
      );
    }
    
    return (
      <span className="flex items-center gap-1">
        <MapPin className="w-3 h-3" />
        <span className="text-xs">{location}</span>
      </span>
    );
  };

  // ✅ Combine both PIP and One-on-One meetings (same as before)
  const allMeetings = useMemo(() => {
    const pipMeetings = meetings.map(m => ({ ...m, meetingType: 'PIP' as const }));
    const oneOnOne = oneOnOneMeetings.map(m => ({ ...m, meetingType: 'ONE_ON_ONE' as const }));
    return [...pipMeetings, ...oneOnOne];
  }, [meetings, oneOnOneMeetings]);

  // Group meetings by date
  const meetingsByDate = useMemo(() => {
    const map = new Map<string, Meeting[]>();
    allMeetings.forEach((meeting) => {
      const date = parseDisplayDate(meeting.meetingDate);
      if (!date) return;

      const dateStr = date.toDateString();
      if (!map.has(dateStr)) {
        map.set(dateStr, []);
      }
      const meetingsForDate = map.get(dateStr);
      if (!meetingsForDate) return;

      meetingsForDate.push({
        ...meeting,
        displayTime: formatTimeDisplay(meeting.meetingDate),
      });
    });
    return map;
  }, [allMeetings]);

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  
  const weekDays = [
    { key: 'sun', label: 'S' },
    { key: 'mon', label: 'M' },
    { key: 'tue', label: 'T' },
    { key: 'wed', label: 'W' },
    { key: 'thu', label: 'T' },
    { key: 'fri', label: 'F' },
    { key: 'sat', label: 'S' }
  ];

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getMeetingsForDate = (day: number) => {
    const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return meetingsByDate.get(checkDate.toDateString()) || [];
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const meetingsOnDate = getMeetingsForDate(day);
    
    if (meetingsOnDate.length > 0) {
      setSelectedDate(clickedDate);
      setShowModal(true);
    }
  };

  const handleMeetingClick = (meeting: Meeting) => {
    setShowModal(false);
    if (onMeetingClick) {
      onMeetingClick(meeting);
    } else {
      if (meeting.meetingType === 'PIP') {
        const pipId = meeting.pip?.id || meeting.pipId;
        if (pipId && canViewPipDetails) {
          navigate(`/pip/${pipId}?tab=meetings&meetingId=${meeting.id}`);
        }
      } else if (meeting.meetingType === 'ONE_ON_ONE') {
        if (canViewOneOnOneDetails) {
          navigate(`/meetings/${meeting.id}`);
        }
      }
    }
  };

  const getMeetingCount = (day: number) => {
    return getMeetingsForDate(day).length;
  };

  // Get selected date meetings
  const selectedDateMeetings = selectedDate 
    ? meetingsByDate.get(selectedDate.toDateString()) || [] 
    : [];

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3">
        {/* Calendar Header */}
        <div className="flex justify-between items-center mb-3">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-blue-600" />
            <h3 className="font-semibold text-sm text-gray-800">
              {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
            </h3>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={goToToday}
              className="text-[10px] text-blue-600 hover:text-blue-800 px-2 py-0.5 rounded hover:bg-blue-50"
            >
              Today
            </button>
            <button
              onClick={goToPreviousMonth}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5 text-gray-500" />
            </button>
            <button
              onClick={goToNextMonth}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <ChevronRight className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Week Days Header */}
        <div className="grid grid-cols-7 gap-0.5 mb-1">
          {weekDays.map(day => (
            <div key={day.key} className="text-center text-[9px] font-medium text-gray-400 py-1">
              {day.label}
            </div>
          ))}
        </div>

        {/* Calendar Days Grid */}
        <div className="grid grid-cols-7 gap-0.5">
          {Array.from({ length: firstDay }).map((_, i) => (
            <div key={`empty-${i}`} className="h-8 bg-gray-50/50 rounded"></div>
          ))}
          
          {days.map(day => {
            const meetingCount = getMeetingCount(day);
            const hasMeeting = meetingCount > 0;
            const isToday = new Date().getDate() === day && 
              new Date().getMonth() === currentDate.getMonth() && 
              new Date().getFullYear() === currentDate.getFullYear();
            
            return (
              <div
                key={`day-${day}`}
                onClick={() => hasMeeting && handleDateClick(day)}
                className={`
                  h-8 border rounded flex flex-col items-center justify-center relative
                  ${hasMeeting ? 'cursor-pointer' : 'cursor-default'}
                  ${isToday ? 'border-blue-500 border-2 bg-blue-50' : 'border-gray-200'}
                  ${hasMeeting ? 'hover:bg-blue-50 hover:border-blue-300' : 'hover:bg-gray-50'}
                `}
              >
                <span className={`
                  text-[11px] font-medium
                  ${isToday ? 'text-blue-600' : 'text-gray-600'}
                  ${hasMeeting ? 'font-semibold' : ''}
                `}>
                  {day}
                </span>
                
                {/* Meeting indicator dots */}
                {hasMeeting && (
                  <div className="flex gap-0.5 mt-0.5">
                    {meetingCount >= 1 && <div className="w-1 h-1 bg-blue-500 rounded-full"></div>}
                    {meetingCount >= 2 && <div className="w-1 h-1 bg-blue-400 rounded-full"></div>}
                    {meetingCount >= 3 && <div className="w-1 h-1 bg-blue-300 rounded-full"></div>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal - Shows ALL meetings for selected date */}
      {showModal && selectedDate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop blur */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          />
          
          {/* Modal Content */}
          <div className="relative bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 max-h-[80vh] overflow-hidden">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {selectedDate.toLocaleString('default', { weekday: 'long' })}, {formatDateDisplay(selectedDate.toISOString())}
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  {selectedDateMeetings.length} meeting(s) scheduled
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            {/* Meetings List */}
            <div className="p-4 space-y-3 overflow-y-auto max-h-[60vh]">
              {selectedDateMeetings.map((meeting: Meeting) => (
                <div
                  key={meeting.id}
                  className="border border-gray-200 rounded-lg p-3 transition-all"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Clock className="w-5 h-5 text-blue-600" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-800 text-sm">
                        {meeting.title || (meeting.meetingType === 'PIP' ? 'PIP Review Meeting' : '1:1 Meeting')}
                      </h4>
                      
                      {/* Show who the meeting is with for One-on-One */}
                      {meeting.meetingType === 'ONE_ON_ONE' && meeting.employeeName && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          With: {meeting.employeeName}
                        </p>
                      )}
                      
                      {/* Show who created the meeting */}
                      {meeting.createdByName && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          Scheduled by: {meeting.createdByName}
                        </p>
                      )}
                      
                      <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {meeting.displayTime}
                        </span>
                        {renderLocation(meeting.location)}
                      </div>
                      
                      {meeting.agenda && (
                        <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                          Agenda: {meeting.agenda}
                        </p>
                      )}
                      
                      {meeting.meetingNotes && (
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          Notes: {meeting.meetingNotes}
                        </p>
                      )}
                      
                      <div className="mt-3 flex justify-between items-center">
                        <span className="text-xs text-gray-400">
                          Status: {meeting.status || 'Scheduled'}
                        </span>
                        {((meeting.meetingType === 'PIP' && canViewPipDetails) ||
                          (meeting.meetingType === 'ONE_ON_ONE' && canViewOneOnOneDetails)) && (
                          <button
                            onClick={() => handleMeetingClick(meeting)}
                            className="text-xs text-blue-600 font-medium hover:text-blue-800 hover:underline"
                          >
                            View full details →
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SmallCalendar;