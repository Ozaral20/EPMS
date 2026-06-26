// features/pip/CreatePipModal.tsx
import React, { useState } from 'react';
import { useCreatePipMutation, useGetEmployeesForPipQuery } from '../../services/pipApi';
import type { PipCreateRequest, PipObjective, PipTask, EmployeePerformance } from './pipTypes';
import DateInput from '../../components/DateInput';
import { isValidDisplayDate, toApiDate } from '../../utils/pipDate';

interface CreatePipModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const CreatePipModal: React.FC<CreatePipModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const { data: employees, isLoading: loadingEmployees } = useGetEmployeesForPipQuery();
    const [createPip, { isLoading }] = useCreatePipMutation();

    const [selectedEmployee, setSelectedEmployee] = useState<EmployeePerformance | null>(null);
    const [title, setTitle] = useState('');
    const [reason, setReason] = useState('');
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [objectives, setObjectives] = useState<PipObjective[]>([
        { description: '', targetCompletionDate: '', orderIndex: 0, tasks: [{ actionItem: '', dueDate: '' }] }
    ]);

    if (!isOpen) return null;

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

    const handleDateChange = (
        setter: React.Dispatch<React.SetStateAction<string>>,
        value: string
    ) => {
        setter(value);
    };

    const validateDates = () => {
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

        const invalidDate = allDates.find(
            ({ value }) => value && !isValidDisplayDate(value)
        );

        if (invalidDate) {
            alert(`${invalidDate.label} must be in dd/mm/yy format.`);
            return false;
        }

        return true;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedEmployee) return;
        if (!validateDates()) return;

        const request: PipCreateRequest = {
            employeeId: selectedEmployee.employeeId,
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
                    })),
            })).filter(obj => obj.description.trim() !== '')
        };

        try {
            await createPip(request).unwrap();
            onSuccess();
            onClose();
            // Reset form
            setSelectedEmployee(null);
            setTitle('');
            setReason('');
            setStartDate('');
            setEndDate('');
            setObjectives([{ description: '', targetCompletionDate: '', orderIndex: 0, tasks: [{ actionItem: '', dueDate: '' }] }]);
        } catch (error) {
            console.error('Failed to create PIP:', error);
        }
    };

    const getPerformanceBadge = (score: number | null | undefined, level: string | null | undefined) => {
        if (!score && !level) return <span className="text-gray-400">No data</span>;
        let color = 'bg-gray-100 text-gray-700';
        if (level === 'Outstanding') color = 'bg-green-100 text-green-700';
        else if (level === 'Good') color = 'bg-blue-100 text-blue-700';
        else if (level === 'Meet Requirement') color = 'bg-yellow-100 text-yellow-700';
        else if (level === 'Needs Improvement') color = 'bg-orange-100 text-orange-700';
        else if (level === 'Unsatisfactory') color = 'bg-red-100 text-red-700';
        
        return <span className={`px-2 py-0.5 rounded-full text-xs ${color}`}>{level || `${score}%`}</span>;
    };

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" onClick={onClose}></div>

                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
                    <form onSubmit={handleSubmit}>
                        <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                            <div className="sm:flex sm:items-start">
                                <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                                    <h3 className="text-lg leading-6 font-medium text-gray-900">Create Performance Improvement Plan</h3>
                                    
                                    {/* Employee Selection */}
                                    <div className="mt-4">
                                        <label className="block text-sm font-medium text-gray-700">Employee *</label>
                                        <select
                                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                            value={selectedEmployee?.employeeId || ''}
                                            onChange={(event) => {
                                                const emp = employees?.find((employee) => employee.employeeId === Number(event.target.value));
                                                setSelectedEmployee(emp || null);
                                            }}
                                            required
                                        >
                                            <option value="">Select Employee</option>
                                            {employees?.map(emp => (
                                                <option key={emp.employeeId} value={emp.employeeId}>
                                                    {emp.employeeName} ({emp.employeeStaffNo}) - {emp.position || 'No Position'}
                                                </option>
                                            ))}
                                        </select>
                                        
                                        {/* Performance Summary */}
                                        {selectedEmployee && (
                                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                                <p className="text-sm font-medium text-gray-700 mb-2">Performance Summary</p>
                                                <div className="grid grid-cols-3 gap-2 text-xs">
                                                    <div>
                                                        <span className="text-gray-500">KPI:</span>{' '}
                                                        {getPerformanceBadge(selectedEmployee.latestKpiScore, selectedEmployee.kpiPerformanceLevel)}
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Appraisal:</span>{' '}
                                                        {getPerformanceBadge(selectedEmployee.latestAppraisalScore, selectedEmployee.appraisalPerformanceLevel)}
                                                    </div>
                                                    <div>
                                                        <span className="text-gray-500">Feedback:</span>{' '}
                                                        <span className="px-2 py-0.5 rounded-full text-xs bg-gray-100">{selectedEmployee.feedbackCount || 0} items</span>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    
                                    {/* PIP Details */}
                                    <div className="mt-4 grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">PIP Title *</label>
                                            <input
                                                type="text"
                                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                                value={title}
                                                onChange={(e) => setTitle(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Reason *</label>
                                            <input
                                                type="text"
                                                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                                                value={reason}
                                                onChange={(e) => setReason(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Start Date *</label>
                                            <div className="mt-1">
                                                <DateInput
                                                    value={startDate}
                                                    onChange={(value) => handleDateChange(setStartDate, value)}
                                                    className="border-gray-300 rounded-md shadow-sm"
                                                    required
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">End Date *</label>
                                            <div className="mt-1">
                                                <DateInput
                                                    value={endDate}
                                                    onChange={(value) => handleDateChange(setEndDate, value)}
                                                    className="border-gray-300 rounded-md shadow-sm"
                                                    required
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    
                                    {/* Objectives */}
                                    <div className="mt-4">
                                        <div className="flex justify-between items-center">
                                            <label className="block text-sm font-medium text-gray-700">Improvement Objectives</label>
                                            <button type="button" onClick={addObjective} className="text-sm text-blue-600 hover:text-blue-800">
                                                + Add Objective
                                            </button>
                                        </div>
                                        
                                        {objectives.map((obj, objIndex) => (
                                            <div key={objIndex} className="mt-3 p-3 border border-gray-200 rounded-lg">
                                                <div className="flex justify-between">
                                                    <span className="text-sm font-medium">Objective {objIndex + 1}</span>
                                                    {objectives.length > 1 && (
                                                        <button type="button" onClick={() => removeObjective(objIndex)} className="text-red-500 text-xs">
                                                            Remove
                                                        </button>
                                                    )}
                                                </div>
                                                <textarea
                                                    className="mt-2 block w-full border border-gray-300 rounded-md shadow-sm p-2 text-sm"
                                                    rows={2}
                                                    placeholder="Describe the improvement objective..."
                                                    value={obj.description}
                                                    onChange={(e) => updateObjective(objIndex, 'description', e.target.value)}
                                                    required
                                                />
                                                <div className="mt-2">
                                                    <label className="block text-xs text-gray-500">Target Completion Date</label>
                                                    <div className="mt-1">
                                                        <DateInput
                                                            value={obj.targetCompletionDate}
                                                            onChange={(value) => updateObjective(objIndex, 'targetCompletionDate', value)}
                                                            className="border-gray-300 rounded-md shadow-sm p-1.5 text-sm"
                                                            required
                                                        />
                                                    </div>
                                                </div>
                                                
                                                {/* Tasks */}
                                                <div className="mt-3">
                                                    <div className="flex justify-between items-center">
                                                        <label className="text-xs text-gray-500">Tasks</label>
                                                        <button type="button" onClick={() => addTask(objIndex)} className="text-xs text-blue-600">
                                                            + Add Task
                                                        </button>
                                                    </div>
                                                    {obj.tasks.map((task, taskIndex) => (
                                                        <div key={taskIndex} className="flex gap-2 mt-2">
                                                            <input
                                                                type="text"
                                                                className="flex-1 border border-gray-300 rounded-md shadow-sm p-1.5 text-sm"
                                                                placeholder="Action item"
                                                                value={task.actionItem}
                                                                onChange={(e) => updateTask(objIndex, taskIndex, 'actionItem', e.target.value)}
                                                            />
                                                            <DateInput
                                                                value={task.dueDate}
                                                                onChange={(value) => updateTask(objIndex, taskIndex, 'dueDate', value)}
                                                                className="w-32 border-gray-300 rounded-md shadow-sm p-1.5 text-sm"
                                                            />
                                                            {obj.tasks.length > 1 && (
                                                                <button type="button" onClick={() => removeTask(objIndex, taskIndex)} className="text-red-500 text-xs px-2">
                                                                    ✕
                                                                </button>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                            <button
                                type="submit"
                                disabled={isLoading || loadingEmployees}
                                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                            >
                                {isLoading ? 'Creating...' : 'Create PIP'}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreatePipModal;
