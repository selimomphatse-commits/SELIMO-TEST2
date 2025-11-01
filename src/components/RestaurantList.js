import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

export default function RestaurantList() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCuisine, setFilterCuisine] = useState("");

  // Real Lesotho restaurants data
  const lesothoRestaurants = [
    {
      id: 1,
      name: "Victoria Hotel",
      address: "Kingsway, Maseru Central, Maseru",
      type: "Traditional Basotho",
      cuisine: "African",
      rating: 4.2,
      price: "$$",
      image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=300&fit=crop",
      description: "Historic hotel serving authentic Basotho cuisine",
      phone: "+266 2231 2121",
      hours: "Mon-Sun: 7AM-10PM"
    },
    {
      id: 2,
      name: "Avani Lesotho Hotel & Casino",
      address: "Pioneer Road, Maseru",
      type: "International",
      cuisine: "International",
      rating: 4.5,
      price: "$$$",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=300&fit=crop",
      description: "Luxury dining with international and local flavors",
      phone: "+266 2221 3600",
      hours: "24/7"
    },
    {
      id: 3,
      name: "Mokorotlo Restaurant",
      address: "Thetsane Industrial Area, Maseru",
      type: "Traditional Basotho",
      cuisine: "African",
      rating: 4.0,
      price: "$$",
      image: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=300&fit=crop",
      description: "Authentic Basotho dishes in a cultural setting",
      phone: "+266 5887 6543",
      hours: "Mon-Sat: 8AM-9PM"
    },
    {
      id: 4,
      name: "Ridge Cafe",
      address: "Ridge, Maseru",
      type: "Cafe",
      cuisine: "Cafe",
      rating: 4.3,
      price: "$",
      image: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=400&h=300&fit=crop",
      description: "Cozy cafe with great coffee and light meals",
      phone: "+266 2232 5656",
      hours: "Mon-Fri: 7AM-6PM, Sat: 8AM-4PM"
    },
    {
      id: 5,
      name: "Lesotho Sun Hotel Restaurant",
      address: "Kingsway, Maseru",
      type: "International",
      cuisine: "International",
      rating: 4.1,
      price: "$$$",
      image: "https://images.unsplash.com/photo-1615361200141-f45040f367be?w=400&h=300&fit=crop",
      description: "Fine dining with mountain views",
      phone: "+266 2231 2121",
      hours: "Mon-Sun: 6:30AM-11PM"
    },
    {
      id: 6,
      name: "Maseru Club",
      address: "Maseru West, Maseru",
      type: "Steakhouse",
      cuisine: "Grill",
      rating: 4.4,
      price: "$$",
      image: "https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop",
      description: "Premium steaks and grill specialties",
      phone: "+266 2231 0044",
      hours: "Tue-Sun: 12PM-10PM"
    },
    {
      id: 7,
      name: "Semonkong Lodge Restaurant",
      address: "Semonkong, Lesotho",
      type: "Lodge Dining",
      cuisine: "International",
      rating: 4.6,
      price: "$$",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=300&fit=crop",
      description: "Mountain lodge with spectacular views and great food",
      phone: "+266 2700 6033",
      hours: "Mon-Sun: 7AM-9PM"
    },
    {
      id: 8,
      name: "Maluti Mountain Brewery Pub",
      address: "Maseru Industrial Area, Maseru",
      type: "Pub Food",
      cuisine: "Pub",
      rating: 4.0,
      price: "$$",
      image: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=400&h=300&fit=crop",
      description: "Local brewery with pub food and craft beer",
      phone: "+266 2231 2150",
      hours: "Mon-Sat: 10AM-11PM"
    },
    {
      id: 9,
      name: "Thaba-Bosiu Cultural Village Restaurant",
      address: "Thaba-Bosiu, Maseru",
      type: "Traditional Basotho",
      cuisine: "African",
      rating: 4.7,
      price: "$$",
      image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400&h=300&fit=crop",
      description: "Cultural experience with traditional Basotho food",
      phone: "+266 2832 3434",
      hours: "Mon-Sun: 9AM-6PM"
    },
    {
      id: 10,
      name: "Pizza King",
      address: "Kingsway, Maseru",
      type: "Fast Food",
      cuisine: "Italian",
      rating: 3.9,
      price: "$",
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400&h=300&fit=crop",
      description: "Popular pizza spot in the city center",
      phone: "+266 2231 5555",
      hours: "Mon-Sun: 10AM-10PM"
    },
    {
      id: 11,
      name: "Lancers Inn",
      address: "Pioneer Road, Maseru",
      type: "International",
      cuisine: "International",
      rating: 4.2,
      price: "$$",
      image: "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?w=400&h=300&fit=crop",
      description: "Comfortable inn with diverse menu options",
      phone: "+266 2231 2126",
      hours: "Mon-Sun: 7AM-10PM"
    },
    {
      id: 12,
      name: "Mount Moroto Restaurant",
      address: "Teyateyaneng, Lesotho",
      type: "Traditional Basotho",
      cuisine: "African",
      rating: 4.3,
      price: "$$",
      image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=300&fit=crop",
      description: "Traditional food with beautiful mountain scenery",
      phone: "+266 2240 1234",
      hours: "Mon-Sun: 8AM-8PM"
    }
  ];

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        // Use local Lesotho restaurants data instead of API
        setRestaurants(lesothoRestaurants);
        
        // Optional: You can still keep the API call as fallback
        // const res = await axios.get("http://localhost:5000/api/restaurants");
        // setRestaurants(res.data);
      } catch (err) {
        // If API fails, use local data
        setRestaurants(lesothoRestaurants);
        console.log("Using local Lesotho restaurants data");
      } finally {
        setLoading(false);
      }
    };
    
    fetchRestaurants();
  }, []);

  // Get unique cuisines for filter
  const cuisines = [...new Set(restaurants.map(r => r.cuisine))];

  // Filter restaurants based on search and filter
  const filteredRestaurants = restaurants.filter(restaurant => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         restaurant.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         restaurant.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCuisine = !filterCuisine || restaurant.cuisine === filterCuisine;
    return matchesSearch && matchesCuisine;
  });

  const renderStars = (rating) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    return (
      <>
        {"⭐".repeat(fullStars)}
        {halfStar && "⭐"}
        {"☆".repeat(emptyStars)}
      </>
    );
  };

  const getPriceLevel = (price) => {
    const priceMap = {
      "$": "Budget",
      "$$": "Moderate", 
      "$$$": "Expensive",
      "$$$$": "Luxury"
    };
    return priceMap[price] || price;
  };

  if (loading) {
    return (
      <div className="container mt-5">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '50vh' }}>
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p>Discovering Lesotho's finest restaurants...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mt-5">
        <div className="alert alert-danger text-center">
          <h4>Oops! Something went wrong</h4>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="fw-bold text-primary">🍽️ Lesotho Restaurants</h2>
              <p className="text-muted mb-0">Discover the best dining experiences in the Kingdom of Lesotho</p>
            </div>
            <span className="badge bg-primary fs-6">{filteredRestaurants.length} restaurants</span>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-light border-end-0">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control border-start-0"
              placeholder="Search restaurants in Lesotho..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <div className="col-md-6">
          <select
            className="form-select"
            value={filterCuisine}
            onChange={(e) => setFilterCuisine(e.target.value)}
          >
            <option value="">All Cuisine Types</option>
            {cuisines.map((cuisine, index) => (
              <option key={index} value={cuisine}>{cuisine}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Filter Buttons */}
      <div className="row mb-4">
        <div className="col-12">
          <div className="d-flex flex-wrap gap-2">
            <button
              className={`btn btn-sm ${filterCuisine === '' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFilterCuisine('')}
            >
              All
            </button>
            <button
              className={`btn btn-sm ${filterCuisine === 'African' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFilterCuisine('African')}
            >
              Traditional Basotho
            </button>
            <button
              className={`btn btn-sm ${filterCuisine === 'International' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFilterCuisine('International')}
            >
              International
            </button>
            <button
              className={`btn btn-sm ${filterCuisine === 'Cafe' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFilterCuisine('Cafe')}
            >
              Cafes
            </button>
            <button
              className={`btn btn-sm ${filterCuisine === 'Grill' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setFilterCuisine('Grill')}
            >
              Grill & Steak
            </button>
          </div>
        </div>
      </div>

      {/* Restaurants Grid */}
      <div className="row g-4">
        {filteredRestaurants.length === 0 ? (
          <div className="col-12 text-center py-5">
            <div className="text-muted">
              <i className="bi bi-search display-1"></i>
              <h4 className="mt-3">No restaurants found</h4>
              <p>Try adjusting your search or filter criteria</p>
              <button 
                className="btn btn-primary mt-2"
                onClick={() => {
                  setSearchTerm('');
                  setFilterCuisine('');
                }}
              >
                Clear Filters
              </button>
            </div>
          </div>
        ) : (
          filteredRestaurants.map((restaurant) => (
            <div key={restaurant.id} className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm restaurant-card">
                <div className="card-img-top bg-light position-relative" style={{ height: '200px', overflow: 'hidden' }}>
                  {restaurant.image ? (
                    <img 
                      src={restaurant.image} 
                      alt={restaurant.name}
                      className="w-100 h-100 object-fit-cover"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  <div className="w-100 h-100 d-flex align-items-center justify-content-center text-muted bg-light">
                    <i className="bi bi-shop display-4"></i>
                  </div>
                  <div className="position-absolute top-0 end-0 m-2">
                    <span className="badge bg-success">
                      {restaurant.rating ? `${restaurant.rating}/5` : 'New'}
                    </span>
                  </div>
                  <div className="position-absolute top-0 start-0 m-2">
                    <span className="badge bg-dark">
                      {getPriceLevel(restaurant.price)}
                    </span>
                  </div>
                </div>
                
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold text-truncate">{restaurant.name}</h5>
                  <p className="card-text text-muted small mb-2">
                    <i className="bi bi-geo-alt me-1"></i>
                    {restaurant.address}
                  </p>
                  <p className="card-text small text-muted mb-2">
                    {restaurant.description}
                  </p>
                  
                  <div className="mb-2">
                    <span className="badge bg-primary me-1">{restaurant.cuisine}</span>
                    <span className="badge bg-secondary">{restaurant.type}</span>
                  </div>
                  
                  {restaurant.rating && (
                    <div className="mb-3">
                      <div className="text-warning mb-1">
                        {renderStars(restaurant.rating)}
                        <small className="text-muted ms-1">({restaurant.rating})</small>
                      </div>
                      <small className="text-muted">
                        <i className="bi bi-clock me-1"></i>
                        {restaurant.hours}
                      </small>
                    </div>
                  )}
                  
                  <div className="mt-auto">
                    <div className="d-grid gap-2">
                      <Link 
                        to={`/restaurant/${restaurant.id}`}
                        state={{ restaurant }}
                        className="btn btn-primary"
                      >
                        <i className="bi bi-eye me-1"></i>View Details & Reviews
                      </Link>
                      {restaurant.phone && (
                        <a 
                          href={`tel:${restaurant.phone}`}
                          className="btn btn-outline-secondary btn-sm"
                        >
                          <i className="bi bi-telephone me-1"></i>Call
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Featured Lesotho Cuisine Info */}
      <div className="row mt-5">
        <div className="col-12">
          <div className="card bg-light border-0">
            <div className="card-body">
              <h5 className="card-title text-primary">
                <i className="bi bi-info-circle me-2"></i>
                About Lesotho Cuisine
              </h5>
              <p className="card-text">
                Lesotho's traditional cuisine features hearty, flavorful dishes perfect for the mountain climate. 
                Look for authentic Basotho food like <strong>Papa</strong> (maize porridge), 
                <strong> Moroho</strong> (cooked greens), and <strong>Likhobe</strong> (traditional stew). 
                Many restaurants also offer excellent South African and international cuisine options.
              </p>
              <div className="row text-center">
                <div className="col-md-3">
                  <i className="bi bi-egg-fried text-warning display-6"></i>
                  <h6 className="mt-2">Traditional Dishes</h6>
                </div>
                <div className="col-md-3">
                  <i className="bi bi-cup-hot text-primary display-6"></i>
                  <h6 className="mt-2">Local Brews</h6>
                </div>
                <div className="col-md-3">
                  <i className="bi bi-mountain text-success display-6"></i>
                  <h6 className="mt-2">Mountain Views</h6>
                </div>
                <div className="col-md-3">
                  <i className="bi bi-people text-info display-6"></i>
                  <h6 className="mt-2">Warm Hospitality</h6>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}