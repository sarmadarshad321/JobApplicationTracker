import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  Search, 
  Plus, 
  MapPin, 
  Calendar, 
  DollarSign, 
  ExternalLink, 
  Edit3, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  Briefcase
} from 'lucide-react';
import { JobCardSkeleton } from '../components/Skeleton';
import DeleteModal from '../components/DeleteModal';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['Applied', 'Interview', 'Offer', 'Rejected'];

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter, search, sort, and pagination state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalJobs, setTotalJobs] = useState(0);

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch jobs whenever search, statusFilter, sortBy, or page changes
  useEffect(() => {
    fetchJobs();
  }, [page, statusFilter, sortBy]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1); // reset to page 1 on new search
      fetchJobs();
    }, 350);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10,
        sort: sortBy
      };

      if (searchTerm.trim()) {
        params.search = searchTerm.trim();
      }

      if (statusFilter !== 'All') {
        params.status = statusFilter;
      }

      const { data } = await api.get('/jobs', { params });
      setJobs(data.jobs);
      setTotalPages(data.totalPages);
      setTotalJobs(data.totalJobs);
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  // Quick status change dropdown directly on the card
  const handleStatusChange = async (jobId, newStatus) => {
    try {
      const { data } = await api.put(`/jobs/${jobId}`, { status: newStatus });
      // Update local state without full reload
      setJobs((prev) =>
        prev.map((job) => (job._id === jobId ? { ...job, status: data.status } : job))
      );
      toast.success(`Status updated to ${newStatus}`);
    } catch (error) {
      console.error('Status update failed:', error);
      toast.error('Failed to update status');
    }
  };

  // Open delete modal
  const openDeleteModal = (job) => {
    setJobToDelete(job);
    setDeleteModalOpen(true);
  };

  // Confirm delete
  const handleDeleteConfirm = async () => {
    if (!jobToDelete) return;

    try {
      setIsDeleting(true);
      await api.delete(`/jobs/${jobToDelete._id}`);
      toast.success('Application deleted successfully');
      setDeleteModalOpen(false);
      setJobToDelete(null);

      // Refresh list or decrement page if last item on page deleted
      if (jobs.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        fetchJobs();
      }
    } catch (error) {
      console.error('Delete failed:', error);
      toast.error('Failed to delete job application');
    } finally {
      setIsDeleting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Interview':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Offer':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6 animate-fade-in">
      {/* Top Header & Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 tracking-tight">
            Job Applications
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            {totalJobs} {totalJobs === 1 ? 'application' : 'applications'} in your pipeline
          </p>
        </div>
        <Link
          to="/jobs/new"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all shrink-0 cursor-pointer w-full sm:w-auto touch-target"
        >
          <Plus className="w-4 h-4" />
          <span>New Application</span>
        </Link>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="bg-white p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-slate-100 shadow-sm flex flex-col gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by company or position..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
          />
        </div>

        {/* Status & Sort Filters — row on all sizes */}
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="All">All Statuses</option>
            <option value="Applied">Applied</option>
            <option value="Interview">Interview</option>
            <option value="Offer">Offer</option>
            <option value="Rejected">Rejected</option>
          </select>

          {/* Sort Dropdown */}
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="company_asc">Company (A-Z)</option>
            <option value="company_desc">Company (Z-A)</option>
          </select>
        </div>
      </div>

      {/* Job Cards / Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-xl sm:rounded-2xl border border-slate-100 shadow-sm p-8 sm:p-12 text-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
            <Briefcase className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-800">No applications found</h3>
          <p className="text-slate-500 text-sm max-w-sm mx-auto mt-1 mb-6">
            {searchTerm || statusFilter !== 'All'
              ? 'Try adjusting your search criteria or filter to see more applications.'
              : 'Start your tracking journey by adding your first job application.'}
          </p>
          <Link
            to="/jobs/new"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Application</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {jobs.map((job) => (
            <div
              key={job._id}
              className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                {/* Header: Company & Quick Status Dropdown */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-slate-900 truncate">
                      {job.company}
                    </h2>
                    <p className="text-sm font-semibold text-indigo-600 truncate">
                      {job.position}
                    </p>
                  </div>

                  {/* Status Dropdown with Colored Badge Styling */}
                  <div className="shrink-0">
                    <select
                      value={job.status}
                      onChange={(e) => handleStatusChange(job._id, e.target.value)}
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-offset-1 focus:ring-indigo-500 transition-colors ${getStatusColor(
                        job.status
                      )}`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="bg-white text-slate-800">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Metadata Pills: Location, Salary, Date */}
                <div className="flex flex-wrap items-center gap-y-1.5 gap-x-4 text-xs text-slate-500 my-3">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{job.location || 'Remote'}</span>
                  </div>
                  {job.salary && (
                    <div className="flex items-center gap-1 font-medium text-emerald-600">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{job.salary}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{new Date(job.appliedDate).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Notes snippet */}
                {job.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl line-clamp-2 my-2 italic">
                    "{job.notes}"
                  </p>
                )}
              </div>

              {/* Card Footer: Links and Actions */}
              <div className="pt-3 mt-2 border-t border-slate-50 flex items-center justify-between">
                <div>
                  {job.jobLink ? (
                    <a
                      href={job.jobLink.startsWith('http') ? job.jobLink : `https://${job.jobLink}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
                    >
                      <span>Posting Link</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-400">No link</span>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Link
                    to={`/jobs/edit/${job._id}`}
                    className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                    title="Edit Application"
                  >
                    <Edit3 className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => openDeleteModal(job)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Application"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-slate-100 shadow-xs flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500">
            Page <span className="font-semibold text-slate-800">{page}</span>
            <span className="hidden xs:inline"> of <span className="font-semibold text-slate-800">{totalPages}</span></span>
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
              disabled={page === 1}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors touch-target flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors touch-target flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        isDeleting={isDeleting}
        title="Delete Application"
        message={`Are you sure you want to delete your application for "${jobToDelete?.position}" at "${jobToDelete?.company}"? This action cannot be reversed.`}
      />
    </div>
  );
};

export default JobsPage;
