import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";
import { db, auth } from "../firebase";

export default function Home({ user }) {
  const [featuredRestaurants, setFeaturedRestaurants] = useState([]);
  const [recentReviews, setRecentReviews] = useState([]);
  const [stats, setStats] = useState({ restaurants: 0, reviews: 0, users: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    try {
      // Fetch featured restaurants (first 6 from our local data)
      const featured = [
        {
          id: 1,
          name: "Victoria Hotel",
          type: "Traditional Basotho",
          rating: 4.2,
          image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
          description: "Historic hotel serving authentic Basotho cuisine"
        },
        {
          id: 2,
          name: "Avani Lesotho Hotel & Casino",
          type: "International",
          rating: 4.5,
          image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
          description: "Luxury dining with international flavors"
        },
        {
          id: 3,
          name: "Mokorotlo Restaurant",
          type: "Traditional Basotho",
          rating: 4.0,
          image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop",
          description: "Authentic Basotho dishes in cultural setting"
        },
        {
          id: 4,
          name: "Ridge Cafe",
          type: "Cafe",
          rating: 4.3,
          image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=300&fit=crop",
          description: "Cozy cafe with great coffee and light meals"
        },
        {
          id: 5,
          name: "Lesotho Sun Hotel Restaurant",
          type: "International",
          rating: 4.1,
          image: "https://images.unsplash.com/photo-1615361200141-f45040f367be?w=400&h=300&fit=crop",
          description: "Fine dining with mountain views"
        },
        {
          id: 6,
          name: "Maseru Club",
          type: "Steakhouse",
          rating: 4.4,
          image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop",
          description: "Premium steaks and grill specialties"
        }
      ];

      // Fetch recent reviews
      const reviewsQuery = query(
        collection(db, "reviews"),
        orderBy("createdAt", "desc"),
        limit(4)
      );
      const reviewsSnapshot = await getDocs(reviewsQuery);
      const recentReviewsData = reviewsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Calculate stats
      const restaurantsCount = 12; // From our local data
      const reviewsCount = reviewsSnapshot.size;
      //const usersCount = reviewsData.length > 0 ? new Set(recentReviewsData.map(r => r.userEmail)).size : 0;

      setFeaturedRestaurants(featured);
      setRecentReviews(recentReviewsData);
      setStats({
        restaurants: restaurantsCount,
       // reviews: reviewsCount,
       // users: usersCount
      });

    } catch (error) {
      console.error("Error fetching home data:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return "⭐".repeat(Math.round(rating));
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

  const handleGetStarted = () => {
    if (user) {
      navigate("/restaurants");
    } else {
      navigate("/auth");
    }
  };

  if (loading) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <div className="text-center">
          <div className="spinner-border text-primary mb-3" style={{width: '3rem', height: '3rem'}}>
            <span className="visually-hidden">Loading...</span>
          </div>
          <p>Loading delicious content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section bg-dark text-white py-5">
        <div className="container">
          <div className="row align-items-center min-vh-50">
            <div className="col-lg-6">
              <div className="hero-content">
                <h1 className="display-4 fw-bold mb-4">
                  Discover Lesotho's 
                  <span className="text-primary"> Finest</span> 
                  Restaurants
                </h1>
                <p className="lead mb-4">
                  Join our community of food lovers in the Kingdom of Lesotho. 
                  Share your dining experiences, discover hidden gems, and help others 
                  find their next favorite meal.
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <button 
                    className="btn btn-primary btn-lg px-4 py-3 fw-semibold"
                    onClick={handleGetStarted}
                  >
                    <i className="bi bi-arrow-right me-2"></i>
                    {user ? "Explore Restaurants" : "Get Started Free"}
                  </button>
                  <Link 
                    to="/all-reviews" 
                    className="btn btn-outline-light btn-lg px-4 py-3 fw-semibold"
                  >
                    <i className="bi bi-chat-dots me-2"></i>
                    Read Reviews
                  </Link>
                </div>
                <div className="mt-4 d-flex flex-wrap gap-4">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-shop fs-4 text-primary me-2"></i>
                    <div>
                      <div className="fw-bold fs-5">{stats.restaurants}+</div>
                      <small className="text-light">Restaurants</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="bi bi-chat-text fs-4 text-primary me-2"></i>
                    <div>
                      <div className="fw-bold fs-5">{stats.reviews}+</div>
                      <small className="text-light">Reviews</small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center">
                    <i className="bi bi-people fs-4 text-primary me-2"></i>
                    <div>
                      <div className="fw-bold fs-5">{stats.users}+</div>
                      <small className="text-light">Food Lovers</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-image text-center">
                <div className="position-relative">
                  <img 
                    src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop" 
                    alt="Fine Dining in Lesotho" 
                    className="img-fluid rounded-3 shadow-lg"
                  />
                  <div className="position-absolute bottom-0 start-0 m-3">
                    <div className="bg-primary text-white rounded-pill px-3 py-1">
                      <i className="bi bi-star-fill me-1"></i>
                      Rated 4.5+ by Foodies
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section py-5 bg-light">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Why Join Foodie Reviews?</h2>
            <p className="lead text-muted">Discover what makes us the go-to platform for food lovers in Lesotho</p>
          </div>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100 text-center">
                <div className="card-body p-4">
                  <div className="feature-icon bg-primary rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{width: '80px', height: '80px'}}>
                    <i className="bi bi-shop fs-2 text-white"></i>
                  </div>
                  <h5 className="fw-bold">Discover Restaurants</h5>
                  <p className="text-muted">
                    Explore the best dining spots in Lesotho, from traditional Basotho cuisine to international flavors.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100 text-center">
                <div className="card-body p-4">
                  <div className="feature-icon bg-success rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{width: '80px', height: '80px'}}>
                    <i className="bi bi-pencil-square fs-2 text-white"></i>
                  </div>
                  <h5 className="fw-bold">Share Experiences</h5>
                  <p className="text-muted">
                    Write detailed reviews, rate your experiences, and help fellow food lovers make great choices.
                  </p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card border-0 shadow-sm h-100 text-center">
                <div className="card-body p-4">
                  <div className="feature-icon bg-warning rounded-circle mx-auto mb-3 d-flex align-items-center justify-content-center" style={{width: '80px', height: '80px'}}>
                    <i className="bi bi-people fs-2 text-white"></i>
                  </div>
                  <h5 className="fw-bold">Join Community</h5>
                  <p className="text-muted">
                    Connect with other food enthusiasts and become part of Lesotho's growing food community.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Restaurants */}
      <section className="restaurants-section py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-5">
            <div>
              <h2 className="fw-bold">Featured Restaurants</h2>
              <p className="text-muted mb-0">Popular dining spots in Lesotho</p>
            </div>
            <Link to="/restaurants" className="btn btn-outline-primary">
              View All <i className="bi bi-arrow-right ms-1"></i>
            </Link>
          </div>
          <div className="row g-4">
            {featuredRestaurants.map(restaurant => (
              <div key={restaurant.id} className="col-md-6 col-lg-4">
                <div className="card h-100 shadow-sm restaurant-card">
                  <div className="card-img-top position-relative" style={{height: '200px', overflow: 'hidden'}}>
                    <img 
                      src={restaurant.image} 
                      alt={restaurant.name}
                      className="w-100 h-100 object-fit-cover"
                    />
                    <div className="position-absolute top-0 end-0 m-2">
                      <span className="badge bg-success">
                        {restaurant.rating} ⭐
                      </span>
                    </div>
                  </div>
                  <div className="card-body d-flex flex-column">
                    <h5 className="card-title fw-bold">{restaurant.name}</h5>
                    <p className="card-text text-muted small flex-grow-1">
                      {restaurant.description}
                    </p>
                    <div className="mt-auto">
                      <span className="badge bg-primary me-1">{restaurant.type}</span>
                      <div className="mt-2">
                        <Link 
                          to={`/restaurant/${restaurant.id}`}
                          className="btn btn-primary btn-sm w-100"
                        >
                          View Details & Reviews
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Reviews */}
      {recentReviews.length > 0 && (
        <section className="reviews-section py-5 bg-light">
          <div className="container">
            <div className="d-flex justify-content-between align-items-center mb-5">
              <div>
                <h2 className="fw-bold">Recent Reviews</h2>
                <p className="text-muted mb-0">See what others are saying</p>
              </div>
              <Link to="/all-reviews" className="btn btn-outline-primary">
                View All Reviews <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
            <div className="row g-4">
              {recentReviews.map(review => (
                <div key={review.id} className="col-md-6 col-lg-3">
                  <div className="card h-100 shadow-sm">
                    <div className="card-body">
                      <div className="text-warning mb-2">
                        {review.rating && "⭐".repeat(Math.round(review.rating))}
                      </div>
                      <p className="card-text small text-muted mb-3">
                        "{review.comment?.substring(0, 100)}{review.comment?.length > 100 ? '...' : ''}"
                      </p>
                      <div className="mt-auto">
                        <h6 className="fw-bold text-primary mb-1">
                          {review.restaurantName}
                        </h6>
                        <small className="text-muted">
                          By {review.userDisplayName || review.userEmail}
                        </small>
                        <div className="mt-2">
                          <small className="text-muted">
                            {formatDate(review.createdAt)}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="cta-section py-5 bg-primary text-white">
        <div className="container">
          <div className="row justify-content-center text-center">
            <div className="col-lg-8">
              <h2 className="fw-bold mb-3">Ready to Share Your Experience?</h2>
              <p className="lead mb-4">
                Join thousands of food lovers in Lesotho who are discovering and reviewing amazing restaurants.
              </p>
              <div className="d-flex justify-content-center flex-wrap gap-3">
                {user ? (
                  <>
                    <Link to="/restaurants" className="btn btn-light btn-lg px-4">
                      <i className="bi bi-shop me-2"></i>Browse Restaurants
                    </Link>
                    <Link to="/all-reviews" className="btn btn-outline-light btn-lg px-4">
                      <i className="bi bi-chat-dots me-2"></i>Read Reviews
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/auth" className="btn btn-light btn-lg px-4">
                      <i className="bi bi-person-plus me-2"></i>Sign Up Free
                    </Link>
                    <Link to="/restaurants" className="btn btn-outline-light btn-lg px-4">
                      <i className="bi bi-eye me-2"></i>Explore First
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cuisine Types */}
      <section className="cuisine-section py-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold">Explore Lesotho Cuisine</h2>
            <p className="text-muted">Discover the diverse flavors of the Kingdom</p>
          </div>
          <div className="row g-4 text-center">
            <div className="col-md-3 col-6">
              <div className="card border-0 bg-transparent">
                <div className="card-body">
                  <i className="bi bi-egg-fried display-4 text-warning mb-3"></i>
                  <h6>Traditional Basotho</h6>
                  <small className="text-muted">Papa, Moroho, Likhobe</small>
                </div>
              </div>
            </div>
            <div className="col-md-3 col-6">
              <div className="card border-0 bg-transparent">
                <div className="card-body">
                  <i className="bi bi-cup-hot display-4 text-primary mb-3"></i>
                  <h6>Cafes & Brews</h6>
                  <small className="text-muted">Coffee, Tea, Local Brews</small>
                </div>
              </div>
            </div>
            <div className="col-md-3 col-6">
              <div className="card border-0 bg-transparent">
                <div className="card-body">
                  <i className="bi bi-fire display-4 text-danger mb-3"></i>
                  <h6>Grill & Steak</h6>
                  <small className="text-muted">Braai, Steaks, Grilled Meat</small>
                </div>
              </div>
            </div>
            <div className="col-md-3 col-6">
              <div className="card border-0 bg-transparent">
                <div className="card-body">
                  <i className="bi bi-globe display-4 text-success mb-3"></i>
                  <h6>International</h6>
                  <small className="text-muted">Global Cuisine</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}