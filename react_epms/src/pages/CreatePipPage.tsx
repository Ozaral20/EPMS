// pages/CreatePipPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCreatePipMutation, useGetEmployeePerformanceDetailsQuery, useGetPipByIdQuery, useUpdatePipMutation } from '../services/pipApi';
import type { PipObjective, PipTask } from '../features/pip/pipTypes';
import DateInput from '../components/DateInput';
import Toast from '../components/Toast';
import { isValidDisplayDate, normalizeDisplayDate, toApiDate, parseDisplayDate, formatDateDisplay } from '../utils/pipDate';
import { 
    ArrowLeft, 
    FileText, 
    Target, 
    Calendar, 
    CheckCircle, 
    Plus, 
    X,
    TrendingDown,
    Star,
    MessageSquare
} from 'lucide-react';

const CreatePipPage: React.FC = () => {
    const { employeeId, pipId } = useParams<{ employeeId?: string; pipId?: string }>();
    const navigate = useNavigate();
    const isEditMode = !!pipId;
    
    const [createPip, { isLoading: isCreating }] = useCreatePipMutation();
    const [updatePip, { isLoading: isUpdating }] = useUpdatePipMutation();
    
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
    
    // Fetch existing PIP data for edit mode
    const { data: existingPip, isLoading: loadingPip } = useGetPipByIdQuery(Number(pipId), {
        skip: !isEditMode,
    });
    
    const { data: employee, isLoading: loadingEmployee } = useGetEmployeePerformanceDetailsQuery(
        Number(isEditMode ? existingPip?.employeeId : employeeId),
        { skip: (isEditMode && !existingPip?.employeeId) || (!isEditMode && !employeeId) }
    );
    
    const [title, setTitle] = useState('');
    const [reason, setReason] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [objectives, setObjectives] = useState<PipObjective[]>([
        { description: '', targetCompletionDate: '', orderIndex: 0, tasks: [{ actionItem: '', dueDate: '' }] }
    ]);

    // Check if dates should be disabled (when PIP is ACTIVE or EXTENDED)
    const isDatesDisabled = isEditMode && existingPip && 
        (existingPip.status === 'ACTIVE' || existingPip.status === 'EXTENDED');
    
    // Check if final outcome is reached (COMPLETED with SUCCESS, TERMINATED, or CANCELLED)
    const isFinalOutcomeReached = isEditMode && existingPip && 
        ((existingPip.status === 'COMPLETED' && existingPip.finalOutcome === 'SUCCESS') || 
         existingPip.status === 'TERMINATED' || 
         existingPip.status === 'CANCELLED');
    
    // For objective/task descriptions and action items - allow editing until final outcome
    const isContentEditable = !isFinalOutcomeReached;
    // For add/remove buttons - disable only if final outcome reached
    const isActionsDisabled = isFinalOutcomeReached;

    const getToday = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    };

    const getLaterDate = (first: Date, second: Date) => (
        first.getTime() >= second.getTime() ? first : second
    );

    const getEarlierDate = (first: Date, second: Date) => (
        first.getTime() <= second.getTime() ? first : second
    );

    const pipStartDate = parseDisplayDate(startDate);
    const pipEndDate = parseDisplayDate(endDate);
    const minimumSelectableDate = pipStartDate
        ? getLaterDate(getToday(), pipStartDate)
        : getToday();

    // Load existing data when in edit mode
    useEffect(() => {
        if (isEditMode && existingPip) {
            setTitle(existingPip.title || '');
            setReason(existingPip.reason || '');
            setStartDate(formatDateDisplay(existingPip.startDate) || '');
            setEndDate(formatDateDisplay(existingPip.endDate) || '');
            
            if (existingPip.objectives && existingPip.objectives.length > 0) {
                const loadedObjectives = existingPip.objectives.map((obj, idx) => ({
                    description: obj.description || '',
                    targetCompletionDate: formatDateDisplay(obj.targetCompletionDate) || '',
                    orderIndex: idx,
                    tasks: (obj.tasks || []).map(task => ({
                        actionItem: task.actionItem || '',
                        dueDate: formatDateDisplay(task.dueDate) || '',
                    }))
                }));
                setObjectives(loadedObjectives);
            }
        }
    }, [isEditMode, existingPip]);

    useEffect(() => {
        if (!isEditMode) {
            const today = new Date();
            const nextMonth = new Date();
            nextMonth.setMonth(nextMonth.getMonth() + 1);
            setStartDate(normalizeDisplayDate(today.toISOString().split('T')[0]));
            setEndDate(normalizeDisplayDate(nextMonth.toISOString().split('T')[0]));
        }
    }, [isEditMode]);

    const addObjective = () => {
        setObjectives([...objectives, { 
            description: '', 
            targetCompletionDate: '', 
            orderIndex: objectives.length, 
            tasks: [{ actionItem: '', dueDate: '' }] 
        }]);
    };

    const updateObjective = (index: number, field: keyof PipObjective, value: string) => {
        const updated = [...objectives];
        updated[index] = { ...updated[index], [field]: value };
        setObjectives(updated);
    };

    const addTask = (objIndex: number) => {
        const updated = [...objectives];
        updated[objIndex].tasks.push({ actionItem: '', dueDate: '' });
        setObjectives(updated);
    };

    const updateTask = (objIndex: number, taskIndex: number, field: keyof PipTask, value: string) => {
        const updated = [...objectives];
        updated[objIndex].tasks[taskIndex] = { ...updated[objIndex].tasks[taskIndex], [field]: value };
        setObjectives(updated);
    };

    const removeTask = (objIndex: number, taskIndex: number) => {
        const updated = [...objectives];
        updated[objIndex].tasks.splice(taskIndex, 1);
        setObjectives(updated);
    };

    const removeObjective = (index: number) => {
        if (objectives.length === 1) return;
        const updated = objectives.filter((_, i) => i !== index);
        setObjectives(updated.map((obj, i) => ({ ...obj, orderIndex: i })));
    };

    const validateDates = () => {
        // Skip date validation for edit mode when dates are disabled (PIP already active)
        if (isEditMode && isDatesDisabled) {
            // Only validate that required fields have values
            const hasEmptyRequired = !startDate || !endDate;
            if (hasEmptyRequired) {
                showToast('Please provide valid PIP start and end dates.', 'error');
                return false;
            }
            
            // Still validate objective and task date formats
            for (let objIndex = 0; objIndex < objectives.length; objIndex += 1) {
                const objective = objectives[objIndex];
                if (objective.targetCompletionDate && !isValidDisplayDate(objective.targetCompletionDate)) {
                    showToast(`Objective ${objIndex + 1} target completion date must be in dd/mm/yy format.`, 'error');
                    return false;
                }
                
                for (let taskIndex = 0; taskIndex < objective.tasks.length; taskIndex += 1) {
                    const task = objective.tasks[taskIndex];
                    if (task.dueDate && !isValidDisplayDate(task.dueDate)) {
                        showToast(`Objective ${objIndex + 1} task ${taskIndex + 1} due date must be in dd/mm/yy format.`, 'error');
                        return false;
                    }
                }
            }
            return true;
        }

        // Full validation for new PIP or when dates are editable
        const allDates = [
            { label: 'Start date', value: startDate },
            { label: 'End date', value: endDate },
            ...objectives.map((objective, objIndex) => ({
                label: `Objective ${objIndex + 1} target completion date`,
                value: objective.targetCompletionDate,
            })),
            ...objectives.flatMap((objective, objIndex) =>
                objective.tasks.map((task, taskIndex) => ({
                    label: `Objective ${objIndex + 1} task ${taskIndex + 1} due date`,
                    value: task.dueDate,
                }))
            ),
        ];

        const invalidDate = allDates.find(({ value }) => value && !isValidDisplayDate(value));
        if (invalidDate) {
            showToast(`${invalidDate.label} must be in dd/mm/yy format.`, 'error');
            return false;
        }

        const parsedStartDate = parseDisplayDate(startDate);
        const parsedEndDate = parseDisplayDate(endDate);
        const today = getToday();

        if (!parsedStartDate || !parsedEndDate) {
            showToast('Please provide valid PIP start and end dates.', 'error');
            return false;
        }

        // Only check past date when creating new PIP
        if (!isEditMode && parsedStartDate < today) {
            showToast('Start date cannot be in the past.', 'error');
            return false;
        }

        if (parsedEndDate <= parsedStartDate) {
            showToast('End date must be later than the start date.', 'error');
            return false;
        }

        for (let objIndex = 0; objIndex < objectives.length; objIndex += 1) {
            const objective = objectives[objIndex];
            if (!objective.targetCompletionDate) continue;

            const objectiveDate = parseDisplayDate(objective.targetCompletionDate);
            if (!objectiveDate) {
                showToast(`Objective ${objIndex + 1} target completion date is invalid.`, 'error');
                return false;
            }

            if (objectiveDate < parsedStartDate) {
                showToast(`Objective ${objIndex + 1} target completion date cannot be earlier than the PIP start date.`, 'error');
                return false;
            }

            if (objectiveDate > parsedEndDate) {
                showToast(`Objective ${objIndex + 1} target completion date cannot be later than the PIP end date.`, 'error');
                return false;
            }

            for (let taskIndex = 0; taskIndex < objective.tasks.length; taskIndex += 1) {
                const task = objective.tasks[taskIndex];
                if (!task.dueDate) continue;

                const taskDate = parseDisplayDate(task.dueDate);
                if (!taskDate) {
                    showToast(`Objective ${objIndex + 1} task ${taskIndex + 1} due date is invalid.`, 'error');
                    return false;
                }

                if (taskDate < parsedStartDate) {
                    showToast(`Objective ${objIndex + 1} task ${taskIndex + 1} due date cannot be earlier than the PIP start date.`, 'error');
                    return false;
                }

                if (taskDate > objectiveDate) {
                    showToast(`Objective ${objIndex + 1} task ${taskIndex + 1} due date cannot be later than the objective end date.`, 'error');
                    return false;
                }

                if (taskDate > parsedEndDate) {
                    showToast(`Objective ${objIndex + 1} task ${taskIndex + 1} due date cannot be later than the PIP end date.`, 'error');
                    return false;
                }
            }
        }

        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!employee && !isEditMode) return;
        if (!validateDates()) return;
        
        if (isEditMode) {
            const updateRequest = {
                employeeId: Number(existingPip?.employeeId),
                title,
                reason,
                startDate: toApiDate(startDate),
                endDate: toApiDate(endDate),
                objectives: objectives.map(obj => ({
                    ...obj,
                    targetCompletionDate: obj.targetCompletionDate ? toApiDate(obj.targetCompletionDate) : '',
                    tasks: obj.tasks
                        .filter(t => t.actionItem.trim() !== '')
                        .map(task => ({
                            ...task,
                            dueDate: task.dueDate ? toApiDate(task.dueDate) : '',
                        }))
                })).filter(obj => obj.description.trim() !== '')
            };
            
            try {
                await updatePip({
                    pipId: Number(pipId),
                    data: updateRequest
                }).unwrap();
                showToast('PIP updated successfully!', 'success');
                setTimeout(() => {
                    navigate(`/pip/${pipId}`);
                }, 1000);
            } catch (error) {
                console.error('Failed to update PIP:', error);
                showToast('Failed to update PIP. Please try again.', 'error');
            }
        } else {
            const createRequest = {
                employeeId: Number(employeeId),
                title,
                reason,
                startDate: toApiDate(startDate),
                endDate: toApiDate(endDate),
                objectives: objectives.map(obj => ({
                    ...obj,
                    targetCompletionDate: toApiDate(obj.targetCompletionDate),
                    tasks: obj.tasks
                        .filter(t => t.actionItem.trim() !== '')
                        .map(task => ({
                            ...task,
                            dueDate: toApiDate(task.dueDate),
                        }))
                })).filter(obj => obj.description.trim() !== '')
            };

            try {
                await createPip(createRequest).unwrap();
                showToast('PIP created successfully!', 'success');
                setTimeout(() => {
                    navigate('/pip/all');
                }, 1000);
            } catch (error) {
                console.error('Failed to create PIP:', error);
                showToast('Failed to create PIP. Please try again.', 'error');
            }
        }
    };
    
    const getScoreBadge = (score: number | null, level: string | null) => {
        if (!score && !level) return <span className="text-gray-400">No data</span>;
        
        let color = 'bg-gray-100 text-gray-700';
        if (level === 'Outstanding') color = 'bg-green-100 text-green-700';
        else if (level === 'Good') color = 'bg-blue-100 text-blue-700';
        else if (level === 'Meet Requirement') color = 'bg-yellow-100 text-yellow-700';
        else if (level === 'Needs Improvement') color = 'bg-orange-100 text-orange-700';
        else if (level === 'Unsatisfactory') color = 'bg-red-100 text-red-700';
        
        return <span className={`px-2 py-1 rounded-full text-xs font-medium ${color}`}>{level || `${score}%`}</span>;
    };

    if (loadingEmployee || (isEditMode && loadingPip)) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-gray-500">Loading...</div>
            </div>
        );
    }

    const displayEmployee = isEditMode ? existingPip : employee;
    const pageTitle = isEditMode ? 'Edit Performance Improvement Plan' : 'Create Performance Improvement Plan';
    const pageSubtitle = isEditMode 
        ? `Editing PIP for ${displayEmployee?.employeeName || existingPip?.employeeName}` 
        : `Fill in the details below to create a PIP for ${employee?.employeeName}`;

    if (!displayEmployee && !isEditMode) {
        return (
            <div className="flex justify-center items-center h-64">
                <div className="text-red-500">Employee not found</div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-5xl mx-auto">
            {/* Toast Notification */}
            {toast.show && (
                <Toast message={toast.message} type={toast.type} onClose={() => setToast(prev => ({ ...prev, show: false }))} />
            )}

            <div className="mb-6">
    <button onClick={() => {
        if (isEditMode) {
            navigate(`/pip/${pipId}`);
        } else {
            navigate(-1);
        }
    }} className="text-blue-600 hover:text-blue-800 mb-4 flex items-center gap-1">
        <ArrowLeft className="w-4 h-4" /> Back
    </button>
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#044f76]">
                <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-gray-800">{pageTitle}</h1>
                <p className="text-gray-500 text-sm mt-0.5">{pageSubtitle}</p>
            </div>
        </div>
    </div>
</div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {/* Employee Performance Card */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
    <h3 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
        <TrendingDown className="w-4 h-4 text-blue-600" />
        Employee Performance Summary
    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-sm text-gray-500">Employee Name</p>
                            <p className="font-medium">{displayEmployee?.employeeName || existingPip?.employeeName}</p>
                            <p className="text-sm text-gray-500">{displayEmployee?.employeeStaffNo || existingPip?.employeeStaffNo}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Position & Department</p>
                            <p className="font-medium">{employee?.position || 'N/A'}</p>
                            <p className="text-sm text-gray-500">{employee?.department || 'N/A'}</p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <div>
                                <p className="text-sm text-gray-500">KPI Score</p>
                                {getScoreBadge(employee?.latestKpiScore || null, employee?.kpiPerformanceLevel || null)}
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Appraisal</p>
                                {getScoreBadge(employee?.latestAppraisalScore || null, employee?.appraisalPerformanceLevel || null)}
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Feedback</p>
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                                    {employee?.feedbackCount || 0} items
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* PIP Basic Information */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
    <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <FileText className="w-4 h-4 text-[#044f76]" />
        PIP Information
    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">PIP Title *</label>
                            <input
                                type="text"
                                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., Performance Improvement Plan - Q1 2024"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Reason for PIP *</label>
                            <input
                                type="text"
                                className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500"
                                placeholder="e.g., Missed deadlines, Low quality work"
                                value={reason}
                                onChange={(e) => setReason(e.target.value)}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date *</label>
                            <DateInput
                                value={startDate}
                                onChange={setStartDate}
                                minDate={new Date()}
                                placeholder="dd/mm/yy"
                                required
                                disabled={isDatesDisabled}
                            />
                            {isDatesDisabled && (
                                <p className="text-xs text-amber-600 mt-1">Start date cannot be changed once PIP is active.</p>
                            )}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">End Date *</label>
                            <DateInput
    value={endDate}
    onChange={setEndDate}
    minDate={pipStartDate ? (() => {
        const nextDay = new Date(pipStartDate);
        nextDay.setDate(pipStartDate.getDate() + 1);
        return nextDay;
    })() : new Date()}
    placeholder="dd/mm/yy"
    required
    disabled={isDatesDisabled}
/>
                            {isDatesDisabled && (
                                <p className="text-xs text-amber-600 mt-1">End date cannot be changed once PIP is active. Use the Extend function instead.</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Objectives Section */}
                <div className="bg-white rounded-lg border border-gray-200 p-6">
    <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
            <Target className="w-4 h-4 text-green-600" />
            Improvement Objectives
        </h3>
                        {!isEditMode && (
                            <button
                                type="button"
                                onClick={addObjective}
                                className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                disabled={isActionsDisabled}
                            >
                                + Add Objective
                            </button>
                        )}
                    </div>

                    {objectives.map((obj, objIndex) => (
                        <div key={objIndex} className="border border-gray-200 rounded-lg p-4 mb-4 bg-gray-50">
                            <div className="flex justify-between items-center mb-3">
                                <h4 className="font-medium text-gray-700">Objective {objIndex + 1}</h4>
                                {objectives.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeObjective(objIndex)}
                                        className="text-red-500 text-sm hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        disabled={isActionsDisabled}
                                    >
                                        Remove
                                    </button>
                                )}
                            </div>
                            
                            <div className="mb-3">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                                <textarea
                                    className="w-full border border-gray-300 rounded-md p-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-600"
                                    rows={2}
                                    placeholder="Describe the improvement objective..."
                                    value={obj.description}
                                    onChange={(e) => updateObjective(objIndex, 'description', e.target.value)}
                                    required
                                    disabled={!isContentEditable}
                                />
                            </div>
                            
                            <div className="mb-3">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Target Completion Date *</label>
                                <DateInput
    value={obj.targetCompletionDate}
    onChange={(value) => updateObjective(objIndex, 'targetCompletionDate', value)}
    minDate={minimumSelectableDate}
    maxDate={pipEndDate ?? undefined}
    className="md:w-64 border-gray-300 rounded-md"
    required
    disabled={isDatesDisabled}
    placeholder="dd/mm/yy"
/>
                            </div>

                            {/* Tasks */}
                            <div className="mt-3">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="text-sm font-medium text-gray-700">Tasks</label>
                                    {!isEditMode && (
                                        <button
                                            type="button"
                                            onClick={() => addTask(objIndex)}
                                            className="text-xs text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
                                            disabled={isActionsDisabled}
                                        >
                                            + Add Task
                                        </button>
                                    )}
                                </div>
                                
                                {obj.tasks.map((task, taskIndex) => (
                                    <div key={taskIndex} className="flex gap-2 mb-2">
                                        <input
                                            type="text"
                                            className="flex-1 border border-gray-300 rounded-md p-2 text-sm focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:text-gray-600"
                                            placeholder="Action item"
                                            value={task.actionItem}
                                            onChange={(e) => updateTask(objIndex, taskIndex, 'actionItem', e.target.value)}
                                            disabled={!isContentEditable}
                                        />
                                        <DateInput
    value={task.dueDate}
    onChange={(value) => updateTask(objIndex, taskIndex, 'dueDate', value)}
    minDate={minimumSelectableDate}
    maxDate={obj.targetCompletionDate && pipEndDate
        ? getEarlierDate(parseDisplayDate(obj.targetCompletionDate) ?? pipEndDate, pipEndDate)
        : parseDisplayDate(obj.targetCompletionDate) ?? pipEndDate ?? undefined}
    className="w-36 border-gray-300 rounded-md text-sm"
    disabled={isDatesDisabled}
    placeholder="dd/mm/yy"
/>
                                        {obj.tasks.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeTask(objIndex, taskIndex)}
                                                className="text-red-500 text-sm px-2 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                                disabled={isActionsDisabled}
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Form Actions */}
                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(isEditMode ? `/pip/${pipId}` : '/pip/all')}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={isCreating || isUpdating}
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {(isCreating || isUpdating) ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Create PIP')}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default CreatePipPage;