import React from "react";
import { Link, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function Navbar({ user }) {
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const isActiveLink = (path) => {
    return location.pathname === path ? "active nav-link-active" : "";
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center" to="/">
          <span className="fs-4 me-2">🍽️</span>
          Foodie Reviews
        </Link>
        
        <button 
          className="navbar-toggler" 
          type="button" 
          data-bs-toggle="collapse" 
          data-bs-target="#navbarNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>
        
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link className={`nav-link ${isActiveLink("/")}`} to="/">
                <i className="bi bi-house me-1"></i>Home
              </Link>
            </li>
            <li className="nav-item">
              <Link className={`nav-link ${isActiveLink("/restaurants")}`} to="/restaurants">
                <i className="bi bi-shop me-1"></i>Restaurants
              </Link>
            </li>
            {/* REMOVED: Add Review from main navigation */}
            <li className="nav-item">
              <Link className={`nav-link ${isActiveLink("/all-reviews")}`} to="/all-reviews">
                <i className="bi bi-chat-dots me-1"></i>All Reviews
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link className={`nav-link ${isActiveLink("/my-reviews")}`} to="/my-reviews">
                  <i className="bi bi-list-ul me-1"></i>My Reviews
                </Link>
              </li>
            )}
            <li className="nav-item">
              <Link className={`nav-link ${isActiveLink("/about")}`} to="/about">
                <i className="bi bi-info-circle me-1"></i>About
              </Link>
            </li>
            {user && (
              <li className="nav-item">
                <Link className={`nav-link ${isActiveLink("/dashboard")}`} to="/dashboard">
                  <i className="bi bi-speedometer2 me-1"></i>Dashboard
                </Link>
              </li>
            )}
          </ul>
          
          <div className="navbar-nav ms-auto">
            {user ? (
              <div className="nav-item dropdown">
                <a className="nav-link dropdown-toggle d-flex align-items-center" href="#" role="button" data-bs-toggle="dropdown">
                  <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2" style={{width: '32px', height: '32px'}}>
                    <span className="text-white fw-bold small">
                      {user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="me-2">{user.displayName || user.email}</span>
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><span className="dropdown-item-text small text-muted">Signed in as</span></li>
                  <li><span className="dropdown-item-text fw-bold">{user.email}</span></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <Link className="dropdown-item" to="/my-reviews">
                      <i className="bi bi-list-ul me-2"></i>My Reviews
                    </Link>
                  </li>
                  <li>
                    <Link className="dropdown-item" to="/all-reviews">
                      <i className="bi bi-chat-dots me-2"></i>All Reviews
                    </Link>
                  </li>
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i>Logout
                    </button>
                  </li>
                </ul>
              </div>
            ) : (
              <Link className="btn btn-outline-light btn-sm" to="/auth">
                <i className="bi bi-box-arrow-in-right me-1"></i>Login
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}