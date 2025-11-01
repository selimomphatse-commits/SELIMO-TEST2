import React, { useEffect, useState } from "react";
import { collection, query, where, getDocs, orderBy, limit } from "firebase/firestore";
import { db, auth } from "../firebase";
import { Link, useNavigate } from "react-router-dom";

export default function Dashboard({ user }) {
  const [userReviews, setUserReviews] = useState([]);
  const [stats, setStats] = useState({ 
    totalReviews: 0, 
    averageRating: 0,
    ratingDistribution: {5: 0, 4: 0, 3: 0, 2: 0, 1: 0},
    recentActivity: 0
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchUserData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      // Fetch user's reviews
      const q = query(
        collection(db, "reviews"), 
        where("userEmail", "==", user.email),
        orderBy("createdAt", "desc")
      );
      const snapshot = await getDocs(q);
      const reviewsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setUserReviews(reviewsData);

      // Calculate stats
      const totalReviews = reviewsData.length;
      const averageRating = totalReviews > 0 
        ? (reviewsData.reduce((sum, review) => sum + review.rating, 0) / totalReviews).toFixed(1)
        : 0;

      // Calculate rating distribution
      const ratingDistribution = {5: 0, 4: 0, 3: 0, 2: 0, 1: 0};
      reviewsData.forEach(review => {
        if (review.rating && ratingDistribution[review.rating] !== undefined) {
          ratingDistribution[review.rating]++;
        }
      });

      // Calculate recent activity (reviews in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentActivity = reviewsData.filter(review => {
        const reviewDate = review.createdAt?.toDate?.() || new Date(review.createdAt);
        return reviewDate > thirtyDaysAgo;
      }).length;

      setStats({ 
        totalReviews, 
        averageRating, 
        ratingDistribution,
        recentActivity
      });

    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    if (!rating) return null;
    return (
      <span className="text-warning">
        {"⭐".repeat(Math.round(rating))}
      </span>
    );
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Recently';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      return 'Recently';
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 18) return "Good Afternoon";
    return "Good Evening";
  };

  const handleQuickAction = (action) => {
    switch (action) {
      case 'browse':
        navigate('/restaurants');
        break;
      case 'write':
        navigate('/restaurants');
        break;
      case 'reviews':
        navigate('/my-reviews');
        break;
      default:
        break;
    }
  };

  if (!user) {
    return (
      <div className="container mt-4">
        <div className="row justify-content-center">
          <div className="col-md-6">
            <div className="card">
              <div className="card-body text-center py-5">
                <i className="bi bi-person-x display-1 text-muted"></i>
                <h3 className="mt-3">Welcome to Foodie Reviews</h3>
                <p className="text-muted mb-4">Please sign in to view your personalized dashboard</p>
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
            <div className="spinner-border text-primary mb-3" style={{width: '3rem', height: '3rem'}}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Loading your dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      {/* Welcome Header */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h1 className="fw-bold text-primary mb-2">
                {getGreeting()}, {user.displayName || user.email.split('@')[0]}! 👋
              </h1>
              <p className="text-muted mb-0">
                Here's your foodie activity overview
              </p>
            </div>
            <div className="text-end">
              <div className="badge bg-primary fs-6 p-2">
                <i className="bi bi-star-fill me-1"></i>
                Foodie Level: {stats.totalReviews > 10 ? 'Expert' : stats.totalReviews > 5 ? 'Enthusiast' : 'Beginner'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title mb-3">Quick Actions</h5>
              <div className="row g-3">
                <div className="col-md-4">
                  <button 
                    className="btn btn-outline-primary w-100 h-100 py-3"
                    onClick={() => handleQuickAction('browse')}
                  >
                    <i className="bi bi-shop display-6 mb-2 d-block"></i>
                    Browse Restaurants
                  </button>
                </div>
                <div className="col-md-4">
                  <button 
                    className="btn btn-outline-success w-100 h-100 py-3"
                    onClick={() => handleQuickAction('write')}
                  >
                    <i className="bi bi-pencil-square display-6 mb-2 d-block"></i>
                    Write a Review
                  </button>
                </div>
                <div className="col-md-4">
                  <button 
                    className="btn btn-outline-info w-100 h-100 py-3"
                    onClick={() => handleQuickAction('reviews')}
                  >
                    <i className="bi bi-list-ul display-6 mb-2 d-block"></i>
                    My Reviews
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Stats Cards */}
      <div className="row mb-5">
        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Total Reviews</h6>
                  <h2 className="fw-bold text-primary">{stats.totalReviews}</h2>
                  <small className="text-muted">Lifetime contributions</small>
                </div>
                <div className="bg-primary rounded-circle p-3">
                  <i className="bi bi-chat-text fs-4 text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Average Rating</h6>
                  <h2 className="fw-bold text-success">{stats.averageRating}</h2>
                  <div className="mb-1">{renderStars(stats.averageRating)}</div>
                  <small className="text-muted">Your average score</small>
                </div>
                <div className="bg-success rounded-circle p-3">
                  <i className="bi bi-star-half fs-4 text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Recent Activity</h6>
                  <h2 className="fw-bold text-info">{stats.recentActivity}</h2>
                  <small className="text-muted">Last 30 days</small>
                </div>
                <div className="bg-info rounded-circle p-3">
                  <i className="bi bi-activity fs-4 text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-xl-3 col-md-6 mb-4">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title text-muted mb-2">Top Rating</h6>
                  <h2 className="fw-bold text-warning">
                    {Math.max(...Object.values(stats.ratingDistribution))}
                  </h2>
                  <small className="text-muted">Most given rating</small>
                </div>
                <div className="bg-warning rounded-circle p-3">
                  <i className="bi bi-award fs-4 text-white"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {/* Recent Reviews Section */}
        <div className="col-lg-8 mb-4">
          <div className="card h-100">
            <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-clock-history me-2"></i>
                Recent Activity
              </h5>
              <Link to="/my-reviews" className="btn btn-light btn-sm">
                View All <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
            <div className="card-body">
              {userReviews.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-chat-text display-1 text-muted mb-3"></i>
                  <h5>No Reviews Yet</h5>
                  <p className="text-muted mb-4">Start sharing your dining experiences with the community!</p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate('/restaurants')}
                  >
                    <i className="bi bi-shop me-2"></i>Browse Restaurants
                  </button>
                </div>
              ) : (
                <div className="list-group list-group-flush">
                  {userReviews.slice(0, 6).map((review, index) => (
                    <div key={review.id} className="list-group-item border-0 px-0">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <div className="d-flex align-items-center mb-1">
                            <h6 className="fw-bold mb-0 me-2">{review.restaurantName}</h6>
                            <span className="badge bg-primary">{review.rating}/5</span>
                          </div>
                          <div className="text-warning mb-2">
                            {renderStars(review.rating)}
                          </div>
                          <p className="text-muted mb-2 small">
                            {review.comment?.length > 120 
                              ? `${review.comment.substring(0, 120)}...` 
                              : review.comment
                            }
                          </p>
                          <small className="text-muted">
                            <i className="bi bi-calendar me-1"></i>
                            {formatDate(review.createdAt)}
                          </small>
                        </div>
                        <button 
                          className="btn btn-outline-primary btn-sm ms-3"
                          onClick={() => navigate(`/restaurant/${review.restaurantId}`)}
                        >
                          View
                        </button>
                      </div>
                      {index < userReviews.slice(0, 6).length - 1 && <hr className="my-3"/>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - Rating Distribution & Quick Stats */}
        <div className="col-lg-4">
          {/* Rating Distribution */}
          <div className="card mb-4">
            <div className="card-header bg-light">
              <h6 className="mb-0">
                <i className="bi bi-bar-chart me-2"></i>
                Your Rating Distribution
              </h6>
            </div>
            <div className="card-body">
              {[5, 4, 3, 2, 1].map(rating => (
                <div key={rating} className="mb-3">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="text-warning small">{"⭐".repeat(rating)}</span>
                    <small className="text-muted">
                      {stats.ratingDistribution[rating]} 
                      ({stats.totalReviews > 0 ? Math.round((stats.ratingDistribution[rating] / stats.totalReviews) * 100) : 0}%)
                    </small>
                  </div>
                  <div className="progress" style={{height: '8px'}}>
                    <div
                      className="progress-bar bg-warning"
                      style={{
                        width: `${(stats.ratingDistribution[rating] / stats.totalReviews) * 100}%`
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Achievement Card */}
          <div className="card mb-4">
            <div className="card-header bg-light">
              <h6 className="mb-0">
                <i className="bi bi-trophy me-2"></i>
                Your Achievements
              </h6>
            </div>
            <div className="card-body">
              <div className="d-flex align-items-center mb-3">
                <div className="bg-success rounded-circle p-2 me-3">
                  <i className="bi bi-pencil-square text-white"></i>
                </div>
                <div>
                  <small className="fw-bold d-block">First Review</small>
                  <small className="text-muted">
                    {stats.totalReviews > 0 ? 'Completed' : 'Write your first review'}
                  </small>
                </div>
              </div>
              <div className="d-flex align-items-center mb-3">
                <div className="bg-info rounded-circle p-2 me-3">
                  <i className="bi bi-star text-white"></i>
                </div>
                <div>
                  <small className="fw-bold d-block">5-Star Reviewer</small>
                  <small className="text-muted">
                    {stats.ratingDistribution[5] > 0 ? `${stats.ratingDistribution[5]} given` : 'Give a 5-star review'}
                  </small>
                </div>
              </div>
              <div className="d-flex align-items-center">
                <div className="bg-warning rounded-circle p-2 me-3">
                  <i className="bi bi-people text-white"></i>
                </div>
                <div>
                  <small className="fw-bold d-block">Community Contributor</small>
                  <small className="text-muted">
                    {stats.totalReviews >= 5 ? 'Active member' : `${5 - stats.totalReviews} more reviews needed`}
                  </small>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Tips */}
          <div className="card">
            <div className="card-header bg-light">
              <h6 className="mb-0">
                <i className="bi bi-lightbulb me-2"></i>
                Quick Tips
              </h6>
            </div>
            <div className="card-body">
              <ul className="list-unstyled small mb-0">
                <li className="mb-2">
                  <i className="bi bi-check-circle text-success me-2"></i>
                  Be specific in your reviews
                </li>
                <li className="mb-2">
                  <i className="bi bi-check-circle text-success me-2"></i>
                  Include both positives and areas for improvement
                </li>
                <li className="mb-0">
                  <i className="bi bi-check-circle text-success me-2"></i>
                  Rate honestly based on your experience
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}