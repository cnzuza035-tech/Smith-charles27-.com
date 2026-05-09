import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Form, Alert, Spinner, Table } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartLine, faUsers, faHeart, faComment, faEye } from '@fortawesome/free-solid-svg-icons';
import { analyticsAPI, accountsAPI } from '../services/api';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  useEffect(() => {
    if (selectedAccount) {
      fetchAnalytics(selectedAccount);
    }
  }, [selectedAccount]);

  const fetchAccounts = async () => {
    try {
      const response = await accountsAPI.getAccounts();
      setAccounts(response.data.accounts);
      if (response.data.accounts.length > 0 && !selectedAccount) {
        setSelectedAccount(response.data.accounts[0].id);
      }
    } catch (err) {
      setError('Failed to load accounts');
      console.error('Accounts error:', err);
    }
  };

  const fetchAnalytics = async (accountId, days = 30) => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getAnalytics(accountId, days);
      setAnalytics(response.data);
    } catch (err) {
      setError('Failed to load analytics');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAccountChange = (e) => {
    setSelectedAccount(e.target.value);
  };

  const handleDaysChange = (e) => {
    if (selectedAccount) {
      fetchAnalytics(selectedAccount, parseInt(e.target.value));
    }
  };

  const prepareChartData = () => {
    if (!analytics?.daily_data) return null;

    const labels = analytics.daily_data.map(d => new Date(d.date).toLocaleDateString());
    const followersGained = analytics.daily_data.map(d => d.followers_gained);
    const followsSent = analytics.daily_data.map(d => d.follows_sent);
    const likesSent = analytics.daily_data.map(d => d.likes_sent);

    return {
      labels,
      datasets: [
        {
          label: 'Followers Gained',
          data: followersGained,
          borderColor: 'rgb(75, 192, 192)',
          backgroundColor: 'rgba(75, 192, 192, 0.2)',
          tension: 0.1
        },
        {
          label: 'Follows Sent',
          data: followsSent,
          borderColor: 'rgb(54, 162, 235)',
          backgroundColor: 'rgba(54, 162, 235, 0.2)',
          tension: 0.1
        },
        {
          label: 'Likes Sent',
          data: likesSent,
          borderColor: 'rgb(255, 99, 132)',
          backgroundColor: 'rgba(255, 99, 132, 0.2)',
          tension: 0.1
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Bot Performance Over Time'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  return (
    <div className="analytics mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Analytics</h1>
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Select Account</Form.Label>
                <Form.Select value={selectedAccount} onChange={handleAccountChange}>
                  <option value="">Choose an account...</option>
                  {accounts.map(account => (
                    <option key={account.id} value={account.id}>
                      {account.platform} - {account.username}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={4}>
              <Form.Group>
                <Form.Label>Time Period</Form.Label>
                <Form.Select onChange={handleDaysChange} defaultValue="30">
                  <option value="7">Last 7 days</option>
                  <option value="30">Last 30 days</option>
                  <option value="90">Last 90 days</option>
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      {!selectedAccount ? (
        <Alert variant="info">
          Please select an account to view analytics.
        </Alert>
      ) : loading ? (
        <div className="text-center mt-5">
          <Spinner animation="border" />
          <p className="mt-2">Loading analytics...</p>
        </div>
      ) : analytics ? (
        <>
          {/* Summary Cards */}
          <Row className="mb-4">
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <FontAwesomeIcon icon={faUsers} size="2x" className="text-primary mb-2" />
                  <h4>{analytics.summary.followers_gained}</h4>
                  <p className="text-muted mb-0">Followers Gained</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <FontAwesomeIcon icon={faUsers} size="2x" className="text-success mb-2" />
                  <h4>{analytics.summary.follows_sent}</h4>
                  <p className="text-muted mb-0">Follows Sent</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <FontAwesomeIcon icon={faHeart} size="2x" className="text-danger mb-2" />
                  <h4>{analytics.summary.likes_sent}</h4>
                  <p className="text-muted mb-0">Likes Sent</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="text-center h-100">
                <Card.Body>
                  <FontAwesomeIcon icon={faComment} size="2x" className="text-warning mb-2" />
                  <h4>{analytics.summary.comments_sent}</h4>
                  <p className="text-muted mb-0">Comments Sent</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Current Stats */}
          <Row className="mb-4">
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Current Account Stats</h5>
                </Card.Header>
                <Card.Body>
                  <Row>
                    <Col md={6}>
                      <div className="mb-3">
                        <strong>Total Followers:</strong><br/>
                        <span className="h4 text-primary">{analytics.latest_metrics.total_followers || 0}</span>
                      </div>
                    </Col>
                    <Col md={6}>
                      <div className="mb-3">
                        <strong>Total Following:</strong><br/>
                        <span className="h4 text-info">{analytics.latest_metrics.total_following || 0}</span>
                      </div>
                    </Col>
                  </Row>
                  <div>
                    <strong>Engagement Rate:</strong><br/>
                    <span className="h4 text-success">{analytics.latest_metrics.engagement_rate || 0}%</span>
                  </div>
                </Card.Body>
              </Card>
            </Col>
            <Col md={6}>
              <Card>
                <Card.Header>
                  <h5 className="mb-0">Net Growth</h5>
                </Card.Header>
                <Card.Body>
                  <div className="text-center">
                    <div className={`h1 ${analytics.summary.net_followers >= 0 ? 'text-success' : 'text-danger'}`}>
                      {analytics.summary.net_followers >= 0 ? '+' : ''}{analytics.summary.net_followers}
                    </div>
                    <p className="text-muted">Net followers gained/lost</p>
                    <small className="text-muted">
                      {analytics.summary.followers_lost} followers lost
                    </small>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Chart */}
          <Card className="mb-4">
            <Card.Body>
              <div className="analytics-chart">
                {prepareChartData() && (
                  <Line data={prepareChartData()} options={chartOptions} />
                )}
              </div>
            </Card.Body>
          </Card>

          {/* Daily Data Table */}
          <Card>
            <Card.Header>
              <h5 className="mb-0">Daily Performance</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive hover>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Followers Gained</th>
                    <th>Followers Lost</th>
                    <th>Follows Sent</th>
                    <th>Unfollows Sent</th>
                    <th>Likes Sent</th>
                    <th>Comments Sent</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.daily_data.map((day, index) => (
                    <tr key={index}>
                      <td>{new Date(day.date).toLocaleDateString()}</td>
                      <td className="text-success">+{day.followers_gained}</td>
                      <td className="text-danger">-{day.followers_lost}</td>
                      <td>{day.follows_sent}</td>
                      <td>{day.unfollows_sent}</td>
                      <td>{day.likes_sent}</td>
                      <td>{day.comments_sent}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </>
      ) : (
        <Alert variant="warning">
          No analytics data available for the selected account.
        </Alert>
      )}
    </div>
  );
};

export default Analytics;