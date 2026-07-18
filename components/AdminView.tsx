'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Parser } from 'json2csv';

export default function AdminView({ user }: { user: any }) {
  const [requests, setRequests] = useState<any[]>([]);
  const [officers, setOfficers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchRequests();
    fetchOfficers();
  }, []);

  const fetchRequests = async () => {
    const { data } = await supabase
      .from('service_requests')
      .select('*, categories(name), profiles(full_name), assignments(officer_id)')
      .order('created_at', { ascending: false });
    if (data) setRequests(data);
  };

  const fetchOfficers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('id, full_name')
      .eq('role', 'officer');
    if (data) setOfficers(data);
  };

  const handleAssign = async (requestId: number, officerId: string) => {
    setMessage('');
    if (!officerId) return;

    // 1. Assign or Update Officer Assignment
    const { error: assignError } = await supabase
      .from('assignments')
      .upsert({ request_id: requestId, officer_id: officerId }, { onConflict: 'request_id' });

    if (assignError) {
      setMessage(`Assignment failed: ${assignError.message}`);
      return;
    }

    // 2. Update Request Status to 'In Progress' automatically
    await supabase
      .from('service_requests')
      .update({ status: 'In Progress' })
      .eq('id', requestId);

    setMessage('Task successfully assigned to maintenance officer.');
    fetchRequests();
  };

  // Requirement D9: Export system rows to CSV data structure
  const exportToCSV = () => {
    try {
      const flattenedData = requests.map(req => ({
        ID: req.id,
        Title: req.title,
        Category: req.categories?.name,
        SubmittedBy: req.profiles?.full_name,
        Status: req.status,
        DateCreated: new Date(req.created_at).toLocaleDateString()
      }));

      const parser = new Parser();
      const csv = parser.parse(flattenedData);
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', 'MIVA_Maintenance_Report.csv');
      link.click();
    } catch (err: any) {
      setMessage(`Export failed: ${err.message}`);
    }
  };

  const filteredRequests = requests.filter(req => {
    const matchesSearch = req.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          req.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || req.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Search, Filter, and Export Controls Banner */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-lg shadow-sm border border-gray-100">
        <div className="flex flex-1 gap-4 w-full md:w-auto">
          <input
            type="text"
            placeholder="Search by title or reporter..."
            className="w-full md:w-64 rounded border p-2 text-black focus:outline-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <select
            className="rounded border p-2 text-black bg-white focus:outline-blue-500"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        <button
          onClick={exportToCSV}
          className="w-full md:w-auto bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded transition"
        >
          Export Report (CSV)
        </button>
      </div>

      {message && <p className="text-sm font-medium text-center text-blue-600 bg-blue-50 p-2 rounded">{message}</p>}

      {/* Global Admin Task Management Data Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-100 border-b text-gray-700 font-semibold text-sm">
              <th className="p-4">ID</th>
              <th className="p-4">Complaint / Details</th>
              <th className="p-4">Category</th>
              <th className="p-4">Reporter</th>
              <th className="p-4">Status</th>
              <th className="p-4">Assign Officer</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-4 text-center text-gray-500">No matching service requests found.</td>
              </tr>
            ) : (
              filteredRequests.map((req) => (
                <tr key={req.id} className="hover:bg-gray-50 text-gray-800">
                  <td className="p-4 font-bold">#{req.id}</td>
                  <td className="p-4">
                    <p className="font-semibold text-gray-900">{req.title}</p>
                    <p className="text-xs text-gray-500 truncate max-w-xs">{req.description}</p>
                  </td>
                  <td className="p-4">{req.categories?.name}</td>
                  <td className="p-4">{req.profiles?.full_name}</td>
                  <td className="p-4">
                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${
                      req.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                      req.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                    }`}>
                      {req.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <select
                      className="border rounded p-1 bg-white text-black text-xs focus:outline-blue-500"
                      value={req.assignments?.officer_id || ''}
                      onChange={(e) => handleAssign(req.id, e.target.value)}
                    >
                      <option value="">-- Assign Personnel --</option>
                      {officers.map(off => (
                        <option key={off.id} value={off.id}>{off.full_name}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}