import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

function AdminDashboard() {
  const [stats, setStats] = useState({ usersCount: 0, feedbackCount: 0 });
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [uRes, fRes, listRes] = await Promise.all([
        axios.get('http://localhost:8080/users/count'),
        axios.get('http://localhost:8080/feedback/count'),
        axios.get('http://localhost:8080/feedback')
      ]);

      setStats({ usersCount: uRes.data, feedbackCount: fRes.data });
      setFeedbacks(listRes.data);
    } catch (err) {
      console.error('Could not load dashboard data', err);
      // Fallback data for development
      setStats({ usersCount: 1, feedbackCount: 2 });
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
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDelete = async (id) => {
    if(!window.confirm('Are you sure you want to delete this feedback?')) return;
    
    try {
      await axios.delete(`http://localhost:8080/feedback/${id}`);
      fetchDashboardData();
    } catch(err) {
      alert('Failed to delete');
    }
  };

  // Process chart data
  const getRatingDistribution = () => {
    const ratingCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    feedbacks.forEach(fb => {
      const rating = parseInt(fb.rating);
      if (rating >= 1 && rating <= 5) {
        ratingCounts[rating]++;
      }
    });

    return {
      labels: ['1 Star', '2 Stars', '3 Stars', '4 Stars', '5 Stars'],
      datasets: [{
        data: Object.values(ratingCounts),
        backgroundColor: [
          '#ef4444', // red
          '#f97316', // orange
          '#eab308', // yellow
          '#22c55e', // green
          '#10b981', // emerald
        ],
        borderColor: [
          '#dc2626',
          '#ea580c',
          '#ca8a04',
          '#16a34a',
          '#059669',
        ],
        borderWidth: 1,
      }],
    };
  };

  const getPopularRoutes = () => {
    const routeCounts = {};
    feedbacks.forEach(fb => {
      const route = `${fb.fromPlace} → ${fb.toPlace}`;
      routeCounts[route] = (routeCounts[route] || 0) + 1;
    });

    const sortedRoutes = Object.entries(routeCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10);

    return {
      labels: sortedRoutes.map(([route]) => route),
      datasets: [{
        label: 'Number of Feedbacks',
        data: sortedRoutes.map(([,count]) => count),
        backgroundColor: 'rgba(79, 70, 229, 0.6)',
        borderColor: 'rgba(79, 70, 229, 1)',
        borderWidth: 1,
      }],
    };
  };

  const getFeedbackOverTime = () => {
    const monthlyCounts = {};
    feedbacks.forEach(fb => {
      const date = new Date(fb.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyCounts[monthKey] = (monthlyCounts[monthKey] || 0) + 1;
    });

    const sortedMonths = Object.keys(monthlyCounts).sort();

    return {
      labels: sortedMonths.map(month => {
        const [year, monthNum] = month.split('-');
        return `${year}-${monthNum}`;
      }),
      datasets: [{
        label: 'Feedback Count',
        data: sortedMonths.map(month => monthlyCounts[month]),
        borderColor: 'rgba(16, 185, 129, 1)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        fill: true,
      }],
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: 'var(--text-main)',
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: 'var(--text-muted)',
        },
        grid: {
          color: 'var(--border)',
        },
      },
      y: {
        ticks: {
          color: 'var(--text-muted)',
        },
        grid: {
          color: 'var(--border)',
        },
      },
    },
  };

  const pieOptions = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: 'var(--text-main)',
        },
      },
    },
  };

  return (
    <div className="container">
      <h2 className="mb-4">Admin Dashboard</h2>
      
      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row mb-5">
        <div className="col-md-6">
          <div className="glass-card p-4 stat-card d-flex align-items-center justify-content-between">
            <div>
                <h5 className="text-muted">Total Registered Users</h5>
                <h2 className="fw-bold text-primary mb-0">{stats.usersCount}</h2>
            </div>
            <div className="stat-icon">👥</div>
          </div>
        </div>
        <div className="col-md-6 mt-4 mt-md-0">
          <div className="glass-card p-4 stat-card d-flex align-items-center justify-content-between">
             <div>
                <h5 className="text-muted">Total Feedback Entries</h5>
                <h2 className="fw-bold text-secondary mb-0">{stats.feedbackCount}</h2>
            </div>
            <div className="stat-icon text-secondary">📝</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="row mb-5">
        <div className="col-lg-6 mb-4">
          <div className="glass-card p-4">
            <h4 className="mb-4">Rating Distribution</h4>
            {feedbacks.length > 0 ? (
              <Pie data={getRatingDistribution()} options={pieOptions} />
            ) : (
              <div className="text-center py-4 text-muted">No data available</div>
            )}
          </div>
        </div>
        <div className="col-lg-6 mb-4">
          <div className="glass-card p-4">
            <h4 className="mb-4">Popular Routes</h4>
            {feedbacks.length > 0 ? (
              <Bar data={getPopularRoutes()} options={chartOptions} />
            ) : (
              <div className="text-center py-4 text-muted">No data available</div>
            )}
          </div>
        </div>
      </div>

      <div className="row mb-5">
        <div className="col-12">
          <div className="glass-card p-4">
            <h4 className="mb-4">Feedback Trends Over Time</h4>
            {feedbacks.length > 0 ? (
              <Line data={getFeedbackOverTime()} options={chartOptions} />
            ) : (
              <div className="text-center py-4 text-muted">No data available</div>
            )}
          </div>
        </div>
      </div>

      <div className="glass-card p-4">
        <h4 className="mb-4">Feedback Management</h4>
        {loading ? (
            <div className="text-center py-4"><span className="spinner-border text-primary" /></div>
        ) : (
            <div className="table-responsive">
            <table className="table table-dark table-hover mb-0">
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Bus Op / No</th>
                    <th>Route</th>
                    <th>Rating</th>
                    <th>Date</th>
                    <th>Action</th>
                </tr>
                </thead>
                <tbody>
                {feedbacks.length === 0 ? (
                    <tr><td colSpan="6" className="text-center py-4">No feedback available.</td></tr>
                ) : feedbacks.map(fb => (
                    <tr key={fb.id}>
                    <td>#{fb.id}</td>
                    <td>{fb.busName} ({fb.busNumber})</td>
                    <td>{fb.fromPlace} - {fb.toPlace}</td>
                    <td>{fb.rating} ★</td>
                    <td>{fb.date}</td>
                    <td>
                        <button 
                         className="btn btn-sm btn-outline-danger" 
                         onClick={() => handleDelete(fb.id)}
                        >
                            Delete
                        </button>
                    </td>
                    </tr>
                ))}
                </tbody>
            </table>
            </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
