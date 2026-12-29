import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { AdminConsole } from '../components/admin/AdminConsole';

interface AdminDashboardProps {
  onSwitchToStudentView?: () => void;
}

export default function AdminDashboard({ onSwitchToStudentView }: AdminDashboardProps) {
  const { currentUser, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FB] dark:bg-[#0E1116] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[#0F766E] dark:border-[#2DD4BF] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs font-medium text-[#64748B] dark:text-[#9CA3AF]">Loading Admin Console...</p>
        </div>
      </div>
    );
  }

  if (!currentUser || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <AdminConsole 
      onSwitchToStudentView={() => {
        if (onSwitchToStudentView) {
          onSwitchToStudentView();
        } else {
          localStorage.setItem('admin_view_mode', 'student');
          window.location.href = '/';
        }
      }} 
    />
  );
}
