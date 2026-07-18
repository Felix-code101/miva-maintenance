'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function OfficerView({ user }: { user: any }) {
  const [tasks, setTasks] = useState<any[]>([]);

  useEffect(() => {
    fetchMyTasks();
  }, []);

  const fetchMyTasks = async () => {
    const { data } = await supabase
      .from('assignments')
      .select('*, service_requests(*, categories(name))')
      .eq('officer_id', user.id);
    if (data) setTasks(data);
  };

  const updateStatus = async (requestId: number, currentStatus: string) => {
    const nextStatus = currentStatus === 'In Progress' ? 'Completed' : 'In Progress';
    
    const { error } = await supabase
      .from('service_requests')
      .update({ status: nextStatus })
      .eq('id', requestId);

    if (!error) {
      // Create an audit trail log entry
      await supabase.from('status_logs').insert([{
        request_id: requestId,
        changed_by: user.id,
        old_status: currentStatus,
        new_status: nextStatus,
        notes: 'Status updated by assigned maintenance officer.'
      }]);
      fetchMyTasks();
    }
  };

  return (
    <div className="rounded-lg bg-white p-6 shadow-sm border">
      <h3 className="text-lg font-bold mb-4 text-gray-800">My Assigned Tasks</h3>
      <div className="space-y-4">
        {tasks.length === 0 ? (
          <p className="text-gray-500 text-sm">No tasks assigned to you yet.</p>
        ) : (
          tasks.map((t) => (
            <div key={t.id} className="p-4 border rounded bg-gray-50 flex justify-between items-center">
              <div>
                <span className="px-2 py-0.5 text-xs font-bold rounded bg-blue-100 text-blue-800 mb-1 inline-block">
                  {t.service_requests?.categories?.name}
                </span>
                <h4 className="font-semibold">{t.service_requests?.title}</h4>
                <p className="text-sm text-gray-600">{t.service_requests?.description}</p>
              </div>
              <button
                onClick={() => updateStatus(t.request_id, t.service_requests?.status)}
                className={`px-4 py-2 text-xs font-bold rounded text-white ${
                  t.service_requests?.status === 'Completed' ? 'bg-green-600' : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {t.service_requests?.status === 'Completed' ? 'Completed ✓' : 'Mark Completed'}
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}