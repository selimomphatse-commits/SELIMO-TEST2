import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { Link, useNavigate } from "react-router-dom";

export default function MyReviews({ user }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [filterRating, setFilterRating] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchMyReviews();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchMyReviews = async () => {
    if (!user) return;

    setLoading(true);
    setError("");
    try {
      const reviewsRef = collection(db, "reviews");
      let q = query(reviewsRef, where("userEmail", "==", user.email));
      let snapshot = await getDocs(q);

      // Backward compatibility: check 'user' field if no data
      let reviewsData = [];
      if (snapshot.size === 0) {
        q = query(reviewsRef, where("user", "==", user.email));
        snapshot = await getDocs(q);
        snapshot.forEach((doc) => {
          reviewsData.push({ id: doc.id, ...doc.data(), userEmail: doc.data().user });
        });
      } else {
        snapshot.forEach((doc) => {
          reviewsData.push({ id: doc.id, ...doc.data() });
        });
      }

      // Sort by date, newest first
      reviewsData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
        return dateB - dateA;
      });

      setReviews(reviewsData);
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setError("Failed to load reviews. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId, restaurantName) => {
    if (!window.confirm(`Are you sure you want to delete your review for ${restaurantName}?`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, "reviews", reviewId));
      setReviews(reviews.filter((review) => review.id !== reviewId));
      alert("Review deleted successfully!");
    } catch (err) {
      console.error("Error deleting review:", err);
      alert("Failed to delete review. Please try again.");
    }
  };

  const handleViewRestaurant = (restaurantId, restaurantName) => {
    if (!restaurantId) {
      alert("Restaurant information not available for this review.");
      return;
    }
    navigate(`/restaurant/${restaurantId}`, {
      state: { restaurant: { id: restaurantId, name: restaurantName } },
    });
  };

  const handleWriteFirstReview = () => {
    navigate("/restaurants");
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    return (
      <div className="text-warning">
        {"".repeat(Math.round(rating))}
        <span className="ms-2 text-muted">({rating}/5)</span>
      </div>
    );
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "Recently";
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "Recently";
    }
  };

  // Filter and sort reviews
  const filteredAndSortedReviews = reviews
    .filter((review) => (filterRating === "all" ? true : review.rating?.toString() === filterRating))
    .sort((a, b) => {
      const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
      const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
      switch (sortBy) {
        case "newest":
          return dateB - dateA;
        case "oldest":
          return dateA - dateB;
        case "rating-high":
          return (b.rating || 0) - (a.rating || 0);
        case "rating-low":
          return (a.rating || 0) - (b.rating || 0);
        default:
          return dateB - dateA;
      }
    });

  const getRatingStats = () => {
    const validReviews = reviews.filter((r) => r.rating);
    const total = validReviews.length;
    const average =
      total > 0 ? (validReviews.reduce((sum, r) => sum + r.rating, 0) / total).toFixed(1) : 0;

    const ratingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    validReviews.forEach((review) => {
      if (review.rating && ratingDistribution[review.rating] !== undefined) {
        ratingDistribution[review.rating]++;
      }
    });
    return { total, average, ratingDistribution };
  };

  const stats = getRatingStats();

  if (!user) {
    return (
      <div className="container mt-4">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card">
              <div className="card-body text-center py-5">
                <p>Please log in to view your reviews.</p>
                <Link to="/auth" className="btn btn-primary btn-lg">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mt-4 d-flex justify-content-center align-items-center" style={{ minHeight: "50vh" }}>
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" role="status" />
          <p>Loading your reviews...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Error Loading Reviews</h4>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchMyReviews}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1>My Reviews</h1>
          <p>Manage and view all your restaurant reviews</p>
        </div>
        <div className="text-end">
          <span className="badge bg-primary">{reviews.length} reviews</span>
          {stats.total > 0 && (
            <div>
              <small>Avg: {stats.average} </small>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      {reviews.length > 0 && (
        <div className="card mb-4">
          <div className="card-body">
            <h5>Review Statistics</h5>
            <div className="row text-center">
              <div className="col-md-3 mb-3">
                <div className="border rounded p-3">
                  <h3>{reviews.length}</h3>
                  <small>Total Reviews</small>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="border rounded p-3">
                  <h3>{stats.average}</h3>
                  <small>Average Rating</small>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="border rounded p-3">
                  <h3>{stats.ratingDistribution[5]}</h3>
                  <small>5-Star Reviews</small>
                </div>
              </div>
              <div className="col-md-3 mb-3">
                <div className="border rounded p-3">
                  <h3>
                    {stats.total > 0
                      ? Math.round((stats.ratingDistribution[5] / stats.total) * 100)
                      : 0}
                    %
                  </h3>
                  <small>5-Star Rate</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      {reviews.length > 0 && (
        <div className="card mb-4">
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Filter by Rating</label>
                <select
                  className="form-select"
                  value={filterRating}
                  onChange={(e) => setFilterRating(e.target.value)}
                >
                  <option value="all">All Ratings</option>
                  <option value="5">5 Stars</option>
                  <option value="4">4 Stars</option>
                  <option value="3">3 Stars</option>
                  <option value="2">2 Stars</option>
                  <option value="1">1 Star</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label fw-semibold">Sort by</label>
                <select
                  className="form-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="rating-high">Highest Rating</option>
                  <option value="rating-low">Lowest Rating</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review List */}
      {reviews.length === 0 ? (
        <div className="text-center my-5">
          <h3>No Reviews Yet</h3>
          <p>You haven't written any reviews yet. Start sharing your dining experiences!</p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <button className="btn btn-primary" onClick={handleWriteFirstReview}>
              Find Restaurants
            </button>
            <Link to="/all-reviews" className="btn btn-outline-primary">
              See All Reviews
            </Link>
          </div>
        </div>
      ) : filteredAndSortedReviews.length === 0 ? (
        <div className="text-center my-5">
          <h3>No Matching Reviews</h3>
          <p>No reviews match your current filters. Try adjusting your rating filter.</p>
          <button className="btn btn-primary" onClick={() => setFilterRating("all")}>
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="row">
          {filteredAndSortedReviews.map((review) => (
            <div key={review.id} className="col-12 mb-4">
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  {/* Review Header */}
                  <div className="mb-3">
                    <h5 className="fw-bold text-primary">{review.restaurantName || "Unknown Restaurant"}</h5>
                    <div className="d-flex align-items-center gap-2 mb-2">
                      {review.rating && renderStars(review.rating)}
                      <small className="text-muted">{formatDate(review.createdAt)}</small>
                    </div>
                  </div>
                  {/* Review Comment */}
                  <p>{review.comment || "No comment provided."}</p>
                  {/* Actions */}
                  <div className="d-flex gap-2">
                    {review.restaurantId && (
                      <button
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => handleViewRestaurant(review.restaurantId, review.restaurantName)}
                      >
                        View Restaurant
                      </button>
                    )}
                    <button
                      className="btn btn-outline-danger btn-sm"
                      onClick={() => handleDeleteReview(review.id, review.restaurantName)}
                    >
                      Delete Review
                    </button>
                  </div>
                </div>
                {/* Rating Summary */}
                <div className="border-top p-3 text-center">
                  <div className="fw-bold mb-1">Your Rating</div>
                  {review.rating ? (
                    <div>
                      <div className="display-6">{review.rating}</div>
                      <div className="fs-4">{''.repeat(Math.round(review.rating))}</div>
                    </div>
                  ) : (
                    <div>No Rating</div>
                  )}
                  <small className="d-block mt-2">Reviewed on {formatDate(review.createdAt)}</small>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Call to Action when no reviews */}
      {reviews.length === 0 && (
        <div className="text-center my-5">
          <h5>Share your restaurant experiences</h5>
          <p>Help others discover great places by writing reviews!</p>
          <div className="d-flex justify-content-center gap-3 flex-wrap">
            <button className="btn btn-primary" onClick={handleWriteFirstReview}>
              Find Restaurants
            </button>
            <Link to="/all-reviews" className="btn btn-outline-primary">
              Get Inspired
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}