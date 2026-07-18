'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function StudentView({ user }: { user: any }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [categories, setCategories] = useState<any[]>([]);
  const [requests, setRequests] = useState<any[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCategories();
    fetchMyRequests();
  }, []);

  const fetchCategories = async () => {
    const { data } = await supabase.from('categories').select('*');
    if (data) setCategories(data);
  };

  const fetchMyRequests = async () => {
    const { data } = await supabase
      .from('service_requests')
      .select('*, categories(name)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    if (data) setRequests(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setMessage('');

    let image_url = '';

    // Handle Image Upload if file exists
    if (file) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const { data, error: uploadError } = await supabase.storage
        .from('fault-evidence')
        .upload(fileName, file);

      if (uploadError) {
        setMessage(`Image Upload Error: ${uploadError.message}`);
        setUploading(false);
        return;
      }

      if (data) {
        const { data: { publicUrl } } = supabase.storage
          .from('fault-evidence')
          .getPublicUrl(fileName);
        image_url = publicUrl;
      }
    }

    // Insert Service Request
    const { error } = await supabase.from('service_requests').insert([
      {
        user_id: user.id,
        category_id: parseInt(categoryId),
        title,
        description,
        image_url,
      },
    ]);

    if (error) {
      setMessage(`Request failed: ${error.message}`);
    } else {
      setMessage('Service request logged successfully!');
      setTitle('');
      setDescription('');
      setFile(null);
      fetchMyRequests();
    }
    setUploading(false);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Submission Form Component */}
      <div className="lg:col-span-1 rounded-lg bg-white p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Submit Service Request</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Category</label>
            <select
              required
              className="mt-1 w-full rounded border p-2 text-black bg-white focus:outline-blue-500"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">-- Choose Category --</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Fault Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Room 302 Leaking Pipe"
              className="mt-1 w-full rounded border p-2 text-black focus:outline-blue-500"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <textarea
              required
              rows={3}
              placeholder="Provide exact details of the damage..."
              className="mt-1 w-full rounded border p-2 text-black focus:outline-blue-500"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Upload Evidence (Photo)</label>
            <input
              type="file"
              accept="image/*"
              className="mt-1 w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
            />
          </div>
          <button
            type="submit"
            disabled={uploading}
            className="w-full rounded bg-blue-600 p-2 font-semibold text-white hover:bg-blue-700 transition disabled:bg-gray-400"
          >
            {uploading ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
        {message && <p className="mt-4 text-sm font-medium text-center text-blue-600 bg-blue-50 p-2 rounded">{message}</p>}
      </div>

      {/* Tracking List Component */}
      <div className="lg:col-span-2 rounded-lg bg-white p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold mb-4 text-gray-800">Track Complaints</h3>
        <div className="space-y-4 max-h-[500px] overflow-y-auto">
          {requests.length === 0 ? (
            <p className="text-gray-500 text-sm">No complaints logged yet.</p>
          ) : (
            requests.map((req) => (
              <div key={req.id} className="p-4 border rounded-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-gray-400">#{req.id}</span>
                    <span className="px-2 py-0.5 text-xs font-medium rounded bg-gray-200 text-gray-700">{req.categories?.name}</span>
                  </div>
                  <h4 className="font-semibold text-gray-800">{req.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{req.description}</p>
                  <p className="text-xs text-gray-400 mt-2">Logged on: {new Date(req.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex flex-col items-end gap-2 w-full md:w-auto">
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    req.status === 'Pending' ? 'bg-amber-100 text-amber-800' :
                    req.status === 'In Progress' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                  }`}>
                    {req.status}
                  </span>
                  {req.image_url && (
                    <a href={req.image_url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline font-medium">
                      View Evidence Photo ↗
                    </a>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}