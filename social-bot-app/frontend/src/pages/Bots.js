import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Table, Modal, Form, Alert, Badge, Spinner, ToggleButton } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEdit, faTrash, faPlay, faStop, faRobot } from '@fortawesome/free-solid-svg-icons';
import { botsAPI, accountsAPI } from '../services/api';

const Bots = () => {
  const [bots, setBots] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingBot, setEditingBot] = useState(null);
  const [formData, setFormData] = useState({
    account_id: '',
    name: '',
    follow_enabled: true,
    unfollow_enabled: true,
    like_enabled: false,
    comment_enabled: false,
    max_follows_per_day: 50,
    max_unfollows_per_day: 30,
    unfollow_after_days: 7,
    follow_keywords: '',
    follow_hashtags: '',
    follow_locations: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [botsResponse, accountsResponse] = await Promise.all([
        botsAPI.getBots(),
        accountsAPI.getAccounts()
      ]);
      setBots(botsResponse.data.bots);
      setAccounts(accountsResponse.data.accounts);
    } catch (err) {
      setError('Failed to load data');
      console.error('Bots error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Convert form data
      const botData = {
        ...formData,
        follow_keywords: formData.follow_keywords ? formData.follow_keywords.split(',').map(k => k.trim()) : [],
        follow_hashtags: formData.follow_hashtags ? formData.follow_hashtags.split(',').map(h => h.trim()) : [],
        follow_locations: formData.follow_locations ? formData.follow_locations.split(',').map(l => l.trim()) : []
      };

      if (editingBot) {
        await botsAPI.updateBot(editingBot.id, botData);
      } else {
        await botsAPI.createBot(botData);
      }
      fetchData();
      handleCloseModal();
    } catch (err) {
      setError('Failed to save bot');
      console.error('Save bot error:', err);
    }
  };

  const handleToggleBot = async (botId, currentStatus) => {
    try {
      await botsAPI.toggleBot(botId);
      fetchData(); // Refresh the list
    } catch (err) {
      setError(`Failed to ${currentStatus ? 'stop' : 'start'} bot`);
      console.error('Toggle bot error:', err);
    }
  };

  const handleDelete = async (botId) => {
    if (window.confirm('Are you sure you want to delete this bot?')) {
      try {
        await botsAPI.deleteBot(botId);
        fetchData();
      } catch (err) {
        setError('Failed to delete bot');
        console.error('Delete bot error:', err);
      }
    }
  };

  const handleOpenModal = (bot = null) => {
    if (bot) {
      setEditingBot(bot);
      setFormData({
        account_id: bot.account_id,
        name: bot.name,
        follow_enabled: bot.follow_enabled,
        unfollow_enabled: bot.unfollow_enabled,
        like_enabled: bot.like_enabled,
        comment_enabled: bot.comment_enabled,
        max_follows_per_day: bot.max_follows_per_day,
        max_unfollows_per_day: bot.max_unfollows_per_day,
        unfollow_after_days: bot.unfollow_after_days,
        follow_keywords: Array.isArray(bot.follow_keywords) ? bot.follow_keywords.join(', ') : '',
        follow_hashtags: Array.isArray(bot.follow_hashtags) ? bot.follow_hashtags.join(', ') : '',
        follow_locations: Array.isArray(bot.follow_locations) ? bot.follow_locations.join(', ') : ''
      });
    } else {
      setEditingBot(null);
      setFormData({
        account_id: '',
        name: '',
        follow_enabled: true,
        unfollow_enabled: true,
        like_enabled: false,
        comment_enabled: false,
        max_follows_per_day: 50,
        max_unfollows_per_day: 30,
        unfollow_after_days: 7,
        follow_keywords: '',
        follow_hashtags: '',
        follow_locations: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingBot(null);
  };

  const getAccountName = (accountId) => {
    const account = accounts.find(a => a.id === accountId);
    return account ? `${account.platform} - ${account.username}` : 'Unknown Account';
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
        <p className="mt-2">Loading bots...</p>
      </div>
    );
  }

  return (
    <div className="bots mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Bot Management</h1>
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Create Bot
        </Button>
      </div>

      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      <Card>
        <Card.Body>
          {bots.length === 0 ? (
            <Alert variant="info">
              No bots created yet. Click "Create Bot" to get started with automated social media management.
            </Alert>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Account</th>
                  <th>Status</th>
                  <th>Actions</th>
                  <th>Daily Limits</th>
                  <th>Created</th>
                  <th>Controls</th>
                </tr>
              </thead>
              <tbody>
                {bots.map((bot) => (
                  <tr key={bot.id}>
                    <td>
                      <FontAwesomeIcon icon={faRobot} className="me-2 text-primary" />
                      {bot.name}
                    </td>
                    <td>{getAccountName(bot.account_id)}</td>
                    <td>
                      <Badge bg={bot.is_active ? 'success' : 'secondary'}>
                        {bot.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>
                      <small>
                        {bot.follow_enabled && <Badge bg="info" className="me-1">Follow</Badge>}
                        {bot.unfollow_enabled && <Badge bg="warning" className="me-1">Unfollow</Badge>}
                        {bot.like_enabled && <Badge bg="danger" className="me-1">Like</Badge>}
                        {bot.comment_enabled && <Badge bg="success" className="me-1">Comment</Badge>}
                      </small>
                    </td>
                    <td>
                      <small>
                        {bot.max_follows_per_day} follows<br/>
                        {bot.max_unfollows_per_day} unfollows
                      </small>
                    </td>
                    <td>{new Date(bot.created_at).toLocaleDateString()}</td>
                    <td>
                      <Button
                        variant={bot.is_active ? 'outline-danger' : 'outline-success'}
                        size="sm"
                        className="me-2"
                        onClick={() => handleToggleBot(bot.id, bot.is_active)}
                      >
                        <FontAwesomeIcon icon={bot.is_active ? faStop : faPlay} />
                      </Button>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleOpenModal(bot)}
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(bot.id)}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card.Body>
      </Card>

      {/* Create/Edit Bot Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingBot ? 'Edit Bot' : 'Create New Bot'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Account *</Form.Label>
                  <Form.Select
                    value={formData.account_id}
                    onChange={(e) => setFormData({...formData, account_id: e.target.value})}
                    required
                  >
                    <option value="">Select Account</option>
                    {accounts.map(account => (
                      <option key={account.id} value={account.id}>
                        {account.platform} - {account.username}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Bot Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Max Follows per Day</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.max_follows_per_day}
                    onChange={(e) => setFormData({...formData, max_follows_per_day: parseInt(e.target.value)})}
                    min="1"
                    max="500"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Max Unfollows per Day</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.max_unfollows_per_day}
                    onChange={(e) => setFormData({...formData, max_unfollows_per_day: parseInt(e.target.value)})}
                    min="1"
                    max="200"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Unfollow After (Days)</Form.Label>
              <Form.Control
                type="number"
                value={formData.unfollow_after_days}
                onChange={(e) => setFormData({...formData, unfollow_after_days: parseInt(e.target.value)})}
                min="1"
                max="365"
              />
            </Form.Group>

            <h6>Bot Actions</h6>
            <Row className="mb-3">
              <Col md={3}>
                <Form.Check
                  type="checkbox"
                  label="Follow"
                  checked={formData.follow_enabled}
                  onChange={(e) => setFormData({...formData, follow_enabled: e.target.checked})}
                />
              </Col>
              <Col md={3}>
                <Form.Check
                  type="checkbox"
                  label="Unfollow"
                  checked={formData.unfollow_enabled}
                  onChange={(e) => setFormData({...formData, unfollow_enabled: e.target.checked})}
                />
              </Col>
              <Col md={3}>
                <Form.Check
                  type="checkbox"
                  label="Like"
                  checked={formData.like_enabled}
                  onChange={(e) => setFormData({...formData, like_enabled: e.target.checked})}
                />
              </Col>
              <Col md={3}>
                <Form.Check
                  type="checkbox"
                  label="Comment"
                  checked={formData.comment_enabled}
                  onChange={(e) => setFormData({...formData, comment_enabled: e.target.checked})}
                />
              </Col>
            </Row>

            <h6>Targeting Options</h6>
            <Form.Group className="mb-3">
              <Form.Label>Keywords (comma-separated)</Form.Label>
              <Form.Control
                type="text"
                value={formData.follow_keywords}
                onChange={(e) => setFormData({...formData, follow_keywords: e.target.value})}
                placeholder="e.g., technology, programming, ai"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Hashtags (comma-separated)</Form.Label>
              <Form.Control
                type="text"
                value={formData.follow_hashtags}
                onChange={(e) => setFormData({...formData, follow_hashtags: e.target.value})}
                placeholder="e.g., #tech, #coding, #ai"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Locations (comma-separated)</Form.Label>
              <Form.Control
                type="text"
                value={formData.follow_locations}
                onChange={(e) => setFormData({...formData, follow_locations: e.target.value})}
                placeholder="e.g., New York, London, Tokyo"
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingBot ? 'Update Bot' : 'Create Bot'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Bots;