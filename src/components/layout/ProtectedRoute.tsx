import React from 'react';
import { Navigate } from 'react-router-dom';
import { CircleNotch } from '@phosphor-icons/react';
import { useAuth } from '../../contexts/AuthContext';
import { Role } from '../../types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: Role[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { currentUser, userProfile, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-[#64748B] dark:text-[#9CA3AF]">
        <CircleNotch className="w-7 h-7 animate-spin text-[#0F766E] dark:text-[#2DD4BF]" weight="bold" />
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (allowedRoles.includes('admin') && isAdmin) {
      return <>{children}</>;
    }
    if (!userProfile || !allowedRoles.includes(userProfile.role)) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}
