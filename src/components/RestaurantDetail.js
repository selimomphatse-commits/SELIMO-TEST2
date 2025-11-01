import React, { useEffect, useState } from "react";
import { useParams, useLocation, Link, useNavigate } from "react-router-dom";
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";

export default function RestaurantDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState(location.state?.restaurant || null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // Lesotho restaurants data (same as in RestaurantList)
  const lesothoRestaurants = [
    // ... (same restaurant data as in RestaurantList)
  ];

  useEffect(() => {
    fetchRestaurantDetails();
    fetchReviews();
  }, [id]);

  const fetchRestaurantDetails = async () => {
    if (!restaurant) {
      // Find restaurant from local data
      const foundRestaurant = lesothoRestaurants.find(r => r.id.toString() === id);
      if (foundRestaurant) {
        setRestaurant(foundRestaurant);
      }
    }
    setLoading(false);
  };

  const fetchReviews = async () => {
    try {
      const q = query(collection(db, "reviews"), where("restaurantId", "==", id));
      const snapshot = await getDocs(q);
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      reviewsData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(0);
        const dateB = b.createdAt?.toDate?.() || new Date(0);
        return dateB - dateA;
      });
      
      setReviews(reviewsData);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!auth.currentUser) {
      alert("Please log in to submit a review");
      navigate("/auth");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, "reviews"), {
        restaurantId: id,
        restaurantName: restaurant.name,
        userEmail: auth.currentUser.email,
        userDisplayName: auth.currentUser.displayName || auth.currentUser.email,
        rating: parseInt(reviewForm.rating),
        comment: reviewForm.comment,
        createdAt: serverTimestamp(),
      });

      setReviewForm({ rating: 5, comment: "" });
      setShowReviewForm(false);
      fetchReviews(); // Refresh reviews
      alert("Review submitted successfully!");
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Failed to submit review. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : 0;

  const renderStars = (rating) => {
    return "⭐".repeat(Math.round(rating));
  };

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

  if (!restaurant) {
    return (
      <div className="container mt-4">
        <div className="alert alert-danger">
          <h4>Restaurant not found</h4>
          <Link to="/restaurants" className="btn btn-primary">
            Back to Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Restaurant Header */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card">
            <div className="card-body text-center p-0">
              {restaurant.image ? (
                <img 
                  src={restaurant.image} 
                  alt={restaurant.name} 
                  className="img-fluid rounded-top"
                  style={{height: '250px', width: '100%', objectFit: 'cover'}}
                />
              ) : (
                <div className="bg-light rounded p-5 d-flex align-items-center justify-content-center" style={{height: '250px'}}>
                  <i className="bi bi-shop display-1 text-muted"></i>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-8">
          <div className="card h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <h1 className="h2 fw-bold text-primary">{restaurant.name}</h1>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowReviewForm(!showReviewForm)}
                >
                  <i className="bi bi-pencil-square me-1"></i>
                  {showReviewForm ? "Cancel Review" : "Write Review"}
                </button>
              </div>
              
              <p className="text-muted mb-3">
                <i className="bi bi-geo-alt me-1"></i>
                {restaurant.address}
              </p>
              
              <div className="mb-3">
                <span className="badge bg-primary me-2">{restaurant.cuisine}</span>
                <span className="badge bg-secondary">{restaurant.price || '$$'}</span>
                {restaurant.type && <span className="badge bg-info me-2">{restaurant.type}</span>}
              </div>
              
              <p className="card-text mb-4">{restaurant.description}</p>
              
              <div className="row mb-3">
                <div className="col-sm-6 mb-3">
                  <div className="card bg-light border-0">
                    <div className="card-body text-center py-3">
                      <h3 className="text-primary fw-bold mb-1">{averageRating}</h3>
                      <div className="text-warning mb-2">{renderStars(averageRating)}</div>
                      <small className="text-muted">Average Rating</small>
                      <div className="mt-1">
                        <small className="text-muted">({reviews.length} reviews)</small>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-sm-6 mb-3">
                  <div className="card bg-light border-0">
                    <div className="card-body text-center py-3">
                      <h3 className="text-primary fw-bold mb-1">{restaurant.rating}</h3>
                      <div className="text-warning mb-2">{renderStars(restaurant.rating)}</div>
                      <small className="text-muted">Overall Rating</small>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Restaurant Info */}
              <div className="row">
                {restaurant.phone && (
                  <div className="col-12 mb-2">
                    <i className="bi bi-telephone me-2 text-muted"></i>
                    <a href={`tel:${restaurant.phone}`} className="text-decoration-none">
                      {restaurant.phone}
                    </a>
                  </div>
                )}
                {restaurant.hours && (
                  <div className="col-12 mb-2">
                    <i className="bi bi-clock me-2 text-muted"></i>
                    <span className="text-muted">{restaurant.hours}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Review Form - Only show when user clicks "Write Review" */}
      {showReviewForm && (
        <div className="row mb-4">
          <div className="col-12">
            <div className="card">
              <div className="card-header bg-primary text-white">
                <h5 className="mb-0">
                  <i className="bi bi-pencil-square me-2"></i>
                  Write a Review for {restaurant.name}
                </h5>
              </div>
              <div className="card-body">
                <form onSubmit={handleSubmitReview}>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Rating</label>
                    <select 
                      className="form-select"
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({...reviewForm, rating: e.target.value})}
                    >
                      {[5,4,3,2,1].map(num => (
                        <option key={num} value={num}>
                          {num} - {renderStars(num)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="mb-3">
                    <label className="form-label fw-semibold">Your Review</label>
                    <textarea
                      className="form-control"
                      rows="4"
                      placeholder="Share your experience at this restaurant..."
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm({...reviewForm, comment: e.target.value})}
                      required
                    />
                  </div>
                  <div className="d-flex gap-2">
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2"></span>
                          Submitting...
                        </>
                      ) : (
                        "Submit Review"
                      )}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-outline-secondary"
                      onClick={() => setShowReviewForm(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="row">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h3 className="mb-0">
              Customer Reviews 
              <span className="badge bg-secondary ms-2">{reviews.length}</span>
            </h3>
            {reviews.length > 0 && (
              <button 
                className="btn btn-outline-primary"
                onClick={() => setShowReviewForm(!showReviewForm)}
              >
                <i className="bi bi-pencil-square me-1"></i>
                {showReviewForm ? "Cancel" : "Add Review"}
              </button>
            )}
          </div>
          
          {reviews.length === 0 ? (
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="bi bi-chat-text display-1 text-muted"></i>
                <h5 className="mt-3">No reviews yet</h5>
                <p className="text-muted mb-4">Be the first to review this restaurant!</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => setShowReviewForm(true)}
                >
                  <i className="bi bi-pencil-square me-1"></i>
                  Write First Review
                </button>
              </div>
            </div>
          ) : (
            reviews.map(review => (
              <div key={review.id} className="card mb-3">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h6 className="mb-1 fw-bold text-primary">
                        {review.userDisplayName || review.userEmail}
                      </h6>
                      <div className="text-warning">
                        {renderStars(review.rating)}
                        <span className="text-muted ms-2">({review.rating}/5)</span>
                      </div>
                    </div>
                    <small className="text-muted">
                      {review.createdAt?.toDate?.().toLocaleDateString() || 'Recently'}
                    </small>
                  </div>
                  <p className="mb-0">{review.comment}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}