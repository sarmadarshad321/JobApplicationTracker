import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  Plus,
  ArrowRight,
  MapPin,
  Download
} from 'lucide-react';

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { StatCardSkeleton, ChartSkeleton } from '../components/Skeleton';
import toast from 'react-hot-toast';

// Status color tokens matching SaaS palette
const STATUS_COLORS = {
  Applied: '#3b82f6',    // Blue
  Interview: '#f59e0b',  // Amber
  Offer: '#10b981',      // Emerald
  Rejected: '#ef4444'    // Rose
};

const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [monthlyData, setMonthlyData] = useState([]);
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, jobsRes] = await Promise.all([
        api.get('/jobs/stats'),
        api.get('/jobs?limit=5&sort=newest')
      ]);

      setStats(statsRes.data.stats);
      setMonthlyData(statsRes.data.monthlyApplications);
      setRecentJobs(jobsRes.data.jobs);
    } catch (error) {
      console.error('Failed to load dashboard metrics:', error);
      toast.error('Failed to load dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  // Download CSV report
  const downloadCsv = async () => {
    try {
      toast.loading('Generating CSV...');
      const response = await api.get('/report/csv', { responseType: 'blob' });
      toast.dismiss();
      const blob = new Blob([response.data], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'job-applications.csv';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('CSV downloaded!');
    } catch (err) {
      toast.dismiss();
      toast.error('Could not generate CSV');
    }
  };

  // Download PDF report of applications
  const downloadPdf = async () => {
    try {
      toast.loading('Generating PDF...');
      const response = await api.get('/report/pdf', { responseType: 'blob' });
      toast.dismiss();
      // Create a blob URL and trigger browser download
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'job-report.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('PDF downloaded!');
    } catch (err) {
      toast.dismiss();
      toast.error('Could not generate PDF');
    }
  };

  // Prepare data for donut chart
  const donutData = stats
    ? [
        { name: 'Applied', value: stats.applied || 0, color: STATUS_COLORS.Applied },
        { name: 'Interview', value: stats.interview || 0, color: STATUS_COLORS.Interview },
        { name: 'Offer', value: stats.offer || 0, color: STATUS_COLORS.Offer },
        { name: 'Rejected', value: stats.rejected || 0, color: STATUS_COLORS.Rejected },
      ].filter((item) => item.value > 0)
    : [];

  const getStatusBadge = (status) => {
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
    <div className="space-y-6 sm:space-y-8 animate-fade-in dark:text-slate-100">
      {/* Top Welcome & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Track your pipeline metrics and job hunting momentum.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/jobs/new"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all shrink-0 cursor-pointer w-full sm:w-auto touch-target"
          >
            <Plus className="w-4 h-4" />
            <span>Add Application</span>
          </Link>
          <button
            onClick={downloadCsv}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all shrink-0 cursor-pointer touch-target"
            title="Export to CSV"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">CSV</span>
          </button>
          <button
            onClick={downloadPdf}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-all shrink-0 cursor-pointer touch-target"
            title="Export to PDF"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        {loading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            {/* Total Applications */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-semibold text-slate-500 uppercase tracking-wider leading-tight">
                    Total Applied
                  </p>
                  <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                    {stats?.total || 0}
                  </p>
                </div>
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Briefcase className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
              </div>
            </div>

            {/* Interviews */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-semibold text-amber-600 uppercase tracking-wider leading-tight">
                    Interviews
                  </p>
                  <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                    {stats?.interview || 0}
                  </p>
                </div>
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Calendar className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
              </div>
            </div>

            {/* Offers */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-semibold text-emerald-600 uppercase tracking-wider leading-tight">
                    Offers
                  </p>
                  <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                    {stats?.offer || 0}
                  </p>
                </div>
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
              </div>
            </div>

            {/* Rejected */}
            <div className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start sm:items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[10px] sm:text-xs font-semibold text-rose-600 uppercase tracking-wider leading-tight">
                    Rejections
                  </p>
                  <p className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
                    {stats?.rejected || 0}
                  </p>
                </div>
                <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-lg sm:rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                  <XCircle className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Visual Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6">
        {/* Donut Chart: Status Breakdown */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Application Status</h2>
            <span className="text-xs font-medium text-slate-400">Current Pipeline</span>
          </div>

          {loading ? (
            <ChartSkeleton />
          ) : donutData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 sm:py-10">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <Clock className="w-6 h-6" />
              </div>
              <p className="text-sm font-medium text-slate-600">No applications added yet</p>
              <p className="text-xs text-slate-400 mt-1">Add your first job to see status breakdown</p>
            </div>
          ) : (
            <div className="h-56 sm:h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={donutData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {donutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '0.8rem'
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar Chart: Applications per month */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Monthly Applications</h2>
            </div>
            <span className="text-xs font-medium text-slate-400">Past 6 Months</span>
          </div>

          {loading ? (
            <ChartSkeleton />
          ) : (
            <div className="h-56 sm:h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 10, right: 5, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" tickLine={false} axisLine={{ stroke: '#e2e8f0' }} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#64748b' }} width={30} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#ffffff',
                      borderRadius: '0.75rem',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      fontSize: '0.8rem'
                    }}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="applications" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Applications — Table on desktop, Cards on mobile */}
      <div className="bg-white dark:bg-slate-800 rounded-xl sm:rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 sm:p-6">
        <div className="flex items-center justify-between mb-4 sm:mb-5">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">Recent Applications</h2>
          <Link
            to="/jobs"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 group"
          >
            <span>View All</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {recentJobs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm text-slate-500">No applications tracked yet.</p>
            <Link
              to="/jobs/new"
              className="inline-block mt-3 text-sm font-semibold text-indigo-600 hover:underline"
            >
              Add your first job application
            </Link>
          </div>
        ) : (
          <>
            {/* Desktop Table (hidden on mobile) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold uppercase text-slate-400">
                    <th className="pb-3 px-3">Company</th>
                    <th className="pb-3 px-3">Position</th>
                    <th className="pb-3 px-3">Location</th>
                    <th className="pb-3 px-3">Status</th>
                    <th className="pb-3 px-3 text-right">Applied Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentJobs.map((job) => (
                    <tr key={job._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-semibold text-slate-800">
                        {job.company}
                      </td>
                      <td className="py-3 px-3 text-slate-600">{job.position}</td>
                      <td className="py-3 px-3 text-slate-500">{job.location || 'Remote'}</td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(job.status)}`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right text-slate-500 text-xs">
                        {new Date(job.appliedDate).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards (hidden on desktop) */}
            <div className="sm:hidden space-y-3">
              {recentJobs.map((job) => (
                <div key={job._id} className="bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">{job.company}</p>
                      <p className="text-xs text-indigo-600 font-semibold truncate">{job.position}</p>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border shrink-0 ${getStatusBadge(job.status)}`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {job.location || 'Remote'}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(job.appliedDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
