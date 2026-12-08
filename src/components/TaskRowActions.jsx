import { useState } from 'react';
import api from '../api/client';

const NORMAL_STATUS_OPTIONS = [
  { value: 'TODO', label: 'To Do' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'DONE', label: 'Done' },
];

export default function TaskRowActions({ task, isAdmin, onUpdated, onDeleted, onError }) {
  const [busy, setBusy] = useState(false);

  const handleStatusChange = async (e) => {
    const nextStatus = e.target.value;
    if (nextStatus === task.status) return;

    setBusy(true);
    try {
      const res = await api.patch(`/tasks/${task.id}/status`, { status: nextStatus });
      onUpdated(res.data.data);
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to update task status.');
    } finally {
      setBusy(false);
    }
  };

  const handleCloseOverdue = async () => {
    setBusy(true);
    try {
      const res = await api.post(`/tasks/${task.id}/close`);
      onUpdated(res.data.data);
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to close overdue task.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete task "${task.title}"?`)) return;
    setBusy(true);
    try {
      await api.delete(`/tasks/${task.id}`);
      onDeleted(task.id);
    } catch (err) {
      onError(err.response?.data?.message || 'Failed to delete task.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-end gap-2">
      {task.status === 'OVERDUE' ? (
        isAdmin ? (
          <button
            type="button"
            disabled={busy}
            onClick={handleCloseOverdue}
            className="px-2.5 py-1 text-xs font-medium rounded bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Closing...' : 'Close Task'}
          </button>
        ) : (
          <span className="text-xs text-red-700 font-medium">Admin action required</span>
        )
      ) : task.status === 'CLOSED' ? (
        <span className="text-xs text-slate-500">Closed</span>
      ) : (
        <select
          value={task.status}
          disabled={busy}
          onChange={handleStatusChange}
          aria-label={`Status for ${task.title}`}
          className="px-2 py-1 text-xs border border-slate-300 rounded bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900"
        >
          {NORMAL_STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      {isAdmin && onDeleted && (
        <button
          type="button"
          disabled={busy}
          onClick={handleDelete}
          className="px-2 py-1 text-xs text-slate-500 hover:text-red-700 cursor-pointer"
        >
          Delete
        </button>
      )}
    </div>
  );
}
