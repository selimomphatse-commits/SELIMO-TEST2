import React from "react";

export default function About() {
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h3>About Foodie Reviews</h3>
          <p className="lead">
            Foodie Reviews is your trusted platform for discovering and sharing 
            authentic restaurant experiences.
          </p>
          <p>
            Our mission is to connect food lovers with great dining experiences 
            through honest, user-generated reviews and ratings.
          </p>
          <div className="mt-4">
            <h5>Features:</h5>
            <ul>
              <li>Browse curated restaurant listings</li>
              <li>Read and write detailed reviews</li>
              <li>Rate restaurants on a 5-star scale</li>
              <li>Manage your own reviews</li>
              <li>Secure user authentication</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}