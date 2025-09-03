// src/router.js
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ThemeProvider from "./components/ThemeProvider"; // <-- ensure path matches where you saved it

import LoginPage from "./pages/UserEntry/LoginPage";
import SignUpPage from "./pages/UserEntry/SignupPage";
import VerifyEmail from "./components/User/VerifyEmail";

import CustomerLayout from "./layouts/CustomerLayout";
import AdminLayout from "./layouts/AdminLayout";

import LandingPage from "./pages/customer/LandingPage/LandingPage";
import HomePage from "./pages/customer/HomePage/HomePage";
import BookingForm from "./pages/customer/BookingForm/BookingForm";
import PaymentPage from "./pages/customer/PaymentPage/PaymentPage";
import ContactPage from "./pages/customer/ContactPage/ContactPage";
import TourList from "./pages/customer/TourList/TourList"; // dynamic page (API)
import MyBookings from "./pages/customer/MyBookings/MyBookings";
import Tours from "./pages/customer/Tours/Tours"; // static showcase page

import Dashboard from "./pages/admin/Dashboard/Dashboard";
import AddTour from "./pages/admin/AddTour/AddTour";
import CalendarView from "./pages/admin/CalendarView/CalendarView";
import PaymentStatus from "./pages/admin/PaymentStatus/PaymentStatus";
import BookingList from "./pages/admin/BookingList/BookingList";
import MyTours from "./pages/admin/MyTours/MyTours";
import AdminUsers from "./pages/admin/AdminUsers/AdminUsers";

import { AdminRoute, CustomerRoute } from "./components/RouteGuards";

const AppRoutes = () => (
  <ThemeProvider>
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/tour" element={<Tours />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignUpPage />} />

      {/* Verification */}
      <Route path="/verify" element={<VerifyEmail />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* Protected Customer routes */}
      <Route
        element={
          <CustomerRoute>
            <CustomerLayout />
          </CustomerRoute>
        }
      >
        <Route path="/home" element={<HomePage />} />
        <Route path="/book" element={<BookingForm />} />
        <Route path="/bookings" element={<MyBookings />} />
        <Route path="/tours" element={<TourList />} />{" "}
        {/* dynamic API-driven list */}
        <Route path="/payment" element={<PaymentPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Protected Admin routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <ThemeProvider mode="admin">
              <AdminLayout />
            </ThemeProvider>
          </AdminRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="add-tour" element={<AddTour />} />
        <Route path="my-tours" element={<MyTours />} />
        <Route path="calendar" element={<CalendarView />} />
        <Route path="payments" element={<PaymentStatus />} />
        <Route path="booking-list" element={<BookingList />} />
        <Route path="admin-users" element={<AdminUsers />} />
      </Route>

      {/* Catch-all => landing */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </ThemeProvider>
);

export default AppRoutes;
