import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Briefcase,
  ArrowRight,
  CheckCircle2,
  Kanban,
  Calendar,
  BarChart3,
  Clock,
  Zap,
  Menu,
  X
} from 'lucide-react';

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If already authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/40">
      {/* Header/Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-md">
                <Briefcase className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <span className="font-bold text-slate-900 text-lg sm:text-xl tracking-tight hidden sm:inline">JobTrack</span>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                How It Works
              </a>
            </nav>

            {/* Right Side Buttons */}
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="hidden sm:inline-flex px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 sm:px-5 sm:py-2.5 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Get Started
              </Link>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-slate-600 hover:text-slate-900"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-slate-100 py-4 space-y-3">
              <a
                href="#features"
                className="block text-sm font-medium text-slate-600 hover:text-slate-900 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                Features
              </a>
              <a
                href="#how-it-works"
                className="block text-sm font-medium text-slate-600 hover:text-slate-900 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                How It Works
              </a>
              <Link
                to="/login"
                className="block text-sm font-medium text-slate-700 border border-slate-200 rounded-lg p-2 text-center hover:bg-slate-50 transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                Sign In
              </Link>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-32">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-100/50 border border-indigo-200 rounded-full mb-6">
            <Zap className="w-4 h-4 text-indigo-600" />
            <span className="text-xs sm:text-sm font-medium text-indigo-700">Free job tracking for everyone</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight mb-6">
            Track Every Application.
            <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Land Your Dream Job.
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto mb-8">
            Organize your job search, track interview progress, and manage your entire pipeline in one beautiful dashboard. Free to use, no credit card required.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 sm:mb-16">
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all"
            >
              <span>Get Started Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 border border-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              <span>Sign In</span>
            </Link>
          </div>

          <div className="inline-flex flex-col sm:flex-row gap-4 sm:gap-8 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Free Forever</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>No Credit Card</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>All Features Included</span>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">500+</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">Applications Tracked</p>
          </div>
          <div className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">3x</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">Interview Rate</p>
          </div>
          <div className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">100%</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">Free to Use</p>
          </div>
          <div className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-sm text-center">
            <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">∞</p>
            <p className="text-xs sm:text-sm text-slate-600 mt-2">Views & Reports</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            Everything you need to manage your job search
          </h2>
          <p className="text-lg text-slate-600">Powerful tools to track, organize, and optimize your pipeline</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Application Tracking */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all">
            <div className="w-12 h-12 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Application Tracking</h3>
            <p className="text-slate-600 text-sm">
              Log every job you apply to with company details, positions, links, and application dates. Keep everything in sync.
            </p>
          </div>

          {/* Kanban Board */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all">
            <div className="w-12 h-12 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
              <Kanban className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Kanban Board</h3>
            <p className="text-slate-600 text-sm">
              Visualize your entire pipeline with an intuitive drag-and-drop Kanban view. Move applications through stages effortlessly.
            </p>
          </div>

          {/* Interview Calendar */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all">
            <div className="w-12 h-12 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Interview Calendar</h3>
            <p className="text-slate-600 text-sm">
              Never miss an interview. Schedule and view all your upcoming interviews in a beautiful calendar interface.
            </p>
          </div>

          {/* Analytics Dashboard */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all">
            <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Analytics Dashboard</h3>
            <p className="text-slate-600 text-sm">
              Track your success rate, interview conversion, and monthly trends with detailed charts and statistics.
            </p>
          </div>

          {/* Activity Log */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all">
            <div className="w-12 h-12 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center mb-4">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Activity Log</h3>
            <p className="text-slate-600 text-sm">
              Full history of every action on your applications. See when you applied, updated status, or added notes.
            </p>
          </div>

          {/* Status Management */}
          <div className="bg-white rounded-xl sm:rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all">
            <div className="w-12 h-12 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Status Management</h3>
            <p className="text-slate-600 text-sm">
              Categorize applications from Applied to Interview, Offer, or Rejected. Track every stage of your process.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3">
            Get started in minutes
          </h2>
          <p className="text-lg text-slate-600">Simple, intuitive setup process</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Step 1 */}
          <div className="relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-lg mb-4 shadow-lg">
                1
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Create Your Free Account</h3>
              <p className="text-slate-600">
                Sign up with your email. No credit card required, instant setup.
              </p>
            </div>
            {/* Connecting line (desktop only) */}
            <div className="hidden md:block absolute top-6 left-1/2 w-full h-1 bg-gradient-to-r from-indigo-200 to-transparent -ml-1/2 mt-6" />
          </div>

          {/* Step 2 */}
          <div className="relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-lg mb-4 shadow-lg">
                2
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Add Your Job Applications</h3>
              <p className="text-slate-600">
                Log your applications with company names, positions, and links.
              </p>
            </div>
            {/* Connecting line (desktop only) */}
            <div className="hidden md:block absolute top-6 left-1/2 w-full h-1 bg-gradient-to-r from-indigo-200 to-transparent -ml-1/2 mt-6" />
          </div>

          {/* Step 3 */}
          <div className="relative">
            <div className="flex flex-col items-center text-center">
              <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-lg mb-4 shadow-lg">
                3
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Track & Land Interviews</h3>
              <p className="text-slate-600">
                Update statuses, schedule interviews, and watch your success rate grow.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl sm:rounded-3xl p-8 sm:p-12 lg:p-16 text-center shadow-xl">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to organize your job search?
          </h2>
          <p className="text-lg text-indigo-100 mb-8">
            Join others who are tracking and landing their dream jobs with JobTrack.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white hover:bg-slate-50 text-indigo-600 font-bold text-lg rounded-lg shadow-lg hover:shadow-xl transition-all"
          >
            <span>Create Free Account</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 mt-16 sm:mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="text-center sm:text-left">
              <div className="flex items-center gap-2 justify-center sm:justify-start mb-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                  <Briefcase className="w-5 h-5" />
                </div>
                <span className="font-bold text-slate-900">JobTrack</span>
              </div>
              <p className="text-sm text-slate-600">
                Track your job applications and land your dream job.
              </p>
            </div>
            <p className="text-xs sm:text-sm text-slate-500">
              © 2024 JobTrack. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
