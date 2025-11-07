import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";

// Components
import Navbar from "./components/Navbar";
import Auth from "./components/Auth";
import RestaurantList from "./components/RestaurantList";
import RestaurantDetail from "./components/RestaurantDetail";
import ReviewForm from "./components/ReviewForm";
import AllReviews from "./components/AllReviews"; // NEW IMPORT
import MyReviews from "./components/ReviewPage";
import Dashboard from "./components/Dashboard";

// Pages
import Home from "./components/Home";
import About from "./components/About";

// Bootstrap CSS and JS
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAuthSuccess = () => {
    // Triggered after successful auth
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{ width: '3rem', height: '3rem' }}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5>Loading foods places...</h5>
        </div>
      </div>
    );
  }

  return (
    <Router>
      {user && (
        // Wrap your layout with flex container
        <div className="d-flex" style={{ height: '100vh' }}>
          {/* Sidebar Navigation */}
          <Navbar user={user} />

          {/* Main Content Area, takes remaining space */}
          <div className="flex-fill" style={{ overflowY: 'auto' }}>
            <Routes>
              {/* Public Routes */}
              <Route
                path="/auth"
                element={
                  user ? <Navigate to="/dashboard" /> : <Auth onAuthSuccess={handleAuthSuccess} />
                }
              />

              {/* Protected Routes */}
              <Route
                path="/"
                element={
                  user ? <Home /> : <Navigate to="/auth" />
                }
              />

              <Route
                path="/restaurants"
                element={
                  user ? <RestaurantList /> : <Navigate to="/auth" />
                }
              />

              <Route
                path="/restaurant/:id"
                element={
                  user ? <RestaurantDetail /> : <Navigate to="/auth" />
                }
              />

              <Route
                path="/add-review"
                element={
                  user ? <ReviewForm user={user} /> : <Navigate to="/auth" />
                }
              />

              {/* NEW: All Reviews Route */}
              <Route
                path="/all-reviews"
                element={
                  user ? <AllReviews user={user} /> : <Navigate to="/auth" />
                }
              />

              <Route
                path="/my-reviews"
                element={
                  user ? <MyReviews user={user} /> : <Navigate to="/auth" />
                }
              />

              <Route
                path="/about"
                element={
                  user ? <About /> : <Navigate to="/auth" />
                }
              />

              <Route
                path="/dashboard"
                element={
                  user ? <Dashboard user={user} /> : <Navigate to="/auth" />
                }
              />

              {/* Catch-all route */}
              <Route path="*" element={<Navigate to={user ? "/" : "/auth"} />} />
            </Routes>
          </div>
        </div>
      )}

      {/* If user is not logged in, show routes without the sidebar */}
      {!user && (
        <div className="min-vh-100 d-flex justify-content-center align-items-center bg-light">
          <Routes>
            <Route
              path="/auth"
              element={<Auth onAuthSuccess={handleAuthSuccess} />}
            />
            <Route
              path="*"
              element={<Navigate to="/auth" />}
            />
          </Routes>
        </div>
      )}
    </Router>
  );
}

export default App;