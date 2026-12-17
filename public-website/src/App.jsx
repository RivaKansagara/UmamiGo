import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import Products from "./components/Products";
import BulkPrivateLabel from "./components/BulkPrivateLabel";
import PackAnalyzer from "./components/PackAnalyzer";

import CustomerLayout from "./components/customer/CustomerLayout";
import CustomerRoute from "./components/customer/CustomerRoute";
import CustomerLogin from "./components/customer/CustomerLogin";
import CustomerRegister from "./components/customer/CustomerRegister";
import CustomerDashboard from "./components/customer/CustomerDashboard";

import AdminLayout from "./components/admin/AdminLayout";
import AdminRoute from "./components/admin/AdminRoute";
import AdminLogin from "./components/admin/AdminLogin";
import AdminTwoFactor from "./components/admin/AdminTwoFactor";
import AdminDashboard from "./components/admin/AdminDashboard";

import "./App.css";

const navLinks = [
  { label: "Home", path: "/" },
  { label: "Products", path: "/products" },
  { label: "Bulk & Private Label", path: "/bulk-private-label" },
  { label: "Pack Analyzer", path: "/pack-analyzer" },
];

const PublicLayout = () => (
  <>
    <Header logo="UmamiGo" navLinks={navLinks} />

    <main>
      <Outlet />
    </main>

    <Footer copyright="© 2026 UmamiGo. All rights reserved." />
  </>
);

const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Approved Public Website */}
          <Route element={<PublicLayout />}>
            <Route
              path="/"
              element={
                <Home
                  title="Welcome to UmamiGo"
                  description="Explore our website and services."
                />
              }
            />

            <Route path="/products" element={<Products title="Products" />} />

            <Route
              path="/bulk-private-label"
              element={<BulkPrivateLabel title="Bulk & Private Label" />}
            />

            <Route
              path="/pack-analyzer"
              element={<PackAnalyzer title="Pack Analyzer" />}
            />
          </Route>

          {/* Customer User Panel */}
          <Route path="/login" element={<Navigate to="/account/login" replace />} />
          <Route path="/register" element={<Navigate to="/account/register" replace />} />
          <Route path="/account" element={<CustomerLayout />}>
            <Route index element={<Navigate to="/account/dashboard" replace />} />
            <Route path="login" element={<CustomerLogin />} />
            <Route path="register" element={<CustomerRegister />} />
            <Route
              path="dashboard"
              element={
                <CustomerRoute>
                  <CustomerDashboard />
                </CustomerRoute>
              }
            />
          </Route>

          {/* Separate Web Admin Panel Shell (JWT + 2FA) */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/dashboard" replace />} />
            <Route path="login" element={<AdminLogin />} />
            <Route path="2fa" element={<AdminTwoFactor />} />
            <Route
              path="dashboard"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
