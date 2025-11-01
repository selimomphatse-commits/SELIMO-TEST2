import React, { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { Link } from "react-router-dom";

export default function AllReviews({ user }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // "all", "my-reviews"

  useEffect(() => {
    fetchAllReviews();
  }, []);

  const fetchAllReviews = async () => {
    try {
      const snapshot = await getDocs(collection(db, "reviews"));
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Sort by date, newest first
      reviewsData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB - dateA;
      });

      setReviews(reviewsData);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId, reviewUserEmail) => {
    if (!user) {
      alert("Please log in first!");
      return;
    }

    if (user.email !== reviewUserEmail) {
      alert("You can only delete your own reviews.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    try {
      await deleteDoc(doc(db, "reviews", reviewId));
      setReviews(reviews.filter(review => review.id !== reviewId));
      alert("Review deleted successfully!");
    } catch (error) {
      console.error("Error deleting review:", error);
      alert("Failed to delete review. Please try again.");
    }
  };

  const renderStars = (rating) => {
    return "⭐".repeat(Math.round(rating));
  };

  // Filter reviews based on current filter
  const filteredReviews = filter === "my-reviews" && user 
    ? reviews.filter(review => review.userEmail === user.email)
    : reviews;

  if (loading) {
    return (
      <div className="container mt-4">
        <div className="d-flex justify-content-center">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold">All Reviews</h1>
          <p className="text-muted">See what everyone is saying about restaurants in Lesotho</p>
        </div>
        <span className="badge bg-primary fs-6">{filteredReviews.length} reviews</span>
      </div>

      {/* Filter Buttons */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <div className="d-flex flex-wrap gap-2 align-items-center">
                <span className="fw-semibold me-2">Filter:</span>
                <button
                  className={`btn btn-sm ${filter === "all" ? "btn-primary" : "btn-outline-primary"}`}
                  onClick={() => setFilter("all")}
                >
                  <i className="bi bi-globe me-1"></i>All Reviews
                </button>
                {user && (
                  <button
                    className={`btn btn-sm ${filter === "my-reviews" ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setFilter("my-reviews")}
                  >
                    <i className="bi bi-person me-1"></i>My Reviews
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {filteredReviews.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-5">
            <i className="bi bi-chat-text display-1 text-muted"></i>
            <h3 className="mt-3">No reviews found</h3>
            <p className="text-muted mb-4">
              {filter === "my-reviews" 
                ? "You haven't written any reviews yet." 
                : "Be the first to write a review!"}
            </p>
            <Link to="/add-review" className="btn btn-primary btn-lg">
              <i className="bi bi-pencil-square me-2"></i>Write a Review
            </Link>
          </div>
        </div>
      ) : (
        <div className="row">
          {filteredReviews.map(review => (
            <div key={review.id} className="col-12 mb-4">
              <div className="card">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="card-title fw-bold text-primary">{review.restaurantName}</h5>
                      <div className="text-warning mb-2">
                        {renderStars(review.rating)}
                        <span className="text-muted ms-2">({review.rating}/5)</span>
                      </div>
                      <p className="card-text mb-2">{review.comment}</p>
                    </div>
                    <div className="text-end">
                      <small className="text-muted d-block">
                        {review.createdAt?.toDate?.().toLocaleDateString() || 'Recently'}
                      </small>
                      <small className="text-muted d-block">
                        By: {review.userDisplayName || review.userEmail}
                      </small>
                      {user && user.email === review.userEmail && (
                        <button
                          className="btn btn-outline-danger btn-sm mt-2"
                          onClick={() => handleDeleteReview(review.id, review.userEmail)}
                        >
                          <i className="bi bi-trash me-1"></i>Delete
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-3">
                    <Link 
                      to={`/restaurant/${review.restaurantId}`}
                      className="btn btn-outline-primary btn-sm"
                    >
                      <i className="bi bi-eye me-1"></i>View Restaurant
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}