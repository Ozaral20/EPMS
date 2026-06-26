import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAddObjectiveToPipMutation, useGetPipByIdQuery } from '../services/pipApi';
import DateInput from '../components/DateInput';
import { isValidDisplayDate, toApiDate, parseDisplayDate } from '../utils/pipDate';

const CreatePipObjectivePage: React.FC = () => {
  const { pipId } = useParams();
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [targetCompletionDate, setTargetCompletionDate] = useState('');
  const [addObjective, { isLoading }] = useAddObjectiveToPipMutation();
  const { data: pip } = useGetPipByIdQuery(Number(pipId));

  const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  };

  const getLaterDate = (first: Date, second: Date) => (
    first.getTime() >= second.getTime() ? first : second
  );

  const pipStartDate = parseDisplayDate(pip?.startDate || '');
  const pipEndDate = parseDisplayDate(pip?.extendedEndDate || pip?.endDate || '');
  const minimumSelectableDate = pipStartDate
    ? getLaterDate(getToday(), pipStartDate)
    : getToday();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidDisplayDate(targetCompletionDate)) {
      alert('Target completion date must be in dd/MM/yy format.');
      return;
    }

    const selectedTargetDate = parseDisplayDate(targetCompletionDate);
    if (!selectedTargetDate) {
      alert('Target completion date is invalid.');
      return;
    }

    if (selectedTargetDate < minimumSelectableDate) {
      alert('Target completion date cannot be in the past or earlier than the PIP start date.');
      return;
    }

    if (pipEndDate && selectedTargetDate > pipEndDate) {
      alert('Target completion date cannot be later than the PIP end date.');
      return;
    }

    try {
      await addObjective({
        pipId: Number(pipId),
        description,
        targetCompletionDate: toApiDate(targetCompletionDate)
      }).unwrap();
      navigate(`/pip/${pipId}`);
    } catch (error) {
      console.error('Failed to add objective:', error);
      alert('Failed to add objective');
    }
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <button onClick={() => navigate(`/pip/${pipId}`)} className="text-blue-600 mb-4">← Back</button>
      <h1 className="text-2xl font-bold mb-4">Add Objective to PIP</h1>
      <p className="text-gray-600 mb-6">PIP: {pip?.title} - {pip?.employeeName}</p>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Description *</label>
          <textarea
            className="w-full border rounded-lg p-2"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Target Completion Date *</label>
          <DateInput
            value={targetCompletionDate}
            onChange={setTargetCompletionDate}
            minDate={minimumSelectableDate}
            maxDate={pipEndDate ?? undefined}
            required
          />
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(`/pip/${pipId}`)} className="px-4 py-2 border rounded">
            Cancel
          </button>
          <button type="submit" disabled={isLoading} className="px-4 py-2 bg-blue-600 text-white rounded">
            {isLoading ? 'Creating...' : 'Add Objective'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePipObjectivePage;
