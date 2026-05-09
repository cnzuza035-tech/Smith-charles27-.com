import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Alert, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUsers, faRobot, faChartLine, faTwitter, faInstagram, faVideo, faFacebook } from '@fortawesome/free-solid-svg-icons';
import { analyticsAPI } from '../services/api';

const Dashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await analyticsAPI.getDashboardAnalytics();
      setAnalytics(response.data);
    } catch (err) {
      setError('Failed to load dashboard data');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'twitter':
        return <FontAwesomeIcon icon={faTwitter} className="platform-icon twitter-icon" />;
      case 'instagram':
        return <FontAwesomeIcon icon={faInstagram} className="platform-icon instagram-icon" />;
      case 'tiktok':
        return <FontAwesomeIcon icon={faVideo} className="platform-icon tiktok-icon" />;
      case 'facebook':
        return <FontAwesomeIcon icon={faFacebook} className="platform-icon facebook-icon" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
        <p className="mt-2">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="mt-3">
        {error}
      </Alert>
    );
  }

  return (
    <div className="dashboard mt-4">
      <h1 className="mb-4">Dashboard</h1>

      {/* Stats Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="stats-card text-white h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <Card.Title className="mb-0">Total Accounts</Card.Title>
                  <div className="stats-number">{analytics?.total_accounts || 0}</div>
                </div>
                <FontAwesomeIcon icon={faUsers} size="2x" />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="stats-card text-white h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <Card.Title className="mb-0">Active Bots</Card.Title>
                  <div className="stats-number">{analytics?.active_bots || 0}</div>
                </div>
                <FontAwesomeIcon icon={faRobot} size="2x" />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="stats-card text-white h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <Card.Title className="mb-0">Followers Gained</Card.Title>
                  <div className="stats-number">{analytics?.total_followers_gained || 0}</div>
                </div>
                <FontAwesomeIcon icon={faChartLine} size="2x" />
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col md={3}>
          <Card className="bg-success text-white h-100">
            <Card.Body>
              <div className="d-flex align-items-center">
                <div className="flex-grow-1">
                  <Card.Title className="mb-0">Success Rate</Card.Title>
                  <div className="stats-number">98%</div>
                </div>
                <FontAwesomeIcon icon={faChartLine} size="2x" />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Platform Breakdown */}
      <Row>
        <Col md={12}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Platform Performance (Last 7 Days)</h5>
            </Card.Header>
            <Card.Body>
              {analytics?.platforms && Object.keys(analytics.platforms).length > 0 ? (
                <Row>
                  {Object.entries(analytics.platforms).map(([platform, data]) => (
                    <Col md={3} key={platform} className="mb-3">
                      <Card className="h-100">
                        <Card.Body className="text-center">
                          {getPlatformIcon(platform)}
                          <h6 className="text-capitalize">{platform}</h6>
                          <div className="mb-2">
                            <strong>{data.followers_gained || 0}</strong> followers gained
                          </div>
                          <div className="mb-2">
                            <strong>{data.follows_sent || 0}</strong> follows sent
                          </div>
                          <div>
                            <strong>{data.likes_sent || 0}</strong> likes sent
                          </div>
                        </Card.Body>
                      </Card>
                    </Col>
                  ))}
                </Row>
              ) : (
                <Alert variant="info">
                  No platform data available yet. Add accounts and start bots to see performance metrics.
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Row className="mt-4">
        <Col md={12}>
          <Card>
            <Card.Header>
              <h5 className="mb-0">Quick Actions</h5>
            </Card.Header>
            <Card.Body>
              <Row>
                <Col md={3}>
                  <a href="/accounts" className="btn btn-primary w-100 mb-2">
                    Add Account
                  </a>
                </Col>
                <Col md={3}>
                  <a href="/bots" className="btn btn-success w-100 mb-2">
                    Create Bot
                  </a>
                </Col>
                <Col md={3}>
                  <a href="/analytics" className="btn btn-info w-100 mb-2">
                    View Analytics
                  </a>
                </Col>
                <Col md={3}>
                  <button className="btn btn-warning w-100 mb-2" disabled>
                    Export Data
                  </button>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;