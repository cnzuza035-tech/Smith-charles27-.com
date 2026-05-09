import React, { useState, useEffect } from 'react';
import { Row, Col, Card, Button, Table, Modal, Form, Alert, Badge, Spinner } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus, faEdit, faTrash, faTwitter, faInstagram, faVideo, faFacebook } from '@fortawesome/free-solid-svg-icons';
import { accountsAPI } from '../services/api';

const Accounts = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [formData, setFormData] = useState({
    platform: '',
    username: '',
    account_id: '',
    access_token: '',
    refresh_token: ''
  });

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const response = await accountsAPI.getAccounts();
      setAccounts(response.data.accounts);
    } catch (err) {
      setError('Failed to load accounts');
      console.error('Accounts error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAccount) {
        await accountsAPI.updateAccount(editingAccount.id, formData);
      } else {
        await accountsAPI.addAccount(formData);
      }
      fetchAccounts();
      handleCloseModal();
    } catch (err) {
      setError('Failed to save account');
      console.error('Save account error:', err);
    }
  };

  const handleDelete = async (accountId) => {
    if (window.confirm('Are you sure you want to delete this account?')) {
      try {
        await accountsAPI.deleteAccount(accountId);
        fetchAccounts();
      } catch (err) {
        setError('Failed to delete account');
        console.error('Delete account error:', err);
      }
    }
  };

  const handleOpenModal = (account = null) => {
    if (account) {
      setEditingAccount(account);
      setFormData({
        platform: account.platform,
        username: account.username,
        account_id: account.account_id || '',
        access_token: account.access_token || '',
        refresh_token: account.refresh_token || ''
      });
    } else {
      setEditingAccount(null);
      setFormData({
        platform: '',
        username: '',
        account_id: '',
        access_token: '',
        refresh_token: ''
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingAccount(null);
    setFormData({
      platform: '',
      username: '',
      account_id: '',
      access_token: '',
      refresh_token: ''
    });
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'twitter':
        return <FontAwesomeIcon icon={faTwitter} className="me-2 text-primary" />;
      case 'instagram':
        return <FontAwesomeIcon icon={faInstagram} className="me-2 text-danger" />;
      case 'tiktok':
        return <FontAwesomeIcon icon={faVideo} className="me-2" />;
      case 'facebook':
        return <FontAwesomeIcon icon={faFacebook} className="me-2 text-primary" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
        <p className="mt-2">Loading accounts...</p>
      </div>
    );
  }

  return (
    <div className="accounts mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Accounts</h1>
        <Button variant="primary" onClick={() => handleOpenModal()}>
          <FontAwesomeIcon icon={faPlus} className="me-2" />
          Add Account
        </Button>
      </div>

      {error && (
        <Alert variant="danger" className="mb-3">
          {error}
        </Alert>
      )}

      <Card>
        <Card.Body>
          {accounts.length === 0 ? (
            <Alert variant="info">
              No accounts added yet. Click "Add Account" to get started.
            </Alert>
          ) : (
            <Table responsive hover>
              <thead>
                <tr>
                  <th>Platform</th>
                  <th>Username</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account) => (
                  <tr key={account.id}>
                    <td>
                      {getPlatformIcon(account.platform)}
                      <span className="text-capitalize">{account.platform}</span>
                    </td>
                    <td>{account.username}</td>
                    <td>
                      <Badge bg={account.is_active ? 'success' : 'secondary'}>
                        {account.is_active ? 'Active' : 'Inactive'}
                      </Badge>
                    </td>
                    <td>{new Date(account.created_at).toLocaleDateString()}</td>
                    <td>
                      <Button
                        variant="outline-primary"
                        size="sm"
                        className="me-2"
                        onClick={() => handleOpenModal(account)}
                      >
                        <FontAwesomeIcon icon={faEdit} />
                      </Button>
                      <Button
                        variant="outline-danger"
                        size="sm"
                        onClick={() => handleDelete(account.id)}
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

      {/* Add/Edit Account Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingAccount ? 'Edit Account' : 'Add New Account'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Platform *</Form.Label>
                  <Form.Select
                    value={formData.platform}
                    onChange={(e) => setFormData({...formData, platform: e.target.value})}
                    required
                  >
                    <option value="">Select Platform</option>
                    <option value="twitter">Twitter</option>
                    <option value="instagram">Instagram</option>
                    <option value="tiktok">TikTok</option>
                    <option value="facebook">Facebook</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Username *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({...formData, username: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Account ID</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.account_id}
                    onChange={(e) => setFormData({...formData, account_id: e.target.value})}
                    placeholder="Platform-specific ID (optional)"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Access Token</Form.Label>
                  <Form.Control
                    type="password"
                    value={formData.access_token}
                    onChange={(e) => setFormData({...formData, access_token: e.target.value})}
                    placeholder="API access token"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Refresh Token</Form.Label>
              <Form.Control
                type="password"
                value={formData.refresh_token}
                onChange={(e) => setFormData({...formData, refresh_token: e.target.value})}
                placeholder="API refresh token (optional)"
              />
            </Form.Group>

            <Alert variant="info">
              <strong>Security Note:</strong> API credentials are stored securely and encrypted.
              Make sure to use read-only API keys when possible for security.
            </Alert>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingAccount ? 'Update Account' : 'Add Account'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </div>
  );
};

export default Accounts;