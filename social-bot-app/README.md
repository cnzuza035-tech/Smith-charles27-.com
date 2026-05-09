# Social Media Bot Application

A comprehensive social media automation platform that helps manage and grow your presence across multiple platforms including Twitter, Instagram, TikTok, and Facebook.

## Features

- **Multi-Platform Support**: Manage accounts on Twitter, Instagram, TikTok, and Facebook
- **Automated Follow/Unfollow**: Smart follower growth strategies
- **Content Engagement**: Automated liking and commenting
- **Analytics Dashboard**: Track performance and growth metrics
- **Scheduled Operations**: Run bots at optimal times
- **Web Dashboard**: User-friendly interface for bot management
- **API-Driven**: RESTful API for integrations

## Tech Stack

### Backend
- **Python Flask**: REST API server
- **SQLAlchemy**: Database ORM
- **JWT**: Authentication
- **APScheduler**: Background job scheduling
- **Social Media APIs**: Platform-specific integrations

### Frontend
- **React**: User interface
- **Bootstrap**: Styling framework
- **Chart.js**: Data visualization
- **Axios**: HTTP client

## Quick Start

### Prerequisites
- Python 3.8+
- Node.js 16+
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd social-media-bot
   ```

2. **Backend Setup**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   ```

4. **Environment Configuration**
   Create `.env` file in backend directory:
   ```env
   SECRET_KEY=your-secret-key
   JWT_SECRET_KEY=your-jwt-secret
   DATABASE_URL=sqlite:///social_bot.db

   # Social Media API Keys
   TWITTER_API_KEY=your-twitter-api-key
   TWITTER_API_SECRET=your-twitter-api-secret
   # Add other platform credentials
   ```

5. **Run the Application**
   ```bash
   # Backend (Terminal 1)
   cd backend
   python run.py

   # Frontend (Terminal 2)
   cd frontend
   npm start
   ```

6. **Access the Dashboard**
   Open http://localhost:3000 in your browser

## API Documentation

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile

### Accounts
- `GET /api/accounts/` - List user accounts
- `POST /api/accounts/` - Add new account
- `PUT /api/accounts/{id}` - Update account
- `DELETE /api/accounts/{id}` - Delete account

### Bots
- `GET /api/bots/` - List user bots
- `POST /api/bots/` - Create new bot
- `PUT /api/bots/{id}` - Update bot
- `POST /api/bots/{id}/toggle` - Start/stop bot
- `DELETE /api/bots/{id}` - Delete bot

### Analytics
- `GET /api/analytics/{account_id}` - Get account analytics
- `GET /api/analytics/dashboard` - Get dashboard summary

## Security Considerations

- Store API keys securely using environment variables
- Use read-only API permissions when possible
- Implement rate limiting to avoid platform restrictions
- Regularly rotate API credentials
- Monitor bot activity for compliance

## Platform-Specific Setup

### Twitter
1. Create Twitter Developer Account
2. Generate API keys and tokens
3. Set read/write permissions

### Instagram
1. Use Instagram Business API or third-party libraries
2. Obtain access tokens
3. Configure bot permissions

### TikTok
1. Register for TikTok Developer Program
2. Get API credentials
3. Set up webhooks for automation

### Facebook
1. Create Facebook App
2. Configure Graph API permissions
3. Generate access tokens

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Disclaimer

This tool is for educational and legitimate social media management purposes only. Users are responsible for complying with each platform's Terms of Service and API usage policies. Automated actions may violate platform policies and could result in account suspension.