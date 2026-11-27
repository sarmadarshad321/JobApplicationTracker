import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { Clock, Briefcase } from 'lucide-react';

const statusColumns = ['Applied', 'Interview', 'Offer', 'Rejected'];

const KanbanPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draggedJob, setDraggedJob] = useState(null);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await api.get('/jobs?limit=1000');
      setJobs(res.data.jobs);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e, job) => {
    setDraggedJob(job);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = async (e, newStatus) => {
    e.preventDefault();
    if (!draggedJob || draggedJob.status === newStatus) {
      setDraggedJob(null);
      return;
    }

    const oldStatus = draggedJob.status;
    // Optimistic update
    setJobs((prevJobs) =>
      prevJobs.map((j) =>
        j._id === draggedJob._id ? { ...j, status: newStatus } : j
      )
    );

    try {
      await api.put(`/jobs/${draggedJob._id}`, { status: newStatus });
      toast.success(`Moved to ${newStatus}`);
    } catch (error) {
      // Rollback on error
      setJobs((prevJobs) =>
        prevJobs.map((j) =>
          j._id === draggedJob._id ? { ...j, status: oldStatus } : j
        )
      );
      toast.error('Failed to update status');
    }
    setDraggedJob(null);
  };

  const getColumnJobs = (status) => jobs.filter((j) => j.status === status);

  const getColumnColor = (status) => {
    switch (status) {
      case 'Applied':
        return 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800';
      case 'Interview':
        return 'bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800';
      case 'Offer':
        return 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800';
      case 'Rejected':
        return 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800';
      default:
        return 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Kanban Board
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
          Drag and drop to change application status
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statusColumns.map((status) => {
          const columnJobs = getColumnJobs(status);
          return (
            <div
              key={status}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, status)}
              className={`rounded-xl border-2 border-dashed p-4 min-h-[500px] transition-all ${getColumnColor(status)}`}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-slate-900 dark:text-white text-lg">{status}</h2>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 rounded-full px-2.5 py-0.5">
                  {columnJobs.length}
                </span>
              </div>

              <div className="space-y-3">
                {columnJobs.length === 0 ? (
                  <div className="text-center py-8 text-slate-400 dark:text-slate-500">
                    <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-xs">No applications</p>
                  </div>
                ) : (
                  columnJobs.map((job) => (
                    <div
                      key={job._id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, job)}
                      className="bg-white dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all cursor-move"
                    >
                      <h3 className="font-bold text-slate-900 dark:text-white text-sm truncate">
                        {job.company}
                      </h3>
                      <p className="text-xs text-indigo-600 dark:text-indigo-400 font-semibold truncate mt-1">
                        {job.position}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <Briefcase className="w-3 h-3" />
                        <span>{job.location || 'Remote'}</span>
                      </div>
                      {job.priority && (
                        <span
                          className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                            job.priority === 'High'
                              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'
                              : job.priority === 'Medium'
                              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                              : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          }`}
                        >
                          {job.priority}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default KanbanPage;
