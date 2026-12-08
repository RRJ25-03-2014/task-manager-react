import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import TaskRowActions from '../components/TaskRowActions';
import { useAuth } from '../hooks/useAuth';

export default function TasksPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [tasks, setTasks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  const loadTasks = async () => {
    try {
      const params = statusFilter ? { status: statusFilter } : {};
      const res = await api.get('/tasks', { params });
      setTasks(res.data.data || []);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const params = statusFilter ? { status: statusFilter } : {};
    api
      .get('/tasks', { params })
      .then((res) => {
        if (!active) return;
        setTasks(res.data.data || []);
        setError('');
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load tasks.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleSyncOverdue = async () => {
    setSyncing(true);
    setError('');
    try {
      await api.post('/tasks/sync-overdue');
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Overdue sync failed.');
    } finally {
      setSyncing(false);
    }
  };

  const handleTaskUpdated = (updatedTask) => {
    setError('');
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  const handleTaskDeleted = (taskId) => {
    setError('');
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">
            {isAdmin ? 'All Tasks' : 'My Assigned Tasks'}
          </h1>
          <p className="text-sm text-slate-500">
            {isAdmin
              ? 'Monitor tasks across all projects and close overdue items.'
              : 'Update status for tasks assigned to your account.'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="OVERDUE">Overdue</option>
            <option value="DONE">Done</option>
            <option value="CLOSED">Closed</option>
          </select>

          {isAdmin && (
            <>
              <button
                type="button"
                disabled={syncing}
                onClick={handleSyncOverdue}
                className="px-3 py-2 text-sm font-medium bg-white border border-slate-300 text-slate-700 rounded-md hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
              >
                {syncing ? 'Checking...' : 'Check Overdue'}
              </button>
              <Link
                to="/tasks/new"
                className="px-3 py-2 text-sm font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800"
              >
                Create Task
              </Link>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="px-3 py-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
          Loading tasks...
        </div>
      ) : tasks.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-sm text-slate-500">
          No tasks found.
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
                  <th className="py-3 px-4">Task</th>
                  <th className="py-3 px-4">Project</th>
                  {isAdmin && <th className="py-3 px-4">Assignee</th>}
                  <th className="py-3 px-4">Priority</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {tasks.map((task) => (
                  <tr key={task.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 max-w-xs">
                      <div className="font-medium text-slate-900">{task.title}</div>
                      {task.description && (
                        <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                          {task.description}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {task.project ? (
                        <Link
                          to={`/projects/${task.project.id}`}
                          className="text-slate-700 hover:text-slate-900 hover:underline"
                        >
                          {task.project.name}
                        </Link>
                      ) : (
                        '-'
                      )}
                    </td>
                    {isAdmin && (
                      <td className="py-3.5 px-4 text-slate-700">
                        {task.assignee ? task.assignee.name : 'Unassigned'}
                      </td>
                    )}
                    <td className="py-3.5 px-4">
                      <PriorityBadge priority={task.priority} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 whitespace-nowrap">
                      {task.due_date}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={task.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <TaskRowActions
                        task={task}
                        isAdmin={isAdmin}
                        onUpdated={handleTaskUpdated}
                        onDeleted={isAdmin ? handleTaskDeleted : null}
                        onError={setError}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
