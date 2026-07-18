'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import StudentView from '@/components/StudentView';
import AdminView from '@/components/AdminView';
import OfficerView from '@/components/OfficerView';

export default function DashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    const fetchUserAndProfile = async () => {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        router.push('/login');
        return;
      }

      setUser(user);

      // Fetch profile data safely
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id);

      if (!profileError && profileData && profileData.length > 0) {
        setProfile(profileData[0]);
      } else {
        // Fallback profile if the database row hasn't synced yet
        setProfile({ full_name: user.email, role: 'student_staff' });
      }
      setLoading(false);
    };

    fetchUserAndProfile();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 text-black">
        <p className="text-lg font-medium">Verifying credentials and loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-black">
      <nav className="flex items-center justify-between bg-white px-6 py-4 shadow-sm border-b">
        <div>
          <h1 className="text-xl font-bold text-gray-800">MIVA Open University</h1>
          <p className="text-xs text-gray-500">Continuous Assessment - Maintenance Portal</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-semibold text-gray-700">{profile?.full_name}</p>
            <span className="inline-block rounded bg-blue-100 px-2 py-0.5 text-xs font-bold text-blue-800 uppercase">
              {profile?.role?.replace('_', ' ')}
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="rounded bg-red-500 px-4 py-2 text-sm font-medium text-white hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </nav>

      <main className="p-6">
        {profile?.role === 'admin' && <AdminView user={user} />}
        {profile?.role === 'officer' && <OfficerView user={user} />}
        {profile?.role === 'student_staff' && <StudentView user={user} />}
      </main>
    </div>
  );
}