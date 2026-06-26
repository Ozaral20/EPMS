import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAddTaskToObjectiveMutation, useGetPipByIdQuery } from '../services/pipApi';
import DateInput from '../components/DateInput';
import { isValidDisplayDate, toApiDate, parseDisplayDate } from '../utils/pipDate';

const CreatePipTaskPage: React.FC = () => {
  const { pipId, objectiveId } = useParams();
  const navigate = useNavigate();
  const [actionItem, setActionItem] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [addTask, { isLoading }] = useAddTaskToObjectiveMutation();
  const { data: pip } = useGetPipByIdQuery(Number(pipId));
  
  const objective = pip?.objectives?.find(obj => obj.id === Number(objectiveId));
  const pipStartDate = parseDisplayDate(pip?.startDate || '');
  const pipEndDate = parseDisplayDate(pip?.extendedEndDate || pip?.endDate || '');
  const objectiveEndDate = parseDisplayDate(objective?.targetCompletionDate || '');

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

  const minimumSelectableDate = pipStartDate
    ? getLaterDate(getToday(), pipStartDate)
    : getToday();

  const maximumSelectableDate = objectiveEndDate && pipEndDate
    ? getEarlierDate(objectiveEndDate, pipEndDate)
    : objectiveEndDate ?? pipEndDate ?? undefined;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidDisplayDate(dueDate)) {
      alert('Due date must be in dd/MM/yy format.');
      return;
    }

    const selectedDueDate = parseDisplayDate(dueDate);
    if (!selectedDueDate) {
      alert('Due date is invalid.');
      return;
    }

    if (selectedDueDate < minimumSelectableDate) {
      alert('Due date cannot be in the past or earlier than the PIP start date.');
      return;
    }

    if (objectiveEndDate && selectedDueDate > objectiveEndDate) {
      alert('Due date cannot be later than the objective end date.');
      return;
    }

    if (pipEndDate && selectedDueDate > pipEndDate) {
      alert('Due date cannot be later than the PIP end date.');
      return;
    }

    try {
      await addTask({
        objectiveId: Number(objectiveId),
        actionItem,
        dueDate: toApiDate(dueDate)
      }).unwrap();
      navigate(`/pip/${pipId}`);
    } catch (error) {
      console.error('Failed to add task:', error);
      alert('Failed to add task');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <button onClick={() => navigate(`/pip/${pipId}`)} className="text-blue-600 mb-4">← Back</button>
      <h1 className="text-2xl font-bold mb-4">Add Task</h1>
      <p className="text-gray-600 mb-2">Objective: {objective?.description}</p>
      <p className="text-gray-500 mb-6">PIP: {pip?.title}</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Task Description *</label>
          <textarea
            className="w-full border rounded-lg p-2"
            rows={3}
            value={actionItem}
            onChange={(e) => setActionItem(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Due Date *</label>
          <DateInput
            value={dueDate}
            onChange={setDueDate}
            minDate={minimumSelectableDate}
            maxDate={maximumSelectableDate}
            required
          />
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(`/pip/${pipId}`)} className="px-4 py-2 border rounded">
            Cancel
          </button>
          <button type="submit" disabled={isLoading} className="px-4 py-2 bg-blue-600 text-white rounded">
            {isLoading ? 'Creating...' : 'Add Task'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePipTaskPage;
