import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";

export default function Navbar({ user }) {
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const isActiveLink = (path) => {
    return location.pathname === path ? "active" : "";
  };

  const toggleDropdown = () => {
    setDropdownOpen(!dropdownOpen);
  };

  return (
    <div className="d-flex flex-column vh-100 bg-dark text-white" style={{ width: '250px' }}>
      {/* Logo / Brand */}
      <div className="p-3 mb-4 border-bottom border-secondary">
        <Link className="text-white text-decoration-none fw-bold fs-4" to="/">
          FOODS IN LESOTHO
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-grow-1 px-3">
        <ul className="nav flex-column">
          <li className="nav-item mb-2">
            <Link className={`nav-link text-white ${isActiveLink("/")}`} to="/">
              Home
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link className={`nav-link text-white ${isActiveLink("/restaurants")}`} to="/restaurants">
              Restaurants
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link className={`nav-link text-white ${isActiveLink("/all-reviews")}`} to="/all-reviews">
              All Reviews
            </Link>
          </li>
          {user && (
            <li className="nav-item mb-2">
              <Link className={`nav-link text-white ${isActiveLink("/my-reviews")}`} to="/my-reviews">
                My Reviews
              </Link>
            </li>
          )}
          <li className="nav-item mb-2">
            <Link className={`nav-link text-white ${isActiveLink("/about")}`} to="/about">
              About
            </Link>
          </li>
          {user && (
            <li className="nav-item mb-2">
              <Link className={`nav-link text-white ${isActiveLink("/dashboard")}`} to="/dashboard">
                Dashboard
              </Link>
            </li>
          )}
        </ul>
      </nav>

      {/* User Section / Logout */}
      <div className="p-3 border-top border-secondary">
        {user ? (
          <div className="dropdown">
            {/* Toggle dropdown manually */}
            <button
              className="btn btn-secondary w-100 dropdown-toggle"
              type="button"
              id="userDropdown"
              onClick={toggleDropdown}
            >
              {user.displayName || user.email}
            </button>
            {dropdownOpen && (
              <ul className="dropdown-menu w-100 show" aria-labelledby="userDropdown">
                <li>
                  <span className="dropdown-item-text small text-muted">Signed in as</span>
                </li>
                <li>
                  <span className="dropdown-item-text fw-bold">{user.email}</span>
                </li>
                <li>
                  <hr className="dropdown-divider" />
                </li>
                {/* Do NOT include "My Reviews" and "All Reviews" here */}
                <li>
                  <button className="dropdown-item text-danger" onClick={handleLogout}>
                    Logout
                  </button>
                </li>
              </ul>
            )}
          </div>
        ) : (
          <Link className="btn btn-outline-light w-100" to="/auth">
            Login
          </Link>
        )}
      </div>
    </div>
  );
}