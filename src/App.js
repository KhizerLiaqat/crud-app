import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./layout/AppLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import PrivateRoutes from "./routes/PrivateRoutes";
import { AuthProvider } from "./context/authContext";

const App = () => {
  return (
    <AuthProvider>
      <Routes>
        
        <Route path="/login" element={<Login />} />
        <Route
          path="/dashboard"
          element={
            <PrivateRoutes>
              <AppLayout>
                <Dashboard />
              </AppLayout>
            </PrivateRoutes>
          }
        />
        <Route path="/" element={<Navigate to="/login"  />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
