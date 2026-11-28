// src/components/routing/AppRoutes.tsx
import { Routes, Route, Navigate } from "react-router-dom";
import Index from "@/pages/Index";
import UserDashboard from "@/pages/UserDashboard";
import WorkerDashboard from "@/pages/WorkerDashboard";
import WorkerProfile from "@/pages/WorkerProfile";
import WorkerRegistration from "@/pages/WorkerRegistration";
import BookingSuccess from "@/pages/BookingSuccess"; 
import PaymentSuccess from "@/pages/PaymentSuccess";
import NotFound from "@/pages/NotFound";
import { useAuth } from "@/hooks/useAuth";
import DashboardRouter from "@/pages/DashboardRouter"; 
import AdminDashboard from "@/pages/AdminDashboard";
import WorkerVerification from "@/pages/WorkerVerification";
import UpdatePassword from "@/pages/UpdatePassword"; // ✅ We only need this one

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/" />;
  }

  return <>{children}</>;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      
      {/* Password Reset Route */}
      <Route path="/update-password" element={<UpdatePassword />} />

      {/* Dashboard Routes */}
      <Route 
        path="/dashboard" 
        element={
          <ProtectedRoute>
            <DashboardRouter />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/user-dashboard" 
        element={
          <ProtectedRoute>
            <UserDashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/worker-dashboard" 
        element={
          <ProtectedRoute>
            <WorkerDashboard />
          </ProtectedRoute>
        } 
      />
      
      {/* Public Routes */}
      <Route path="/worker/:id" element={<WorkerProfile />} />
      <Route path="/worker-registration" element={<WorkerRegistration />} />
      <Route path="/booking-success" element={<BookingSuccess />} />
      <Route path="/payment-success" element={<PaymentSuccess />} />
      
      {/* Admin Routes */}
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        } 
      />
      
      <Route 
        path="/worker-verification" 
        element={
          <ProtectedRoute>
            <WorkerVerification />
          </ProtectedRoute>
        } 
      />
      
      {/* 404 Fallback */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}