'use client';

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 text-black flex flex-col justify-between">
      {/* Top Header */}
      <header className="bg-white border-b border-gray-100 px-6 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">MIVA Open University</h1>
            <p className="text-xs text-gray-500">Continuous Assessment - Campus Infrastructure Management</p>
          </div>
          <Link 
            href="/login" 
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition"
          >
            Access Portal
          </Link>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-4xl w-full text-center space-y-8">
          <div className="space-y-4">
            <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-xs font-bold text-blue-700 uppercase tracking-wider">
              Centralized Maintenance & Facilities System
            </span>
            <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
              Report Campus Faults, <br />
              <span className="text-blue-600">Track Resolutions Speedily.</span>
            </h2>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
              A digital platform for students, staff, and maintenance officers to seamlessly log infrastructure defects, manage field operations, and maintain campus quality.
            </p>
          </div>

          {/* Role Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 text-left">
            {/* Student Card */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3">
              <div className="h-10 w-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center font-bold">
                🎓
              </div>
              <h3 className="font-bold text-lg text-gray-800">Students & Staff</h3>
              <p className="text-sm text-gray-500">
                Log facility faults instantly, attach photos of structural damage, and track processing states in real-time.
              </p>
            </div>

            {/* Officer Card */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3">
              <div className="h-10 w-10 bg-amber-50 text-amber-600 rounded-lg flex items-center justify-center font-bold">
                🛠️
              </div>
              <h3 className="font-bold text-lg text-gray-800">Maintenance Personnel</h3>
              <p className="text-sm text-gray-500">
                Access allocated repair requests, monitor assignment logs, and submit completion updates seamlessly.
              </p>
            </div>

            {/* Admin Card */}
            <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm space-y-3">
              <div className="h-10 w-10 bg-purple-50 text-purple-600 rounded-lg flex items-center justify-center font-bold">
                💼
              </div>
              <h3 className="font-bold text-lg text-gray-800">Administrators</h3>
              <p className="text-sm text-gray-500">
                Oversee campus operations, distribute assignment workloads, compile history updates, and export analytics.
              </p>
            </div>
          </div>

          {/* Primary Action Button */}
          <div className="pt-4">
            <Link 
              href="/login" 
              className="inline-block rounded-lg bg-gray-900 px-8 py-3.5 text-base font-bold text-white hover:bg-gray-800 shadow-md hover:shadow-lg transition-all"
            >
              Get Started →
            </Link>
          </div>
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="bg-white border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        <p>© {new Date().getFullYear()} MIVA Open University. Developed by LoudImpact Solutions.</p>
      </footer>
    </div>
  );
}