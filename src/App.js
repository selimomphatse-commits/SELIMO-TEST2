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
import Home from "./pages/Home";
import About from "./pages/About";

// Bootstrap CSS and Icons
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
//import "bootstrap-icons/font/bootstrap-icons.css";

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
    // This will trigger the onAuthStateChanged listener
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{width: '3rem', height: '3rem'}}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <h5>Loading Foodie Reviews...</h5>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="App">
        {user && <Navbar user={user} />}
        
        <main className={user ? "" : "auth-layout"}>
          <Routes>
            {/* Public Routes */}
            <Route 
              path="/auth" 
              element={
                user ? <Navigate to="/dashboard" /> : 
                <Auth onAuthSuccess={handleAuthSuccess} />
              } 
            />
            
            {/* Protected Routes - Redirect to auth if not logged in */}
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
            
            {/* Catch all route */}
            <Route path="*" element={<Navigate to={user ? "/" : "/auth"} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;