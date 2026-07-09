import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";

// Layouts
import { CustomerLayout } from "@/layouts/CustomerLayout";
import { PartnerLayout } from "@/layouts/PartnerLayout";

// Auth guard
import { ProtectedRoute } from "@/components/ProtectedRoute";

// Admin
import { AdminLayout } from "@/layouts/AdminLayout";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminPartners from "@/pages/admin/AdminPartners";
import AdminCustomers from "@/pages/admin/AdminCustomers";
import AdminBookings from "@/pages/admin/AdminBookings";

// Public pages
import Index from "@/pages/Index";
import Welcome from "@/pages/Welcome";
import CustomerSignup from "@/pages/CustomerSignup";
import CustomerLogin from "@/pages/CustomerLogin";
import PartnerSignup from "@/pages/PartnerSignup";
import PartnerLogin from "@/pages/PartnerLogin";

// Customer pages
import CustomerHome from "@/pages/customer/Home";
import Bookings from "@/pages/customer/Bookings";
import Messages from "@/pages/customer/Messages";
import Saved from "@/pages/customer/Saved";
import Addresses from "@/pages/customer/Addresses";
import Payments from "@/pages/customer/Payments";
import CustomerSupport from "@/pages/customer/Support";
import CustomerSettings from "@/pages/customer/Settings";
import TrackBooking from "@/pages/customer/TrackBooking";
import ServiceCategoryPage from "@/pages/customer/ServiceCategory";

// Partner pages
import Dashboard from "@/pages/partner/Dashboard";
import JobRequests from "@/pages/partner/JobRequests";
import MyJobs from "@/pages/partner/MyJobs";
import Earnings from "@/pages/partner/Earnings";
import Profile from "@/pages/partner/Profile";
import Documents from "@/pages/partner/Documents";
import Availability from "@/pages/partner/Availability";
import Reviews from "@/pages/partner/Reviews";
import PartnerSupport from "@/pages/partner/Support";
import PartnerSettings from "@/pages/partner/Settings";
import JobDetail from "@/pages/partner/JobDetail";
import PartnerMessages from "@/pages/partner/Messages";

export default function App() {
  return (
    <>
      <Toaster richColors position="top-right" />
      <Routes>
        {/* Public */}
        <Route path="/" element={<Index />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/customer-signup" element={<CustomerSignup />} />
        <Route path="/customer-login" element={<CustomerLogin />} />
        <Route path="/partner-signup" element={<PartnerSignup />} />
        <Route path="/partner-login" element={<PartnerLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />

        {/* Admin (protected) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute type="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="partners" element={<AdminPartners />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="bookings" element={<AdminBookings />} />
        </Route>

        {/* Customer (protected) */}
        <Route
          path="/customer"
          element={
            <ProtectedRoute type="customer">
              <CustomerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CustomerHome />} />
          <Route path="bookings" element={<Bookings />} />
          <Route path="messages" element={<Messages />} />
          <Route path="saved" element={<Saved />} />
          <Route path="addresses" element={<Addresses />} />
          <Route path="payments" element={<Payments />} />
          <Route path="support" element={<CustomerSupport />} />
          <Route path="settings" element={<CustomerSettings />} />
          <Route path="track/:id" element={<TrackBooking />} />
          <Route path="service/:categoryId" element={<ServiceCategoryPage />} />
        </Route>

        {/* Partner (protected) */}
        <Route
          path="/partner"
          element={
            <ProtectedRoute type="partner">
              <PartnerLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="job-requests" element={<JobRequests />} />
          <Route path="my-jobs" element={<MyJobs />} />
          <Route path="messages" element={<PartnerMessages />} />
          <Route path="earnings" element={<Earnings />} />
          <Route path="profile" element={<Profile />} />
          <Route path="documents" element={<Documents />} />
          <Route path="availability" element={<Availability />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="support" element={<PartnerSupport />} />
          <Route path="settings" element={<PartnerSettings />} />
          <Route path="job/:id" element={<JobDetail />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
