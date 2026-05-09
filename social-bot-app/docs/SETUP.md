# Setup Guide

## Prerequisites

- Python 3.8 or higher
- Node.js 16 or higher
- Git
- Virtual environment tool (venv, virtualenv, or conda)

## Installation Steps

### 1. Clone Repository

```bash
git clone <repository-url>
cd social-media-bot
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install
```

### 4. Environment Configuration

Create a `.env` file in the `backend` directory:

```env
# Flask Configuration
SECRET_KEY=your-super-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
DATABASE_URL=sqlite:///social_bot.db

# Development/Production
FLASK_ENV=development

# Social Media API Credentials
TWITTER_API_KEY=your-twitter-api-key
TWITTER_API_SECRET=your-twitter-api-secret
TWITTER_ACCESS_TOKEN=your-twitter-access-token
TWITTER_ACCESS_TOKEN_SECRET=your-twitter-access-token-secret

INSTAGRAM_USERNAME=your-instagram-username
INSTAGRAM_PASSWORD=your-instagram-password

TIKTOK_USERNAME=your-tiktok-username
TIKTOK_PASSWORD=your-tiktok-password

FACEBOOK_APP_ID=your-facebook-app-id
FACEBOOK_APP_SECRET=your-facebook-app-secret
FACEBOOK_ACCESS_TOKEN=your-facebook-access-token

# Bot Configuration
MAX_FOLLOWERS_PER_DAY=50
MAX_UNFOLLOWS_PER_DAY=30
BOT_SCHEDULER_INTERVAL=3600
```

### 5. Database Initialization

```bash
# From backend directory with virtual environment activated
python run.py
```

This will create the database tables automatically.

### 6. Platform API Setup

#### Twitter Setup
1. Go to [Twitter Developer Portal](https://developer.twitter.com/)
2. Create a new app
3. Generate API keys and tokens
4. Set app permissions to "Read and Write"
5. Add credentials to `.env` file

#### Instagram Setup
1. Use Instagram Business API or third-party automation tools
2. Obtain username and password (use app passwords for 2FA)
3. Add credentials to `.env` file

#### TikTok Setup
1. Register at [TikTok Developer](https://developers.tiktok.com/)
2. Create an app and get API credentials
3. Configure webhooks if needed
4. Add credentials to `.env` file

#### Facebook Setup
1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new app
3. Configure Graph API permissions
4. Generate access tokens
5. Add credentials to `.env` file

## Running the Application

### Development Mode

```bash
# Terminal 1: Backend
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python run.py

# Terminal 2: Frontend
cd frontend
npm start
```

### Production Mode

```bash
# Backend
cd backend
gunicorn --bind 0.0.0.0:5000 run:app

# Frontend (build for production)
cd frontend
npm run build
# Serve build directory with nginx/apache
```

## Testing

```bash
# Backend tests
cd backend
python -m pytest

# Frontend tests
cd frontend
npm test
```

## Troubleshooting

### Common Issues

1. **Import Errors**: Ensure virtual environment is activated
2. **Database Errors**: Check DATABASE_URL in .env file
3. **API Errors**: Verify platform credentials are correct
4. **Port Conflicts**: Change ports in run.py or package.json

### Logs

Check the following log files:
- Backend: Console output when running `python run.py`
- Frontend: Browser developer console
- Database: SQLite file permissions

## Next Steps

1. Create your first user account via the API or frontend
2. Add social media accounts in the dashboard
3. Configure and start your first bot
4. Monitor performance through analytics