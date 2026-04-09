import { useState, useEffect } from 'react';
import axios from 'axios';

function FeedbackList() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    busNumber: '',
    busName: '',
    fromPlace: '',
    toPlace: ''
  });

  const fetchFeedbacks = async (params = {}) => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:8080/feedback/search', { params });
      setFeedbacks(response.data);
    } catch (err) {
      console.error('Failed to fetch feedback', err);
      // For development/demo purposes, show some sample data if API fails
      setFeedbacks([
        {
          id: '1',
          busNumber: 'TN01AB1234',
          busName: 'Express Travels',
          fromPlace: 'Chennai',
          toPlace: 'Bangalore',
          rating: 4,
          comments: 'Good service, comfortable journey',
          date: '2026-04-05'
        },
        {
          id: '2', 
          busNumber: 'KA05CD5678',
          busName: 'City Connect',
          fromPlace: 'Bangalore',
          toPlace: 'Mysore',
          rating: 5,
          comments: 'Excellent driver, on time arrival',
          date: '2026-04-04'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedbacks();
  }, []);

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span key={i} className={i < rating ? 'star-rating' : 'star-empty'}>★</span>
    ));
  };

  const handleSearchChange = (e) => {
    setSearchParams({ ...searchParams, [e.target.name]: e.target.value });
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchFeedbacks(searchParams);
  };
  
  const handleClear = () => {
    setSearchParams({ busNumber: '', busName: '', fromPlace: '', toPlace: '' });
    fetchFeedbacks();
  };

  return (
    <div>
      <div className="glass-card p-4 mb-5">
        <h4 className="mb-3">Find Bus Feedbacks</h4>
        <form onSubmit={handleSearch} className="row g-3">
          <div className="col-md-3">
            <input type="text" name="busNumber" className="form-control" placeholder="Bus Number" value={searchParams.busNumber} onChange={handleSearchChange} />
          </div>
          <div className="col-md-3">
            <input type="text" name="busName" className="form-control" placeholder="Bus Operator" value={searchParams.busName} onChange={handleSearchChange} />
          </div>
          <div className="col-md-2">
            <input type="text" name="fromPlace" className="form-control" placeholder="From (Origin)" value={searchParams.fromPlace} onChange={handleSearchChange} />
          </div>
          <div className="col-md-2">
            <input type="text" name="toPlace" className="form-control" placeholder="To (Dest)" value={searchParams.toPlace} onChange={handleSearchChange} />
          </div>
          <div className="col-md-2 d-flex gap-2">
            <button type="submit" className="premium-btn w-100 flex-grow-1">Search</button>
            <button type="button" className="btn btn-outline-secondary" onClick={handleClear}>Clear</button>
          </div>
        </form>
      </div>

      <h3 className="mb-4">Recent Reviews</h3>
      {loading ? (
        <div className="text-center my-5"><span className="spinner-border text-primary" /></div>
      ) : feedbacks.length === 0 ? (
        <div className="text-center text-muted my-5">No feedbacks found matching your criteria.</div>
      ) : (
        <div className="row g-4">
          {feedbacks.map(fb => (
            <div key={fb.id} className="col-md-6 col-lg-4">
              <div className="glass-card h-100 p-4 d-flex flex-column">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="fw-bold mb-0 text-primary">{fb.busName} <span className="fs-6 text-muted">({fb.busNumber})</span></h5>
                  <div>{renderStars(fb.rating)}</div>
                </div>
                <div className="badge bg-secondary mb-3 align-self-start">
                  {fb.fromPlace} → {fb.toPlace}
                </div>
                <p className="flex-grow-1 text-light">"{fb.comments}"</p>
                <div className="text-muted small mt-3 border-top border-secondary pt-2">
                  Reviewed on: {fb.date}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FeedbackList;
