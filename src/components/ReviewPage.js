import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, deleteDoc, doc, orderBy } from "firebase/firestore";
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
      console.log("Fetching reviews for user:", user.email);
      
      // Try multiple query approaches to ensure we get data
      const reviewsRef = collection(db, "reviews");
      const q = query(
        reviewsRef, 
        where("userEmail", "==", user.email)
      );
      
      const snapshot = await getDocs(q);
      console.log("Query snapshot size:", snapshot.size);
      
      const reviewsData = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        console.log("Review data:", data);
        reviewsData.push({
          id: doc.id,
          ...data
        });
      });

      // If no reviews found with userEmail, try with user field (backward compatibility)
      if (reviewsData.length === 0) {
        console.log("Trying with 'user' field...");
        const q2 = query(
          reviewsRef, 
          where("user", "==", user.email)
        );
        const snapshot2 = await getDocs(q2);
        console.log("Alternative query snapshot size:", snapshot2.size);
        
        snapshot2.forEach((doc) => {
          const data = doc.data();
          reviewsData.push({
            id: doc.id,
            ...data,
            userEmail: data.user // Map user field to userEmail
          });
        });
      }

      console.log("Final reviews data:", reviewsData);

      // Sort by date, newest first
      reviewsData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
        return dateB - dateA;
      });

      setReviews(reviewsData);
      
    } catch (error) {
      console.error("Error fetching reviews:", error);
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
      setReviews(reviews.filter(review => review.id !== reviewId));
      alert("Review deleted successfully!");
    } catch (error) {
      console.error("Error deleting review:", error);
      alert("Failed to delete review. Please try again.");
    }
  };

  const handleViewRestaurant = (restaurantId, restaurantName) => {
    if (!restaurantId) {
      alert("Restaurant information not available for this review.");
      return;
    }
    
    navigate(`/restaurant/${restaurantId}`, {
      state: { 
        restaurant: { 
          id: restaurantId, 
          name: restaurantName 
        } 
      }
    });
  };

  const handleWriteFirstReview = () => {
    navigate("/restaurants");
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    return (
      <span className="text-warning">
        {"⭐".repeat(Math.round(rating))}
        <span className="text-muted ms-1">({rating}/5)</span>
      </span>
    );
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Recently';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      return 'Recently';
    }
  };

  // Filter and sort reviews
  const filteredAndSortedReviews = reviews
    .filter(review => {
      if (filterRating === "all") return true;
      return review.rating && review.rating.toString() === filterRating;
    })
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
    const validReviews = reviews.filter(review => review.rating);
    const total = validReviews.length;
    const average = total > 0 
      ? (validReviews.reduce((sum, review) => sum + review.rating, 0) / total).toFixed(1)
      : 0;
    
    const ratingDistribution = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};
    validReviews.forEach(review => {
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
                <i className="bi bi-person-x display-1 text-muted"></i>
                <h3 className="mt-3">Authentication Required</h3>
                <p className="text-muted mb-4">Please log in to view your reviews</p>
                <Link to="/auth" className="btn btn-primary btn-lg">
                  <i className="bi bi-box-arrow-in-right me-2"></i>Sign In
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
      <div className="container mt-4">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading your reviews...</p>
          </div>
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
      {/* Header Section */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="fw-bold text-primary">My Reviews</h1>
              <p className="text-muted mb-0">Manage and view all your restaurant reviews</p>
            </div>
            <div className="text-end">
              <span className="badge bg-primary fs-6">{reviews.length} reviews</span>
              {stats.total > 0 && (
                <div className="mt-1">
                  <small className="text-muted">Avg: {stats.average} ⭐</small>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Debug Info - Remove in production */}
      {process.env.NODE_ENV === 'development' && (
        <div className="row mb-3">
          <div className="col-12">
            <div className="card bg-light">
              <div className="card-body py-2">
                <small className="text-muted">
                  Debug: Found {reviews.length} reviews | User: {user.email}
                </small>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards - Only show if we have reviews */}
      {reviews.length > 0 && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-body">
                <h5 className="card-title mb-3">
                  <i className="bi bi-graph-up me-2"></i>Review Statistics
                </h5>
                <div className="row text-center">
                  <div className="col-md-3 mb-3">
                    <div className="border rounded p-3">
                      <h3 className="text-primary fw-bold mb-1">{reviews.length}</h3>
                      <small className="text-muted">Total Reviews</small>
                    </div>
                  </div>
                  <div className="col-md-3 mb-3">
                    <div className="border rounded p-3">
                      <h3 className="text-success fw-bold mb-1">{stats.average}</h3>
                      <small className="text-muted">Average Rating</small>
                    </div>
                  </div>
                  <div className="col-md-3 mb-3">
                    <div className="border rounded p-3">
                      <h3 className="text-info fw-bold mb-1">{stats.ratingDistribution[5]}</h3>
                      <small className="text-muted">5-Star Reviews</small>
                    </div>
                  </div>
                  <div className="col-md-3 mb-3">
                    <div className="border rounded p-3">
                      <h3 className="text-warning fw-bold mb-1">
                        {stats.total > 0 ? Math.round((stats.ratingDistribution[5] / stats.total) * 100) : 0}%
                      </h3>
                      <small className="text-muted">5-Star Rate</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters and Sort Section - Only show if we have reviews */}
      {reviews.length > 0 && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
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
                      <option value="5">⭐️⭐️⭐️⭐️⭐️ (5 Stars)</option>
                      <option value="4">⭐️⭐️⭐️⭐️ (4 Stars)</option>
                      <option value="3">⭐️⭐️⭐️ (3 Stars)</option>
                      <option value="2">⭐️⭐️ (2 Stars)</option>
                      <option value="1">⭐️ (1 Star)</option>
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
          </div>
        </div>
      )}

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="bi bi-chat-text display-1 text-muted"></i>
                <h3 className="mt-3">No Reviews Yet</h3>
                <p className="text-muted mb-4">
                  You haven't written any reviews yet. Start sharing your dining experiences with the community!
                </p>
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  <button 
                    className="btn btn-primary btn-lg"
                    onClick={handleWriteFirstReview}
                  >
                    <i className="bi bi-shop me-2"></i>Browse Restaurants
                  </button>
                  <Link to="/all-reviews" className="btn btn-outline-primary btn-lg">
                    <i className="bi bi-chat-dots me-2"></i>See All Reviews
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : filteredAndSortedReviews.length === 0 ? (
        <div className="row justify-content-center">
          <div className="col-md-8">
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="bi bi-search display-1 text-muted"></i>
                <h3 className="mt-3">No Matching Reviews</h3>
                <p className="text-muted mb-4">
                  No reviews match your current filters. Try adjusting your rating filter.
                </p>
                <button 
                  className="btn btn-primary"
                  onClick={() => setFilterRating("all")}
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="row">
          {filteredAndSortedReviews.map((review) => (
            <div key={review.id} className="col-12 mb-4">
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <div className="row">
                    <div className="col-md-8">
                      {/* Restaurant Info */}
                      <div className="mb-3">
                        <h5 className="card-title fw-bold text-primary mb-2">
                          {review.restaurantName || "Unknown Restaurant"}
                        </h5>
                        <div className="d-flex flex-wrap gap-2 align-items-center mb-2">
                          {review.rating && renderStars(review.rating)}
                          <span className="badge bg-light text-dark border">
                            <i className="bi bi-calendar me-1"></i>
                            {formatDate(review.createdAt)}
                          </span>
                        </div>
                      </div>

                      {/* Review Comment */}
                      <div className="mb-3">
                        <p className="card-text">
                          {review.comment || "No comment provided."}
                        </p>
                      </div>

                      {/* Action Buttons */}
                      <div className="d-flex flex-wrap gap-2">
                        {review.restaurantId && (
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => handleViewRestaurant(review.restaurantId, review.restaurantName)}
                          >
                            <i className="bi bi-eye me-1"></i>View Restaurant
                          </button>
                        )}
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDeleteReview(review.id, review.restaurantName)}
                        >
                          <i className="bi bi-trash me-1"></i>Delete Review
                        </button>
                      </div>
                    </div>

                    <div className="col-md-4">
                      {/* Rating Card */}
                      <div className="card bg-light h-100">
                        <div className="card-body text-center d-flex flex-column justify-content-center">
                          {review.rating ? (
                            <>
                              <div className="mb-3">
                                <div className="display-6 fw-bold text-primary">{review.rating}</div>
                                <div className="text-warning fs-4">
                                  {"⭐".repeat(Math.round(review.rating))}
                                </div>
                                <small className="text-muted">Your Rating</small>
                              </div>
                            </>
                          ) : (
                            <div className="text-muted">
                              <i className="bi bi-star display-6"></i>
                              <div>No Rating</div>
                            </div>
                          )}
                          
                          <div className="mt-3">
                            <small className="text-muted d-block">
                              Reviewed on
                            </small>
                            <small className="fw-semibold">
                              {formatDate(review.createdAt)}
                            </small>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Call to Action */}
      {reviews.length === 0 && (
        <div className="row mt-4">
          <div className="col-12">
            <div className="card bg-light border-0">
              <div className="card-body text-center py-4">
                <h5 className="text-primary">Ready to share your experiences?</h5>
                <p className="text-muted mb-3">
                  Help others discover great restaurants in Lesotho by writing reviews!
                </p>
                <div className="d-flex justify-content-center gap-3 flex-wrap">
                  <button 
                    className="btn btn-primary"
                    onClick={handleWriteFirstReview}
                  >
                    <i className="bi bi-shop me-2"></i>Find Restaurants
                  </button>
                  <Link to="/all-reviews" className="btn btn-outline-primary">
                    <i className="bi bi-chat-dots me-2"></i>Get Inspired
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}