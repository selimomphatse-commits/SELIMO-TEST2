import React from "react";

export default function About() {
  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h3>About Foodie Reviews</h3>
          <p className="lead">
            Foodie Reviews is a reliable platform dedicated to helping users discover and share genuine restaurant experiences.
          </p>
          <p>
            Our goal is to connect food enthusiasts with outstanding dining options by providing honest, user-generated reviews and ratings.
          </p>
          <div className="mt-4">
            <h5>Key Features:</h5>
            <ul>
              <li>Explore handpicked restaurant listings</li>
              <li>Read in-depth reviews and share your own</li>
              <li>Rate establishments on a five-star scale</li>
              <li>Manage and update your reviews easily</li>
              <li>Enjoy secure and seamless user login</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}