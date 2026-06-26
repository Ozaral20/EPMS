// PipDetailPage.tsx - Updated with Objective and Task Extension tracking
import React, { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../app/store';
import { hasPermission } from '../utils/permissions';
import DateInput from '../components/DateInput';
import ConfirmModal from '../components/ConfirmModal';
import Toast from '../components/Toast';
import {
    formatDateDisplay,
    formatTimeDisplay,
    isValidDisplayDate,
    isValidDisplayTime,
    toApiDateTime,
    toApiDate,
    parseDisplayDate,
    toApiDateWithFullYear,
} from '../utils/pipDate';
import {
    useAddMeetingNoteMutation,
    useGetPipByIdQuery,
    useRevertPipStatusMutation,
    useScheduleMeetingMutation,
    useGetMeetingNotesQuery,
    useUpdatePipStatusMutation,
    useUpdateTaskProgressMutation,
    useUpdateMeetingStatusMutation,
    useDeleteObjectiveMutation,
    useDeleteTaskMutation,
    useDeleteMeetingMutation,
    useExtendPipMutation,
    useExtendObjectiveMutation,
    useExtendTaskMutation,
} from '../services/pipApi';
import type {
    PipMeetingResponse,
    PipObjectiveResponse,
    PipTaskResponse,
} from '../features/pip/pipTypes';
import { 
    Calendar, 
    Target, 
    CheckCircle, 
    Plus,
    MessageCircle,
    History,
    ListTodo,
    Trash2,
    Edit3,
    CalendarPlus,
    CalendarClock,
    ArrowLeft,
    FileText
} from 'lucide-react';

// Add this after the imports
const CollapsibleSection: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);
    
    return (
        <div className="inline-flex items-center gap-2">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
            >
                <span className="text-xs">{isOpen ? '▼' : '▶'}</span>
                <span>{title}</span>
            </button>
            {isOpen && <span className="inline-flex items-center gap-2 text-xs text-gray-600">{children}</span>}
        </div>
    );
};

// Progress Modal Component - Updated to only allow numbers 1-100 and clear on click
const ProgressModal: React.FC<{
    isOpen: boolean;
    taskTitle: string;
    currentProgress: number;
    onSave: (progress: number, notes: string) => void;
    onClose: () => void;
}> = ({ isOpen, taskTitle, currentProgress, onSave, onClose }) => {
    const [progress, setProgress] = useState('');
    const [notes, setNotes] = useState('');

    React.useEffect(() => {
        if (isOpen) {
            // ✅ Clear the progress field (don't show current percent)
            setProgress('');
            setNotes('');
        }
    }, [isOpen, currentProgress]);

    if (!isOpen) return null;

    const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        // ✅ Only allow numbers 0-100
        if (value === '' || /^\d*$/.test(value)) {
            const numValue = parseInt(value, 10);
            if (value === '' || (numValue >= 0 && numValue <= 100)) {
                setProgress(value);
            }
        }
    };

    const handleSave = () => {
        let progressValue = parseInt(progress, 10);
        if (isNaN(progressValue) || progressValue < 0) progressValue = 0;
        if (progressValue > 100) progressValue = 100;
        if (progressValue === 0) {
            // Optional: Show error if progress is 0?
            // You can add validation here
        }
        onSave(progressValue, notes);
        onClose();
    };

    return (
        <>
            <div 
                className="fixed inset-0 bg-black/50  z-50" 
                onClick={onClose} 
            />
            <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-xl shadow-2xl z-50 w-80 max-w-[90%]">
                <div className="p-5">
                    <h3 className="text-lg font-semibold text-gray-800 mb-1">Update Progress</h3>
                    <p className="text-xs text-gray-500 mb-4 truncate">{taskTitle}</p>
                    <div className="mb-4">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Progress Percentage (1-100)
                        </label>
                        <input
                            type="text"
                            inputMode="numeric"
                            value={progress}
                            onChange={handleProgressChange}
                            placeholder="Enter progress (1-100)"
                            className="w-full border border-gray-300 rounded-lg p-2 text-center text-xl font-semibold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            autoFocus
                        />
                        <p className="text-xs text-gray-400 mt-1">Enter value between 1-100</p>
                    </div>
                    <div className="mb-5">
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                            Manager Notes (Optional)
                        </label>
                        <textarea
                            className="w-full border border-gray-300 rounded-lg p-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            rows={3}
                            placeholder="Add notes about this task..."
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                            disabled={!progress || parseInt(progress, 10) <= 0}
                        >
                            Save Progress
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

// MeetingNote Component
const MeetingNoteItem: React.FC<{ 
    note: any; 
    level: number;
    onReply: (noteId: number, replyText: string) => Promise<void>;
}> = ({ note, level, onReply }) => {
    const [showReply, setShowReply] = useState(false);
    const [replyText, setReplyText] = useState('');

    const handleSubmitReply = async () => {
        if (!replyText.trim()) return;
        await onReply(note.id, replyText);
        setReplyText('');
        setShowReply(false);
    };

    return (
        <div className={`${level > 0 ? 'ml-6 mt-2' : 'mb-3'}`}>
            <div className="bg-gray-50 rounded-lg p-3">
                <div className="flex justify-between items-start">
                    <div className="flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-sm text-gray-800">
                                {note.createdByName}
                            </span>
                            <span className="text-xs text-gray-400">
                                {new Date(note.createdAt).toLocaleString()}
                            </span>
                        </div>
                        <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">
                            {note.noteText}
                        </p>
                    </div>
                    <button
                        onClick={() => setShowReply(!showReply)}
                        className="text-xs text-blue-500 hover:text-blue-700"
                    >
                        Reply
                    </button>
                </div>
            </div>
            {showReply && (
                <div className="mt-2 ml-4">
                    <textarea
                        placeholder="Write a reply..."
                        className="w-full border rounded-lg p-2 text-sm"
                        rows={2}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                    />
                    <div className="flex gap-2 mt-1">
                        <button
                            onClick={handleSubmitReply}
                            className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                        >
                            Post Reply
                        </button>
                        <button
                            onClick={() => setShowReply(false)}
                            className="px-2 py-1 border text-xs rounded hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
            {note.replies && note.replies.length > 0 && (
                <div className="mt-2">
                    {note.replies.map((reply: any) => (
                        <MeetingNoteItem
                            key={reply.id}
                            note={reply}
                            level={level + 1}
                            onReply={onReply}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

// Meeting Card Component
// Meeting Card Component - Updated with date restrictions
const MeetingCard: React.FC<{
    meeting: PipMeetingResponse;
    canUpdate: boolean;
    canDelete: boolean;
    pipEndDate?: string;
    onStatusChange: (meetingId: number, status: string) => void;
    onAddNote: (meetingId: number, noteText: string, parentNoteId?: number) => Promise<void>;
    onDeleteMeeting: (meetingId: number) => void;
    formatDateDisplay: (date: string) => string;
    formatTimeDisplay: (date: string) => string;
    getStatusBadge: (status: string) => React.ReactNode;
    renderLocation: (location?: string) => React.ReactNode;
}> = ({ 
    meeting, 
    canUpdate, 
    canDelete,
    pipEndDate,
    onStatusChange, 
    onAddNote,
    onDeleteMeeting,
    formatDateDisplay, 
    formatTimeDisplay, 
    getStatusBadge, 
    renderLocation 
}) => {
    const [showNotes, setShowNotes] = useState(false);
    const [newNote, setNewNote] = useState('');
    const [isEditingDate, setIsEditingDate] = useState(false);
    const [newMeetingDate, setNewMeetingDate] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const { data: notes = [], refetch: refetchNotes } = useGetMeetingNotesQuery(meeting.id, {
        skip: !showNotes,
    });

    // const [updateMeeting] = useUpdateMeetingStatusMutation();
    const [updateMeetingStatus] = useUpdateMeetingStatusMutation();

    const getTotalNotesCount = (notesList: any[]): number => {
        let count = notesList.length;
        for (const note of notesList) {
            if (note.replies && note.replies.length > 0) {
                count += getTotalNotesCount(note.replies);
            }
        }
        return count;
    };
    
    const totalNotesCount = notes.length > 0 ? getTotalNotesCount(notes) : 0;

    const handleAddNote = async () => {
        if (!newNote.trim()) return;
        await onAddNote(meeting.id, newNote);
        setNewNote('');
        refetchNotes();
    };

    const handleReply = async (parentNoteId: number, replyText: string) => {
        await onAddNote(meeting.id, replyText, parentNoteId);
        refetchNotes();
    };

    const handleUpdateDate = async () => {
    if (!newMeetingDate) return;
    setIsSubmitting(true);
    try {
        await updateMeetingStatus({
            meetingId: meeting.id,
            status: meeting.status
        }).unwrap();
        setIsEditingDate(false);
        setNewMeetingDate('');
    } catch (error) {
        console.error('Failed to update meeting date:', error);
        alert('Failed to update meeting date');
    } finally {
        setIsSubmitting(false);
    }
};
    const meetingDateObj = new Date(meeting.meetingDate);
    const isPastMeeting = meetingDateObj < new Date();

    return (
        <div className="border rounded-lg p-4 bg-white shadow-sm">
            <div className="flex justify-between items-start flex-wrap gap-2">
                <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        {isEditingDate && canUpdate ? (
                            <div className="flex items-center gap-2">
                                <DateInput
                                    value={newMeetingDate}
                                    onChange={setNewMeetingDate}
                                    minDate={new Date()}
                                    maxDate={pipEndDate ? new Date(pipEndDate) : undefined}
                                    placeholder="dd/MM/yy"
                                />
                                <button
                                    onClick={handleUpdateDate}
                                    disabled={isSubmitting || !newMeetingDate}
                                    className="px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                                >
                                    Save
                                </button>
                                <button
                                    onClick={() => {
                                        setIsEditingDate(false);
                                        setNewMeetingDate('');
                                    }}
                                    className="px-2 py-1 border rounded text-xs hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                            </div>
                        ) : (
                            <>
                                <p className="font-medium text-gray-800">
                                    {formatDateDisplay(meeting.meetingDate)} at {formatTimeDisplay(meeting.meetingDate)}
                                </p>
                                {canUpdate && !isPastMeeting && (
                                    <button
                                        onClick={() => setIsEditingDate(true)}
                                        className="text-xs text-blue-500 hover:text-blue-700"
                                    >
                                        (Edit Date)
                                    </button>
                                )}
                            </>
                        )}
                        {getStatusBadge(meeting.status)}
                    </div>
                    {meeting.createdByName && (
                        <p className="text-xs text-gray-500 mt-1">
                            Scheduled by: {meeting.createdByName}
                        </p>
                    )}
                    {meeting.location && (
                        <div className="mt-2">{renderLocation(meeting.location)}</div>
                    )}
                    {meeting.agenda && (
                        <p className="text-sm text-gray-600 mt-2">📋 {meeting.agenda}</p>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {canUpdate && (
                        <select
                            value={meeting.status}
                            onChange={(e) => onStatusChange(meeting.id, e.target.value)}
                            className="text-xs border rounded px-2 py-1 bg-white"
                        >
                            <option value="SCHEDULED">Scheduled</option>
                            <option value="HELD">Held</option>
                            <option value="RESCHEDULED">Rescheduled</option>
                            <option value="MISSED">Missed</option>
                        </select>
                    )}
                    <button
                        onClick={() => setShowNotes(!showNotes)}
                        className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1"
                    >
                        <MessageCircle className="w-3 h-3" />
                        {showNotes ? 'Hide Notes' : `Notes (${totalNotesCount})`}
                    </button>
                    {canDelete && (
                        <button
                            onClick={() => onDeleteMeeting(meeting.id)}
                            className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                            title="Delete Meeting"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>
            {showNotes && (
                <div className="mt-4 pl-4 border-l-2 border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3">Meeting Notes ({totalNotesCount})</h4>
                    {notes.length === 0 ? (
                        <p className="text-sm text-gray-400 italic">No notes yet.</p>
                    ) : (
                        <div className="space-y-3">
                            {notes.map((note) => (
                                <MeetingNoteItem
                                    key={note.id}
                                    note={note}
                                    level={0}
                                    onReply={handleReply}
                                />
                            ))}
                        </div>
                    )}
                    <div className="mt-3">
                        <textarea
                            placeholder="Add a note..."
                            className="w-full border rounded-lg p-2 text-sm"
                            rows={2}
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                        />
                        <div className="flex justify-end mt-2">
                            <button
                                onClick={handleAddNote}
                                className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                            >
                                Add Note
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// ========== Task Row Component - Excel-like table row with extension tracking ==========
// ========== Task Row Component - Excel-like table row with extension tracking ==========
const TaskRow: React.FC<{
    task: PipTaskResponse;
    canUpdate: boolean;
    canDelete: boolean;
    pipStatus: string;
    canEdit: boolean;
    onUpdate: (task: PipTaskResponse, status: string, progress: number, notes: string) => void;
    onDeleteTask: (taskId: number, actionItem: string) => void;
    onExtendTask: (taskId: number, actionItem: string, currentDate: string, extensionCount?: number) => void;
    formatDateDisplay: (date: string) => string;
    getStatusBadge: (status: string) => React.ReactNode;
}> = ({ task, canUpdate, canDelete, pipStatus, canEdit, onUpdate, onDeleteTask, onExtendTask, formatDateDisplay, getStatusBadge }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [status, setStatus] = useState(task.status);
    const [notes, setNotes] = useState(task.managerNotes || '');
    const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
    const [showExtensionInfo] = useState(false);

    const progressValue = (() => {
        const val = task.progressPercentage;
        if (typeof val === 'number') return val;
        if (typeof val === 'string') return parseFloat(val);
        return 0;
    })();

    const wasExtended = (task.extensionCount && task.extensionCount > 0) || task.extendedDueDate;
    const extensionCount = task.extensionCount || 0;

    const handleProgressSave = (progress: number, newNotes: string) => {
        let newStatus = status;
        if (progress === 100) {
            newStatus = 'COMPLETED';
        } else if (progress > 0 && progress < 100 && status === 'NOT_STARTED') {
            newStatus = 'IN_PROGRESS';
        }
        const combinedNotes = newNotes ? (task.managerNotes ? `${task.managerNotes}\n${newNotes}` : newNotes) : task.managerNotes || '';
        onUpdate(task, newStatus, progress, combinedNotes);
        setStatus(newStatus);
        setNotes(combinedNotes || '');
        setIsEditing(false);
    };

    const handleSave = () => {
    onUpdate(task, status, progressValue, notes);
    setIsEditing(false);
};

    return (
        <>
            <tr className="border-b border-gray-100 hover:bg-gray-50/50">
                <td className="px-3 py-3">
                    <div className="text-sm text-gray-800">{task.actionItem}</div>
                    <div className="text-xs text-gray-400">
                        Due: {formatDateDisplay(task.dueDate)}
                        
{wasExtended && (
    <div className="flex flex-wrap items-center gap-2">
        <span className="text-[10px] text-gray-400">Extended:</span>
        <span className="text-[10px] font-medium text-blue-500">{extensionCount} time{extensionCount > 1 ? 's' : ''}</span>
        
        <CollapsibleSection title="Details">
            {task.originalDueDate && (
                <span className="text-gray-500">Original: {formatDateDisplay(task.originalDueDate)}</span>
            )}
            {task.extendedDueDate && (
                <span className="text-gray-500 ml-1">→ Extended: {formatDateDisplay(task.extendedDueDate)}</span>
            )}
            {task.extensionReason && (
                <span className="text-gray-500 ml-1">Reason: {task.extensionReason}</span>
            )}
        </CollapsibleSection>
    </div>
)}
                    </div>
                    {showExtensionInfo && wasExtended && (
                        <div className="mt-1 text-[10px] text-gray-400 space-y-0.5">
                            {task.originalDueDate && (
                                <div>Original due: {formatDateDisplay(task.originalDueDate)}</div>
                            )}
                            {task.extendedDueDate && (
                                <div>Extended to: {formatDateDisplay(task.extendedDueDate)}</div>
                            )}
                            {task.extensionReason && (
                                <div>Reason: {task.extensionReason}</div>
                            )}
                        </div>
                    )}
                </td>
                <td className="px-3 py-3">
    {isEditing ? (
        <div className="flex flex-col gap-2">
            <select className="w-32 border rounded px-2 py-1 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="NOT_STARTED">Not Started</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="DELAYED">Delayed</option>
                <option value="AT_RISK">At Risk</option>
            </select>
        </div>
    ) : (
        getStatusBadge(task.status)
    )}
</td>
<td className="px-3 py-3">
    <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-gray-700 w-10">{progressValue}%</span>
        <div className="w-20 bg-gray-100 rounded-full h-1.5">
            <div 
                className={`h-1.5 rounded-full transition-all ${progressValue === 100 ? 'bg-green-500' : 'bg-blue-500'}`}
                style={{ width: `${progressValue}%` }}
            />
        </div>
    </div>
</td>
<td className="px-3 py-3">
    {isEditing ? (
        <input 
            type="text" 
            className="w-full min-w-[150px] border rounded px-2 py-1 text-xs" 
            value={notes} 
            onChange={(e) => setNotes(e.target.value)} 
            placeholder="Add notes..."
        />
    ) : (
        <span className="text-xs text-gray-500 truncate block max-w-[180px]">{notes || '—'}</span>
    )}
</td>
{(canUpdate || canDelete) && canEdit ? (
    <td className="px-3 py-3 text-right whitespace-nowrap">
        <div className="flex gap-1 justify-end">
            {isEditing ? (
                <>
                    <button 
                        onClick={handleSave} 
                        className="px-2 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700"
                        title="Save Changes"
                    >
                        Save
                    </button>
                    <button 
                        onClick={() => {
                            setIsEditing(false);
                            setStatus(task.status);
                            setNotes(task.managerNotes || '');
                        }} 
                        className="px-2 py-1 bg-gray-400 text-white text-xs rounded hover:bg-gray-500"
                        title="Cancel"
                    >
                        Cancel
                    </button>
                </>
            ) : (
                <>
                    {canUpdate && canEdit && (
                        <>
                            <button 
                                onClick={() => setIsEditing(true)} 
                                className="p-1 text-blue-500 hover:text-blue-700 rounded hover:bg-blue-50"
                                title="Edit Task"
                            >
                                <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button 
                                onClick={() => setIsProgressModalOpen(true)} 
                                className="p-1 text-green-500 hover:text-green-700 rounded hover:bg-green-50"
                                title="Update Progress"
                            >
                                <CheckCircle className="w-3.5 h-3.5" />
                            </button>
                            {(pipStatus === 'ACTIVE' || pipStatus === 'EXTENDED') && (
                                <button 
                                    onClick={() => onExtendTask(task.id, task.actionItem, task.dueDate, task.extensionCount)} 
                                    className="p-1 text-purple-500 hover:text-purple-700 rounded hover:bg-purple-50"
                                    title="Extend Task"
                                >
                                    <CalendarClock className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </>
                    )}
                    {canDelete && canEdit && pipStatus !== 'COMPLETED' && (
                        <button 
                            onClick={() => onDeleteTask(task.id, task.actionItem)} 
                            className="p-1 text-red-400 hover:text-red-600 rounded hover:bg-red-50"
                            title="Delete Task"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    )}
                </>
            )}
        </div>
    </td>
) : (
    <td className="px-3 py-3"></td>
)}
            </tr>
            <ProgressModal
                isOpen={isProgressModalOpen}
                taskTitle={task.actionItem}
                currentProgress={progressValue}
                onSave={handleProgressSave}
                onClose={() => setIsProgressModalOpen(false)}
            />
        </>
    );
};

// ========== Objective Section with Excel-like table for tasks and extension tracking ==========
const ObjectiveSection: React.FC<{
    objective: PipObjectiveResponse;
    canUpdate: boolean;
    canDelete: boolean;
    pipStatus: string;
    canEdit: boolean;
    onUpdateTask: (task: PipTaskResponse, status: string, progress: number, notes: string) => void;
    onDeleteTask: (taskId: number, actionItem: string) => void;
    onExtendTask: (taskId: number, actionItem: string, currentDate: string, extensionCount?: number) => void;
    onAddTask: () => void;
    onDeleteObjective: () => void;
    onExtendObjective: (objectiveId: number, description: string, currentDate: string, extensionCount?: number) => void;
    formatDateDisplay: (date: string) => string;
    getStatusBadge: (status: string) => React.ReactNode;
}> = ({ 
    objective, 
    canUpdate, 
    canDelete, 
    pipStatus,
    canEdit,
    onUpdateTask, 
    onDeleteTask,
    onExtendTask,
    onAddTask, 
    onDeleteObjective,
    onExtendObjective,
    formatDateDisplay, 
    getStatusBadge 
}) => {
    const [showExtensionInfo] = useState(false);
    const showObjectiveActions = (canUpdate || canDelete) && canEdit && pipStatus !== 'COMPLETED';
    
    const objectiveProgress = (() => {
        if (!objective.tasks || objective.tasks.length === 0) {
            const prog = objective.progressPercentage;
            if (typeof prog === 'number') return prog;
            if (typeof prog === 'string') return parseFloat(prog);
            return 0;
        }
        let total = 0;
        for (const task of objective.tasks) {
            const val = typeof task.progressPercentage === 'number' ? task.progressPercentage : parseFloat(String(task.progressPercentage || '0'));
            total += isNaN(val) ? 0 : val;
        }
        return objective.tasks.length > 0 ? Math.round(total / objective.tasks.length) : 0;
    })();

    const wasExtended = (objective.extensionCount && objective.extensionCount > 0) || objective.extendedTargetCompletionDate;
    const extensionCount = objective.extensionCount || 0;

    return (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-4 shadow-sm">
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-100">
                <div className="grid grid-cols-12 gap-4 items-start">
                    <div className="col-span-12 md:col-span-7">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Objective</label>
                        <h3 className="font-semibold text-gray-800">{objective.description}</h3>
                        <div className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                            <span>Target Date: {formatDateDisplay(objective.targetCompletionDate)}</span>
                           
{wasExtended && (
    <div className="flex flex-wrap items-center gap-2 mt-1">
        <span className="text-[10px] text-gray-400">Extended:</span>
        <span className="text-[10px] font-medium text-blue-500">{extensionCount} time{extensionCount > 1 ? 's' : ''}</span>
        
        <CollapsibleSection title="Details">
            {objective.originalTargetCompletionDate && (
                <span className="text-gray-500">Original: {formatDateDisplay(objective.originalTargetCompletionDate)}</span>
            )}
            {objective.extendedTargetCompletionDate && (
                <span className="text-gray-500 ml-1">→ Extended: {formatDateDisplay(objective.extendedTargetCompletionDate)}</span>
            )}
            {objective.extensionReason && (
                <span className="text-gray-500 ml-1">Reason: {objective.extensionReason}</span>
            )}
        </CollapsibleSection>
    </div>
)}
                        </div>
                        {showExtensionInfo && wasExtended && (
                            <div className="mt-1 text-[10px] text-gray-400 space-y-0.5">
                                {objective.originalTargetCompletionDate && (
                                    <div>Original target: {formatDateDisplay(objective.originalTargetCompletionDate)}</div>
                                )}
                                {objective.extendedTargetCompletionDate && (
                                    <div>Extended to: {formatDateDisplay(objective.extendedTargetCompletionDate)}</div>
                                )}
                                {objective.extensionReason && (
                                    <div>Reason: {objective.extensionReason}</div>
                                )}
                            </div>
                        )}
                    </div>
                    <div className="col-span-6 md:col-span-3">
                        <label className="block text-xs font-medium text-gray-500 mb-1">Status</label>
                        
                        
                        {getStatusBadge(objective.status)}
                    </div>
                    {showObjectiveActions && (
    <div className="col-span-6 md:col-span-2 flex justify-end gap-2">
        {(pipStatus === 'ACTIVE' || pipStatus === 'EXTENDED') && canUpdate && canEdit && (
            <button
                onClick={() => onExtendObjective(objective.id, objective.description, objective.targetCompletionDate, objective.extensionCount)}
                className="p-1.5 text-purple-500 hover:text-purple-700 rounded-md hover:bg-purple-50 transition-colors"
                title="Extend Objective"
            >
                <CalendarClock className="w-4 h-4" />
            </button>
        )}
        {canDelete && canEdit && pipStatus !== 'COMPLETED' && (
            <button
                onClick={onDeleteObjective}
                className="p-1.5 text-gray-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors"
                title="Delete Objective"
            >
                <Trash2 className="w-4 h-4" />
            </button>
        )}
    </div>
)}
                </div>
                <div className="mt-2 flex items-center gap-2">
                    <span className="text-xs text-gray-500">Objective Progress:</span>
                    <span className="text-sm font-semibold text-gray-700">{objectiveProgress}%</span>
                    <div className="flex-1 max-w-32">
                        <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div 
                                className="bg-blue-600 h-1.5 rounded-full transition-all" 
                                style={{ width: `${objectiveProgress}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>
            <div className="p-4">
                <div className="flex justify-between items-center mb-3">
                    <label className="text-sm font-medium text-gray-700">Tasks</label>
                    {canUpdate && canEdit && (
    <button
        onClick={onAddTask}
        className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 px-2 py-1 rounded-md hover:bg-blue-50 transition-colors"
    >
        <Plus className="w-3.5 h-3.5" />
        Add Task
    </button>
)}
                </div>
                {objective.tasks?.length === 0 ? (
                    <p className="text-sm text-gray-400 italic text-center py-4">No tasks added yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full border-collapse">
                            <thead className="bg-gray-50">
                                <tr className="text-xs font-medium text-gray-500 border-b border-gray-200">
                                    <th className="px-3 py-2 text-left">Task</th>
                                    <th className="px-3 py-2 text-left">Status</th>
                                    <th className="px-3 py-2 text-left">Progress</th>
                                    <th className="px-3 py-2 text-left">Notes</th>
                                    {canEdit && (canUpdate || canDelete) && (
                                        <th className="px-3 py-2 text-right">Actions</th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {objective.tasks.map((task) => (
                                    <TaskRow
                                        key={task.id}
                                        task={task}
                                        canUpdate={canUpdate}
                                        canDelete={canDelete}
                                        pipStatus={pipStatus}
                                        canEdit={canEdit}
                                        onUpdate={onUpdateTask}
                                        onDeleteTask={onDeleteTask}
                                        onExtendTask={onExtendTask}
                                        formatDateDisplay={formatDateDisplay}
                                        getStatusBadge={getStatusBadge}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

const PipDetailPage: React.FC = () => {
    const { pipId } = useParams<{ pipId: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const fromPage = (location.state as any)?.from || '/pip/all';
    const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'meetings' | 'history'>('tasks');
    const [taskPage, setTaskPage] = useState(1);
    const [meetingPage, setMeetingPage] = useState(1);
    const [historyPage, setHistoryPage] = useState(1);
    const itemsPerPage = 5;

    const user = useSelector((state: RootState) => state.auth.user);
    const userPermissions = user?.permissions || [];
    const isAdmin = user?.role === 'ADMIN';
    
    const canRead = isAdmin || 
    hasPermission(userPermissions, 'PIP:READ_ALL') || 
    hasPermission(userPermissions, 'PIP:READ_DEPARTMENT') ||
    hasPermission(userPermissions, 'PIP:READ_TEAM') || 
    hasPermission(userPermissions, 'PIP:READ_OWN');
const canCreate = isAdmin || hasPermission(userPermissions, 'PIP:CREATE_PIP');
const canUpdate = isAdmin || hasPermission(userPermissions, 'PIP:UPDATE');
const canDelete = isAdmin || hasPermission(userPermissions, 'PIP:DELETE');

    // Toast state
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info'; show: boolean }>({
        message: '',
        type: 'success',
        show: false
    });

    const showToast = (message: string, type: 'success' | 'error' | 'info') => {
        setToast({ message, type, show: true });
        setTimeout(() => {
            setToast(prev => ({ ...prev, show: false }));
        }, 3000);
    };

    const [deleteObjectiveModal, setDeleteObjectiveModal] = useState<{ isOpen: boolean; id: number | null; description: string }>({
        isOpen: false,
        id: null,
        description: ''
    });

    const [deleteTaskModal, setDeleteTaskModal] = useState<{ isOpen: boolean; id: number | null; actionItem: string }>({
        isOpen: false,
        id: null,
        actionItem: ''
    });

    const [deleteMeetingModal, setDeleteMeetingModal] = useState<{ isOpen: boolean; id: number | null }>({
        isOpen: false,
        id: null
    });

    // Extend PIP modal states
    const [showExtendModal, setShowExtendModal] = useState(false);
    const [extendEndDate, setExtendEndDate] = useState('');
    const [extendReason, setExtendReason] = useState('');

    // Extend Objective modal states
    const [extendObjectiveModal, setExtendObjectiveModal] = useState<{ 
        isOpen: boolean; 
        objectiveId: number | null; 
        description: string; 
        currentDate: string;
        currentExtensionCount?: number;
    }>({
        isOpen: false,
        objectiveId: null,
        description: '',
        currentDate: '',
        currentExtensionCount: 0
    });

    // Extend Task modal states
    const [extendTaskModal, setExtendTaskModal] = useState<{ 
        isOpen: boolean; 
        taskId: number | null; 
        actionItem: string; 
        currentDate: string;
        currentExtensionCount?: number;
    }>({
        isOpen: false,
        taskId: null,
        actionItem: '',
        currentDate: '',
        currentExtensionCount: 0
    });

    // Shared modal state for date and reason
    const [extendNewDate, setExtendNewDate] = useState('');
    const [extendReasonText, setExtendReasonText] = useState('');

   const { data: currentPip, isLoading, error, refetch } = useGetPipByIdQuery(Number(pipId), {
    refetchOnMountOrArgChange: true,
});


    // Add error handling
// Add this after the useGetPipByIdQuery
if (error) {
    console.error('Error loading PIP:', error);
    return (
        <div className="p-6">
            <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                Error loading PIP. Please try again.
            </div>
            <button onClick={() => navigate(-1)} className="mt-4 text-blue-600">
                Back to All PIPs
            </button>
        </div>
    );
}


    const isEndDateReached = (): boolean => {
        if (!currentPip) return true;
        const effectiveEndDate = currentPip.extendedEndDate || currentPip.endDate;
        if (!effectiveEndDate) return false;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const endDate = new Date(effectiveEndDate);
        endDate.setHours(0, 0, 0, 0);
        return endDate <= today;
    };
    
    const [updatePipStatus] = useUpdatePipStatusMutation();
    const [updateTaskProgress] = useUpdateTaskProgressMutation();
    const [revertPipStatus] = useRevertPipStatusMutation();
    const [scheduleMeeting] = useScheduleMeetingMutation();
    const [addMeetingNote] = useAddMeetingNoteMutation();  
    const [updateMeetingStatus] = useUpdateMeetingStatusMutation();
    const [deleteObjective] = useDeleteObjectiveMutation();
    const [deleteTask] = useDeleteTaskMutation();
    const [deleteMeeting] = useDeleteMeetingMutation();
    const [extendPip] = useExtendPipMutation();
    const [extendObjective] = useExtendObjectiveMutation();
    const [extendTask] = useExtendTaskMutation();

    const [showStatusModal, setShowStatusModal] = useState(false);
    const [showRevertModal, setShowRevertModal] = useState(false);
    const [showMeetingModal, setShowMeetingModal] = useState(false);
    const [statusReason, setStatusReason] = useState('');
    const [revertReason, setRevertReason] = useState('');
    const [meetingData, setMeetingData] = useState({ meetingDate: '', meetingTime: '', location: '', agenda: '' });

    const getStatusBadge = (status: string, outcome?: string | null, extensionCount?: number, extendedEndDate?: string | null, originalEndDate?: string | null) => {
        let displayText = status;
        const wasExtended = (extensionCount && extensionCount > 0) || (extendedEndDate && extendedEndDate !== originalEndDate);
        
        if (status === 'COMPLETED' && wasExtended && outcome) {
            if (outcome === 'SUCCESS') {
                displayText = 'EXTENDED (SUCCESS)';
            } else if (outcome === 'FAILED') {
                displayText = 'EXTENDED (FAIL)';
            } else {
                displayText = `EXTENDED (${outcome})`;
            }
        } else if (status === 'COMPLETED' && outcome === 'SUCCESS') {
            displayText = 'COMPLETED (SUCCESS)';
        } else if (status === 'COMPLETED' && outcome === 'FAILED') {
            displayText = 'COMPLETED (FAILED)';
        } else if (status === 'EXTENDED') {
            displayText = 'EXTENDED';
        }

        
        
        return (
            <span className="rounded-full border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700">
                {displayText.replace(/_/g, ' ')}
            </span>
        );
    };

    const renderLocation = (location?: string) => {
        if (!location) return null;
        const isUrl = /^(https?:\/\/|www\.)/i.test(location.trim());
        if (isUrl) {
            let url = location.trim();
            if (!url.startsWith('http')) {
                url = 'https://' + url;
            }
            return (
                <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm flex items-center gap-1">
                    🔗 Meeting Link
                </a>
            );
        }
        return <span className="text-sm text-gray-600">📍 {location}</span>;
    };
    const canScheduleMeeting = (): boolean => {
        if (!currentPip) return false;
        if (currentPip.status === 'COMPLETED' && currentPip.finalOutcome === 'SUCCESS') return false;
        if (currentPip.status === 'CANCELLED' || currentPip.status === 'TERMINATED') return false;
        return true;
    };

    const handleUpdateTask = async (task: PipTaskResponse, status: string, progress: number, notes: string) => {
        try {
            await updateTaskProgress({
                taskId: task.id,
                status,
                progressPercentage: progress,
                managerNotes: notes,
            }).unwrap();
            refetch();
            showToast(`Task "${task.actionItem}" updated`, 'success');
        } catch (error) {
            console.error('Failed to update task:', error);
            showToast('Failed to update task', 'error');
        }
    };

    const handleDeleteObjective = (objectiveId: number, description: string) => {
        setDeleteObjectiveModal({ isOpen: true, id: objectiveId, description });
    };

    const handleConfirmDeleteObjective = async () => {
        if (deleteObjectiveModal.id) {
            try {
                await deleteObjective(deleteObjectiveModal.id).unwrap();
                refetch();
                showToast(`Objective deleted`, 'success');
            } catch (error) {
                console.error('Failed to delete objective:', error);
                showToast('Failed to delete objective', 'error');
            } finally {
                setDeleteObjectiveModal({ isOpen: false, id: null, description: '' });
            }
        }
    };

    const handleDeleteTask = (taskId: number, actionItem: string) => {
        setDeleteTaskModal({ isOpen: true, id: taskId, actionItem });
    };

    const handleConfirmDeleteTask = async () => {
        if (deleteTaskModal.id) {
            try {
                await deleteTask(deleteTaskModal.id).unwrap();
                refetch();
                showToast(`Task deleted`, 'success');
            } catch (error) {
                console.error('Failed to delete task:', error);
                showToast('Failed to delete task', 'error');
            } finally {
                setDeleteTaskModal({ isOpen: false, id: null, actionItem: '' });
            }
        }
    };

    const handleDeleteMeeting = (meetingId: number) => {
        setDeleteMeetingModal({ isOpen: true, id: meetingId });
    };

    const handleConfirmDeleteMeeting = async () => {
        if (deleteMeetingModal.id) {
            try {
                await deleteMeeting(deleteMeetingModal.id).unwrap();
                refetch();
                showToast(`Meeting deleted`, 'success');
            } catch (error) {
                console.error('Failed to delete meeting:', error);
                showToast('Failed to delete meeting', 'error');
            } finally {
                setDeleteMeetingModal({ isOpen: false, id: null });
            }
        }
    };

    const handleUpdateMeetingStatus = async (meetingId: number, status: string) => {
        try {
            await updateMeetingStatus({ meetingId, status }).unwrap();
            refetch();
            showToast(`Meeting status updated to ${status}`, 'success');
        } catch (error) {
            console.error('Failed to update meeting status:', error);
            showToast('Failed to update meeting status', 'error');
        }
    };

    const handleAddMeetingNote = async (meetingId: number, noteText: string, parentNoteId?: number) => {
        try {
            await addMeetingNote({ meetingId, noteText, parentNoteId }).unwrap();
            refetch();
            showToast(`Note added to meeting`, 'success');
        } catch (error) {
            console.error('Failed to add note:', error);
            showToast('Failed to add note', 'error');
        }
    };

    const handleActivatePip = async () => {
        if (!currentPip) return;
        try {
            await updatePipStatus({
                pipId: currentPip.id,
                status: 'ACTIVE',
                reason: statusReason,
            }).unwrap();
            setShowStatusModal(false);
            setStatusReason('');
            refetch();
            showToast(`PIP activated`, 'success');
        } catch (error) {
            console.error('Failed to activate PIP:', error);
            showToast('Failed to activate PIP', 'error');
        }
    };

    const handleCompletePip = async () => {
        if (!currentPip) return;
        try {
            await updatePipStatus({
                pipId: currentPip.id,
                status: 'COMPLETED',
                reason: statusReason,
            }).unwrap();
            setShowStatusModal(false);
            setStatusReason('');
            refetch();
            showToast(`PIP completed`, 'success');
        } catch (error) {
            console.error('Failed to complete PIP:', error);
            showToast('Failed to complete PIP', 'error');
        }
    };

    const handleRevert = async () => {
        if (!currentPip) return;
        try {
            await revertPipStatus({
                pipId: currentPip.id,
                previousStatus: 'ACTIVE',
                reason: revertReason,
            }).unwrap();
            setShowRevertModal(false);
            setRevertReason('');
            refetch();
            showToast(`PIP status reverted`, 'success');
        } catch (error) {
            console.error('Failed to revert PIP:', error);
            showToast('Failed to revert PIP', 'error');
        }
    };

    const handleScheduleMeeting = async () => {
    if (!currentPip) return;
    
    // Get the effective end date (extended or original)
    const effectiveEndDate = currentPip.extendedEndDate || currentPip.endDate;
    const selectedDate = parseDisplayDate(meetingData.meetingDate);
    
    // Check if selected date is after PIP end date
    if (selectedDate && effectiveEndDate) {
        const endDateObj = new Date(effectiveEndDate);
        if (selectedDate > endDateObj) {
            showToast(`Meeting date cannot be after PIP end date`, 'error');
            return;
        }
    }
    
    if (!isValidDisplayDate(meetingData.meetingDate)) {
    showToast('Meeting date must be in dd/MM/yy format', 'error');
    return;
}
    if (!isValidDisplayTime(meetingData.meetingTime)) {
        showToast('Meeting time must be in HH:mm format', 'error');
        return;
    }
    
    try {
        await scheduleMeeting({
            pipId: currentPip.id,
            meetingDate: toApiDateTime(meetingData.meetingDate, meetingData.meetingTime),
            location: meetingData.location,
            agenda: meetingData.agenda,
        }).unwrap();
        setShowMeetingModal(false);
        setMeetingData({ meetingDate: '', meetingTime: '', location: '', agenda: '' });
        refetch();
        showToast(`Meeting scheduled`, 'success');
    } catch (error: any) {
        console.error('Failed to schedule meeting:', error);
        showToast(error?.data?.message || 'Failed to schedule meeting', 'error');
    }
};

    const handleExtendPip = async () => {
    if (!currentPip) return;
    if (!extendEndDate) {
        showToast('Please select a new end date', 'error');
        return;
    }
    if (!extendReason.trim()) {
        showToast('Please provide a reason for extension', 'error');
        return;
    }
    try {
        const apiDate = toApiDateWithFullYear(extendEndDate);  // Use 4-digit year
        await extendPip({
            pipId: currentPip.id,
            data: { newEndDate: apiDate, reason: extendReason }
        }).unwrap();
        setShowExtendModal(false);
        setExtendEndDate('');
        setExtendReason('');
        refetch();
        showToast(`PIP extended to ${formatDateDisplay(extendEndDate)}`, 'success');
    } catch (error: any) {
        console.error('Failed to extend PIP:', error);
        showToast(error?.data?.message || 'Failed to extend PIP', 'error');
    }
};

    const handleExtendObjective = async (objectiveId: number, newDate: string, reason: string) => {
    try {
        await extendObjective({
            objectiveId,
            data: { 
                newTargetCompletionDate: toApiDateWithFullYear(newDate),  // Use 4-digit year
                reason 
            }
        }).unwrap();
        refetch();
        showToast(`Objective extended`, 'success');
    } catch (error: any) {
        console.error('Failed to extend objective:', error);
        showToast(error?.data?.message || 'Failed to extend objective', 'error');
    }
};

    const handleExtendTask = async (taskId: number, newDate: string, reason: string) => {
    try {
        await extendTask({
            taskId,
            data: { 
                newDueDate: toApiDateWithFullYear(newDate),  // Use 4-digit year
                reason 
            }
        }).unwrap();
        refetch();
        showToast(`Task extended`, 'success');
    } catch (error: any) {
        console.error('Failed to extend task:', error);
        showToast(error?.data?.message || 'Failed to extend task', 'error');
    }
};

    if (!canRead && !isAdmin) {
        return (
            <div className="p-6">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    You don't have permission to view PIPs.
                </div>
                <button onClick={() => navigate(fromPage)} className="text-blue-600 hover:text-blue-800 mb-2 flex items-center gap-1">
                    ← Back
                </button>
            </div>
        );
    }

    if (isLoading) {
        return <div className="flex justify-center items-center h-64">Loading...</div>;
    }

    if (!currentPip) {
        return (
            <div className="p-6">
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">PIP not found</div>
                <button onClick={() => navigate(-1)} className="mt-4 text-blue-600">
                    Back to All PIPs
                </button>
            </div>
        );
    }

    const paginatedObjectives = (currentPip.objectives || []).slice(
        (taskPage - 1) * itemsPerPage,
        taskPage * itemsPerPage
    );
    const paginatedMeetings = (currentPip.meetings || []).slice(
        (meetingPage - 1) * itemsPerPage,
        meetingPage * itemsPerPage
    );
    const paginatedHistories = (currentPip.histories || []).slice(
        (historyPage - 1) * itemsPerPage,
        historyPage * itemsPerPage
    );

    return (
    <div className="p-6 max-w-7xl mx-auto">
        {/* Toast Notification */}
        {toast.show && (
            <Toast message={toast.message} type={toast.type} onClose={() => setToast(prev => ({ ...prev, show: false }))} />
        )}

        {/* Header */}
       {/* Header - Matching PIP Employees page style */}
<div className="mb-6">
    <button 
        onClick={() => {
            if (fromPage === '/pip/employees') {
                navigate('/pip/employees');
            } else {
                navigate('/pip/all');
            }
        }} 
        className="text-blue-600 hover:text-blue-800 mb-4 flex items-center gap-1"
    >
        <ArrowLeft className="w-4 h-4" /> Back to {fromPage === '/pip/employees' ? 'PIP Employees' : 'All PIPs'}
    </button>
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-start flex-wrap gap-4">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[#044f76]">
                    <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">{currentPip.employeeName}</h1>
                    <p className="text-gray-500 text-sm mt-0.5">
                        Staff No: {currentPip.employeeStaffNo} | Manager: {currentPip.managerName}
                    </p>
                </div>
            </div>
                    <div className="flex gap-2 flex-wrap">
                        {currentPip.status === 'DRAFT' && canUpdate && (
                            <button onClick={() => setShowStatusModal(true)} className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                                Activate PIP
                            </button>
                        )}
                        {/* {currentPip.status === 'ACTIVE' && canUpdate && (
                            <button onClick={() => setShowStatusModal(true)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                Complete PIP
                            </button>
                        )} */}
                        {(currentPip.status === 'ACTIVE' || currentPip.status === 'EXTENDED' || currentPip.status === 'COMPLETED') && canUpdate && (
                            <button onClick={() => setShowExtendModal(true)} className="px-4 py-2 bg-[#044f76] text-white rounded-lg hover:bg-[#033d5a] transition-colors flex items-center gap-2">
                                <CalendarPlus className="w-4 h-4" />
                                Extend PIP
                            </button>
                        )}
                    </div>
                </div>
            </div>
            </div>

            {/* PIP Stats Card */}
            <div className="bg-white rounded-lg shadow-sm border mb-6 overflow-hidden">
                <div className="bg-gradient-to-r from-[#044f76] to-[#033d5a] px-6 py-3">
                    <div className="flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-semibold text-white">{currentPip.title}</h2>
                            <p className="text-blue-100 text-xs mt-0.5">
                                Created: {(currentPip.createdAt) ? formatDateDisplay(currentPip.createdAt) : 'N/A'}
                            </p>
                        </div>
                        {getStatusBadge(
                            currentPip.status, 
                            currentPip.finalOutcome, 
                            currentPip.extensionCount, 
                            currentPip.extendedEndDate,
                            currentPip.endDate
                        )}
                    </div>
                </div>
                <div className="p-5">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                        <div className="bg-blue-50 rounded-lg p-2 text-center">
                            <Target className="w-4 h-4 text-blue-600 mx-auto mb-0.5" />
                            <p className="text-xl font-bold text-blue-600">{currentPip.objectives?.length || 0}</p>
                            <p className="text-xs text-gray-500">Objectives</p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-2 text-center">
                            <CheckCircle className="w-4 h-4 text-green-600 mx-auto mb-0.5" />
                            <p className="text-xl font-bold text-green-600">
                                {currentPip.objectives?.filter(o => o.status === 'COMPLETED').length || 0}
                            </p>
                            <p className="text-xs text-gray-500">Completed</p>
                        </div>
                        <div className="bg-purple-50 rounded-lg p-2 text-center">
                            <Calendar className="w-4 h-4 text-purple-600 mx-auto mb-0.5" />
                            <p className="text-xl font-bold text-purple-600">{currentPip.meetings?.length || 0}</p>
                            <p className="text-xs text-gray-500">Meetings</p>
                        </div>
                        <div className="bg-orange-50 rounded-lg p-2 text-center">
                            <div className="text-xl font-bold text-orange-600">
                                {(() => {
                                    const progress = currentPip.overallProgress;
                                    if (progress === undefined || progress === null) return '0%';
                                    if (progress % 1 === 0) return `${progress}%`;
                                    return `${progress.toFixed(2)}%`;
                                })()}
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                                <div className="bg-orange-500 h-1 rounded-full transition-all" style={{ width: `${currentPip.overallProgress || 0}%` }} />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">Progress</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                        <div>
                            <p className="text-gray-400">Start Date</p>
                            <p className="font-medium text-gray-700">{formatDateDisplay(currentPip.startDate)}</p>
                        </div>
                        <div>
                            <p className="text-gray-400">Original End Date</p>
                            <p className="font-medium text-gray-700">{formatDateDisplay(currentPip.endDate)}</p>
                        </div>
                        {/* Show extended information if PIP has been extended */}
{(currentPip.extensionCount && currentPip.extensionCount > 0) || currentPip.extendedEndDate ? (
    <div className="col-span-2 mt-1 pt-1 border-t border-gray-100">
        {/* Current Extended End Date - Single row */}
        <div className="flex flex-wrap items-center gap-2 py-1">
            <span className="text-xs font-semibold text-gray-500">Extended End Date:</span>
            <span className="text-sm font-bold text-gray-800">
                {currentPip.extendedEndDate 
                    ? formatDateDisplay(currentPip.extendedEndDate)
                    : formatDateDisplay(currentPip.endDate)}
            </span>
            
            <span className="text-gray-300 mx-1">|</span>
            
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                Extended {currentPip.extensionCount} time{currentPip.extensionCount > 1 ? 's' : ''}
            </span>
            
            {currentPip.extensionReason && (
                <>
                    <span className="text-gray-300">|</span>
                    <span className="text-xs font-medium text-gray-500">Reason:</span>
                    <span className="text-xs text-gray-600 truncate max-w-[200px]">{currentPip.extensionReason}</span>
                </>
            )}
            
            {/* Show extension history inline with dropdown */}
            {currentPip.histories && currentPip.histories.filter(h => h.action === 'EXTENDED' || h.action === 'EXTEND').length > 0 && (
    <div className="relative inline-block">
        <button
            onClick={() => {
                const el = document.getElementById(`pip-history-${currentPip.id}`);
                if (el) {
                    el.classList.toggle('hidden');
                }
            }}
            className="text-xs text-blue-500 hover:text-blue-700 flex items-center gap-1"
        >
            <span>📋 History</span>
            <span>▼</span>
        </button>
        <div id={`pip-history-${currentPip.id}`} className="hidden absolute left-0 top-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 p-2 min-w-[250px]">
            <div className="space-y-1">
                {currentPip.histories
                    .filter(h => h.action === 'EXTENDED' || h.action === 'EXTEND')
                    .map((history, index) => (
                        <div key={history.id} className="text-xs text-gray-600">
                            <span className="font-medium">#{index + 1}:</span> {history.details}
                            <span className="text-gray-400 text-[10px] ml-1">
                                ({formatDateDisplay(history.performedAt)})
                            </span>
                        </div>
                    ))}
            </div>
        </div>
    </div>
)}
        </div>
        
        {/* Date range in one line */}
        {currentPip.extendedEndDate && (
            <p className="text-xs text-gray-400 mt-0.5">
                Extended from {formatDateDisplay(currentPip.endDate)} to {formatDateDisplay(currentPip.extendedEndDate)}
            </p>
        )}
    </div>
) : null}
                    </div>


                    <div className="bg-gray-50 rounded-lg p-3">
                        <p className="text-gray-500 text-xs mb-1">Reason</p>
                        <p className="text-sm text-gray-700">{currentPip.reason}</p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-5">
                <nav className="flex gap-6">
                    {[
                        { key: 'overview', label: 'Overview', icon: <Target className="w-4 h-4" /> },
                        { key: 'tasks', label: 'Tasks', icon: <ListTodo className="w-4 h-4" /> },
                        { key: 'meetings', label: 'Meetings', icon: <Calendar className="w-4 h-4" /> },
                        { key: 'history', label: 'History', icon: <History className="w-4 h-4" /> }
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key as any)}
                            className={`flex items-center gap-1.5 px-1 py-2 text-sm font-medium transition-colors border-b-2 ${
                                activeTab === tab.key 
                                    ? 'text-blue-600 border-blue-600' 
                                    : 'text-gray-500 border-transparent hover:text-gray-700'
                            }`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
                <div className="bg-white rounded-lg shadow-sm border p-5">
                    <h3 className="font-semibold text-gray-800 mb-3">PIP Summary</h3>
                    <div className="text-sm text-gray-600 space-y-2">
                        <p>This Performance Improvement Plan is designed to help {currentPip.employeeName} improve in the following areas:</p>
                        <ul className="list-disc list-inside space-y-1 ml-2">
                            <li><strong>Total Objectives:</strong> {currentPip.objectives?.length || 0}</li>
                            <li><strong>Task Progress:</strong> Use the <span className="text-blue-600">Tasks</span> tab to track progress on each objective</li>
                            <li><strong>Meetings:</strong> Use the <span className="text-blue-600">Meetings</span> tab to schedule follow-up meetings</li>
                            <li><strong>History:</strong> View all changes in the <span className="text-blue-600">History</span> tab</li>
                        </ul>
                    </div>
                </div>
            )}

            {/* Tasks Tab */}
            {activeTab === 'tasks' && (
                <div className="bg-white rounded-lg shadow-sm border p-5">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-gray-800">Objectives & Tasks</h3>
                        {canUpdate && (currentPip.status === 'ACTIVE' || currentPip.status === 'DRAFT' || currentPip.status === 'EXTENDED') && !isEndDateReached() && (
                            <button
                                onClick={() => navigate(`/pip/${currentPip.id}/objective/create`)}
                                className="px-3 py-1.5 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 flex items-center gap-1"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                Add Objective
                            </button>
                        )}
                    </div>
                    {currentPip.objectives?.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No objectives added yet.</p>
                    ) : (
                        <>
                            <div className="space-y-4">
                                {paginatedObjectives.map((objective) => (
                                    <ObjectiveSection
                                        key={objective.id}
                                        objective={objective}
                                        canUpdate={canUpdate && (currentPip.status === 'ACTIVE' || currentPip.status === 'DRAFT' || currentPip.status === 'EXTENDED')}
                                        canDelete={canDelete}
                                        pipStatus={currentPip.status}
                                        canEdit={!isEndDateReached()}
                                        onUpdateTask={handleUpdateTask}
                                        onDeleteTask={handleDeleteTask}
                                        onExtendTask={(taskId, actionItem, dueDate, extensionCount) => setExtendTaskModal({ 
                                            isOpen: true, 
                                            taskId, 
                                            actionItem, 
                                            currentDate: formatDateDisplay(dueDate),
                                            currentExtensionCount: extensionCount || 0
                                        })}
                                        onAddTask={() => navigate(`/pip/${currentPip.id}/objective/${objective.id}/task/create`)}
                                        onDeleteObjective={() => handleDeleteObjective(objective.id, objective.description)}
                                        onExtendObjective={(id, desc, date, extensionCount) => setExtendObjectiveModal({ 
                                            isOpen: true, 
                                            objectiveId: id, 
                                            description: desc, 
                                            currentDate: formatDateDisplay(date),
                                            currentExtensionCount: extensionCount || 0
                                        })}
                                        formatDateDisplay={formatDateDisplay}
                                        getStatusBadge={getStatusBadge}
                                    />
                                ))}
                            </div>
                            {(currentPip.objectives?.length || 0) > itemsPerPage && (
                                <div className="flex justify-between items-center mt-5 pt-3 border-t">
                                    <button onClick={() => setTaskPage(p => Math.max(1, p - 1))} disabled={taskPage === 1} className="px-3 py-1 border rounded disabled:opacity-50 text-sm">Previous</button>
                                    <span className="text-sm text-gray-600">Page {taskPage} of {Math.ceil((currentPip.objectives?.length || 0) / itemsPerPage)}</span>
                                    <button onClick={() => setTaskPage(p => Math.min(Math.ceil((currentPip.objectives?.length || 0) / itemsPerPage), p + 1))} disabled={taskPage === Math.ceil((currentPip.objectives?.length || 0) / itemsPerPage)} className="px-3 py-1 border rounded disabled:opacity-50 text-sm">Next</button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            {/* Meetings Tab */}
            {activeTab === 'meetings' && (
                <div className="bg-white rounded-lg shadow-sm border p-5">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-semibold text-gray-800">Follow-up Meetings</h3>
                        {/* Schedule Meeting button - disabled if PIP completed with SUCCESS */}
{canCreate && canScheduleMeeting() && (
    <button 
        onClick={() => setShowMeetingModal(true)} 
        className="px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 flex items-center gap-1"
    >
        <Plus className="w-3.5 h-3.5" />
        Schedule Meeting
    </button>
)}

{/* Show message if meetings are disabled */}
{!canScheduleMeeting() && (
    <p className="text-xs text-gray-400 italic">
        Meetings cannot be scheduled for successfully completed PIPs.
    </p>
)}
                    </div>
                    {currentPip.meetings?.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No meetings scheduled yet.</p>
                    ) : (
                        <>
                            <div className="space-y-3">
                                {paginatedMeetings.map((meeting) => (
    <MeetingCard
        key={meeting.id}
        meeting={meeting}
        canUpdate={canUpdate}
        canDelete={canDelete}
        pipEndDate={currentPip.extendedEndDate || currentPip.endDate}
        onStatusChange={handleUpdateMeetingStatus}
        onAddNote={handleAddMeetingNote}
        onDeleteMeeting={handleDeleteMeeting}
        formatDateDisplay={formatDateDisplay}
        formatTimeDisplay={formatTimeDisplay}
        getStatusBadge={getStatusBadge}
        renderLocation={renderLocation}
    />
))}
                            </div>
                            {(currentPip.meetings?.length || 0) > itemsPerPage && (
                                <div className="flex justify-between items-center mt-5 pt-3 border-t">
                                    <button onClick={() => setMeetingPage(p => Math.max(1, p - 1))} disabled={meetingPage === 1} className="px-3 py-1 border rounded disabled:opacity-50 text-sm">Previous</button>
                                    <span className="text-sm text-gray-600">Page {meetingPage} of {Math.ceil((currentPip.meetings?.length || 0) / itemsPerPage)}</span>
                                    <button onClick={() => setMeetingPage(p => Math.min(Math.ceil((currentPip.meetings?.length || 0) / itemsPerPage), p + 1))} disabled={meetingPage === Math.ceil((currentPip.meetings?.length || 0) / itemsPerPage)} className="px-3 py-1 border rounded disabled:opacity-50 text-sm">Next</button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
                <div className="bg-white rounded-lg shadow-sm border p-5">
                    <h3 className="font-semibold text-gray-800 mb-4">Activity History</h3>
                    {currentPip.histories?.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">No history records found.</p>
                    ) : (
                        <>
                            <div className="space-y-3">
                                {paginatedHistories.map((history) => (
                                    <div key={history.id} className="flex gap-3 border-b pb-3">
                                        <div className="w-28 text-xs text-gray-500 flex-shrink-0">
                                            {new Date(history.performedAt).toLocaleDateString()}
                                            <div className="text-xs text-gray-400">{new Date(history.performedAt).toLocaleTimeString()}</div>
                                        </div>
                                        <div className="flex-1">
                                            <div className="bg-gray-50 rounded-lg p-3">
                                                <span className="font-medium text-sm text-gray-800">{history.action}</span>
                                                <p className="text-sm text-gray-600 mt-1">{history.details}</p>
                                                <p className="text-xs text-gray-400 mt-1">By: {history.performedBy}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            {(currentPip.histories?.length || 0) > itemsPerPage && (
                                <div className="flex justify-between items-center mt-5 pt-3 border-t">
                                    <button onClick={() => setHistoryPage(p => Math.max(1, p - 1))} disabled={historyPage === 1} className="px-3 py-1 border rounded disabled:opacity-50 text-sm">Previous</button>
                                    <span className="text-sm text-gray-600">Page {historyPage} of {Math.ceil((currentPip.histories?.length || 0) / itemsPerPage)}</span>
                                    <button onClick={() => setHistoryPage(p => Math.min(Math.ceil((currentPip.histories?.length || 0) / itemsPerPage), p + 1))} disabled={historyPage === Math.ceil((currentPip.histories?.length || 0) / itemsPerPage)} className="px-3 py-1 border rounded disabled:opacity-50 text-sm">Next</button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            {/* Modals */}
            {showMeetingModal && (
    <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-96 max-w-[90%] shadow-xl">
                        <h3 className="text-lg font-semibold mb-4">Schedule Meeting</h3>
                        <div className="space-y-3">
                            {/* In the Schedule Meeting modal, add maxDate to DateInput */}
<DateInput 
    value={meetingData.meetingDate} 
    onChange={(value) => setMeetingData({ ...meetingData, meetingDate: value })} 
    minDate={new Date()} 
    maxDate={(() => {
        const effectiveEndDate = currentPip?.extendedEndDate || currentPip?.endDate;
        return effectiveEndDate ? new Date(effectiveEndDate) : undefined;
    })()}
    placeholder="dd/MM/yy" 
/>
                            <input type="time" className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" value={meetingData.meetingTime} onChange={(e) => setMeetingData({ ...meetingData, meetingTime: e.target.value })} />
                            <input type="text" placeholder="Location (or meeting link)" className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" value={meetingData.location} onChange={(e) => setMeetingData({ ...meetingData, location: e.target.value })} />
                            <textarea placeholder="Agenda" className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" rows={3} value={meetingData.agenda} onChange={(e) => setMeetingData({ ...meetingData, agenda: e.target.value })} />
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button onClick={() => setShowMeetingModal(false)} className="px-3 py-1 border rounded hover:bg-gray-50">Cancel</button>
                            <button onClick={handleScheduleMeeting} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">Schedule</button>
                        </div>
                    </div>
                </div>
            )}

            {showStatusModal && (
    <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-96 max-w-[90%] shadow-xl">
                        <h3 className="text-lg font-semibold mb-4">{currentPip.status === 'DRAFT' ? 'Activate PIP' : 'Complete PIP'}</h3>
                        <textarea className="w-full border rounded-lg p-2 mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" rows={3} placeholder="Reason for this action..." value={statusReason} onChange={(e) => setStatusReason(e.target.value)} />
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setShowStatusModal(false)} className="px-3 py-1 border rounded hover:bg-gray-50">Cancel</button>
                            <button onClick={currentPip.status === 'DRAFT' ? handleActivatePip : handleCompletePip} className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700">Confirm</button>
                        </div>
                    </div>
                </div>
            )}

            {showRevertModal && (
    <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-96 max-w-[90%] shadow-xl">
                        <h3 className="text-lg font-semibold mb-4">Revert PIP Status</h3>
                        <p className="text-sm text-gray-600 mb-3">This will change status from COMPLETED back to ACTIVE.</p>
                        <textarea className="w-full border rounded-lg p-2 mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" rows={3} placeholder="Reason for reverting..." value={revertReason} onChange={(e) => setRevertReason(e.target.value)} />
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setShowRevertModal(false)} className="px-3 py-1 border rounded hover:bg-gray-50">Cancel</button>
                            <button onClick={handleRevert} className="px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700">Confirm Revert</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Extend PIP Modal */}
            {showExtendModal && (
    <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-96 max-w-[90%] shadow-xl">
                        <h3 className="text-lg font-semibold mb-4">Extend PIP</h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Extending: <strong>{currentPip?.title}</strong><br />
                            Current end date: <strong>{formatDateDisplay(currentPip?.extendedEndDate || currentPip?.endDate || '')}</strong>
                        </p>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium mb-1">New End Date <span className="text-red-500">*</span></label>
                                <DateInput value={extendEndDate} onChange={setExtendEndDate} minDate={(() => {
    const currentEnd = currentPip?.extendedEndDate || currentPip?.endDate;
    if (currentEnd) {
        const nextDay = new Date(currentEnd);
        nextDay.setDate(new Date(currentEnd).getDate() + 1);
        return nextDay;
    }
    return new Date();
})()} required placeholder="dd/MM/yy" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Reason for Extension <span className="text-red-500">*</span></label>
                                <textarea className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" rows={3} value={extendReason} onChange={(e) => setExtendReason(e.target.value)} placeholder="Explain why this PIP needs extension..." required />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button onClick={() => { setShowExtendModal(false); setExtendEndDate(''); setExtendReason(''); }} className="px-3 py-1 border rounded hover:bg-gray-50 transition-colors">Cancel</button>
                            <button onClick={handleExtendPip} className="px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors disabled:opacity-50" disabled={!extendEndDate || !extendReason}>Extend</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Extend Objective Modal */}
            {/* Extend Objective Modal - with date restriction based on PIP end date */}
{extendObjectiveModal.isOpen && (
    <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-96 max-w-[90%] shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Extend Objective</h3>
            <p className="text-sm text-gray-600 mb-4">
                Extending: <strong>{extendObjectiveModal.description}</strong><br />
                Current target date: <strong>{extendObjectiveModal.currentDate}</strong><br />
                {extendObjectiveModal.currentExtensionCount && extendObjectiveModal.currentExtensionCount > 0 && (
                    <span className="text-xs text-gray-400">Previously extended {extendObjectiveModal.currentExtensionCount} time{extendObjectiveModal.currentExtensionCount > 1 ? 's' : ''}</span>
                )}
            </p>
            <div className="space-y-3">
                <div>
                    <label className="block text-sm font-medium mb-1">New Target Date <span className="text-red-500">*</span></label>
                    <DateInput 
    value={extendNewDate} 
    onChange={setExtendNewDate} 
    minDate={new Date()} 
    maxDate={(() => {
        const pipEndDate = currentPip?.extendedEndDate || currentPip?.endDate;
        if (pipEndDate) {
            return new Date(pipEndDate);
        }
        return undefined;
    })()}
    required 
    placeholder="dd/MM/yy"
/>
                    <p className="text-xs text-gray-400 mt-1">
                        Cannot exceed PIP end date: {formatDateDisplay(currentPip?.extendedEndDate || currentPip?.endDate || '')}
                    </p>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Reason for Extension <span className="text-red-500">*</span></label>
                    <textarea className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" rows={3} value={extendReasonText} onChange={(e) => setExtendReasonText(e.target.value)} placeholder="Explain why this objective needs extension..." required />
                </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => { setExtendObjectiveModal({ isOpen: false, objectiveId: null, description: '', currentDate: '', currentExtensionCount: 0 }); setExtendNewDate(''); setExtendReasonText(''); }} className="px-3 py-1 border rounded hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={async () => {
                    if (extendObjectiveModal.objectiveId && extendNewDate && extendReasonText) {
                        // Validate new date is not beyond PIP end date
                        const pipEndDate = currentPip?.extendedEndDate || currentPip?.endDate;
                        const newDateObj = new Date(toApiDate(extendNewDate));
                        const pipEndDateObj = new Date(pipEndDate || '');
                        if (pipEndDate && newDateObj > pipEndDateObj) {
                            alert(`Objective target date cannot exceed PIP end date (${formatDateDisplay(pipEndDate)})`);
                            return;
                        }
                        await handleExtendObjective(extendObjectiveModal.objectiveId, toApiDate(extendNewDate), extendReasonText);
                        setExtendObjectiveModal({ isOpen: false, objectiveId: null, description: '', currentDate: '', currentExtensionCount: 0 });
                        setExtendNewDate('');
                        setExtendReasonText('');
                    }
                }} className="px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors disabled:opacity-50" disabled={!extendNewDate || !extendReasonText}>Extend</button>
            </div>
        </div>
    </div>
)}
           {/* Extend Task Modal - with date restriction based on Objective's target date */}
{extendTaskModal.isOpen && (
    <div className="fixed inset-0 bg-black/50  flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-96 max-w-[90%] shadow-xl">
            <h3 className="text-lg font-semibold mb-4">Extend Task</h3>
            <p className="text-sm text-gray-600 mb-4">
                Extending: <strong>{extendTaskModal.actionItem}</strong><br />
                Current due date: <strong>{extendTaskModal.currentDate}</strong><br />
                {extendTaskModal.currentExtensionCount && extendTaskModal.currentExtensionCount > 0 && (
                    <span className="text-xs text-gray-400">Previously extended {extendTaskModal.currentExtensionCount} time{extendTaskModal.currentExtensionCount > 1 ? 's' : ''}</span>
                )}
            </p>
            <div className="space-y-3">
                <div>
                    <label className="block text-sm font-medium mb-1">New Due Date <span className="text-red-500">*</span></label>
                    <DateInput 
    value={extendNewDate} 
    onChange={setExtendNewDate} 
    minDate={new Date()} 
    maxDate={(() => {
        const objective = currentPip?.objectives?.find(obj => 
            obj.tasks?.some(task => task.id === extendTaskModal.taskId)
        );
        if (objective?.targetCompletionDate) {
            return new Date(objective.targetCompletionDate);
        }
        return undefined;
    })()}
    required 
    placeholder="dd/MM/yy"
/>
                    <p className="text-xs text-gray-400 mt-1">
                        Cannot exceed objective target date: {
                            (() => {
                                const objective = currentPip?.objectives?.find(obj => 
                                    obj.tasks?.some(task => task.id === extendTaskModal.taskId)
                                );
                                return formatDateDisplay(objective?.targetCompletionDate || '');
                            })()
                        }
                    </p>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Reason for Extension <span className="text-red-500">*</span></label>
                    <textarea className="w-full border rounded-lg p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" rows={3} value={extendReasonText} onChange={(e) => setExtendReasonText(e.target.value)} placeholder="Explain why this task needs extension..." required />
                </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
                <button onClick={() => { setExtendTaskModal({ isOpen: false, taskId: null, actionItem: '', currentDate: '', currentExtensionCount: 0 }); setExtendNewDate(''); setExtendReasonText(''); }} className="px-3 py-1 border rounded hover:bg-gray-50 transition-colors">Cancel</button>
                <button onClick={async () => {
                    if (extendTaskModal.taskId && extendNewDate && extendReasonText) {
                        // Validate new date is not beyond objective's target date
                        const objective = currentPip?.objectives?.find(obj => 
                            obj.tasks?.some(task => task.id === extendTaskModal.taskId)
                        );
                        const objectiveTargetDate = objective?.targetCompletionDate;
                        const newDateObj = new Date(toApiDate(extendNewDate));
                        const objectiveDateObj = new Date(objectiveTargetDate || '');
                        if (objectiveTargetDate && newDateObj > objectiveDateObj) {
                            alert(`Task due date cannot exceed objective target date (${formatDateDisplay(objectiveTargetDate)})`);
                            return;
                        }
                        await handleExtendTask(extendTaskModal.taskId, toApiDate(extendNewDate), extendReasonText);
                        setExtendTaskModal({ isOpen: false, taskId: null, actionItem: '', currentDate: '', currentExtensionCount: 0 });
                        setExtendNewDate('');
                        setExtendReasonText('');
                    }
                }} className="px-3 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors disabled:opacity-50" disabled={!extendNewDate || !extendReasonText}>Extend</button>
            </div>
        </div>
    </div>
)}

            {/* Confirm Modals */}
            <ConfirmModal
                isOpen={deleteObjectiveModal.isOpen}
                title="Delete Objective"
                message={`Are you sure you want to delete "${deleteObjectiveModal.description}"? This will also delete all associated tasks.`}
                confirmText="Delete"
                cancelText="Cancel"
                confirmVariant="danger"
                onConfirm={handleConfirmDeleteObjective}
                onCancel={() => setDeleteObjectiveModal({ isOpen: false, id: null, description: '' })}
            />

            <ConfirmModal
                isOpen={deleteTaskModal.isOpen}
                title="Delete Task"
                message={`Are you sure you want to delete task "${deleteTaskModal.actionItem}"?`}
                confirmText="Delete"
                cancelText="Cancel"
                confirmVariant="danger"
                onConfirm={handleConfirmDeleteTask}
                onCancel={() => setDeleteTaskModal({ isOpen: false, id: null, actionItem: '' })}
            />

            <ConfirmModal
                isOpen={deleteMeetingModal.isOpen}
                title="Delete Meeting"
                message="Are you sure you want to delete this meeting? This will also delete all meeting notes."
                confirmText="Delete"
                cancelText="Cancel"
                confirmVariant="danger"
                onConfirm={handleConfirmDeleteMeeting}
                onCancel={() => setDeleteMeetingModal({ isOpen: false, id: null })}
            />
        </div>
    );
};

export default PipDetailPage;
