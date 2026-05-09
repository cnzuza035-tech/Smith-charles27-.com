# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All API endpoints except authentication require a JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Endpoints

### Authentication

#### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "message": "User created successfully",
  "user": {
    "id": "integer",
    "username": "string",
    "email": "string",
    "created_at": "string",
    "updated_at": "string"
  }
}
```

#### POST /auth/login
Authenticate user and get JWT token.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "access_token": "string",
  "user": {
    "id": "integer",
    "username": "string",
    "email": "string",
    "created_at": "string",
    "updated_at": "string"
  }
}
```

#### GET /auth/profile
Get current user profile.

**Response:**
```json
{
  "user": {
    "id": "integer",
    "username": "string",
    "email": "string",
    "created_at": "string",
    "updated_at": "string"
  }
}
```

### Accounts

#### GET /accounts/
Get all user accounts.

**Response:**
```json
{
  "accounts": [
    {
      "id": "integer",
      "platform": "string",
      "username": "string",
      "account_id": "string",
      "is_active": "boolean",
      "created_at": "string",
      "updated_at": "string"
    }
  ]
}
```

#### POST /accounts/
Add a new social media account.

**Request Body:**
```json
{
  "platform": "string",
  "username": "string",
  "account_id": "string (optional)",
  "access_token": "string (optional)",
  "refresh_token": "string (optional)"
}
```

**Response:**
```json
{
  "message": "Account added successfully",
  "account": {
    "id": "integer",
    "platform": "string",
    "username": "string",
    "account_id": "string",
    "is_active": "boolean",
    "created_at": "string",
    "updated_at": "string"
  }
}
```

#### PUT /accounts/{account_id}
Update an existing account.

**Request Body:**
```json
{
  "username": "string",
  "account_id": "string",
  "access_token": "string",
  "refresh_token": "string",
  "is_active": "boolean"
}
```

#### DELETE /accounts/{account_id}
Delete an account.

### Bots

#### GET /bots/
Get all user bots.

**Response:**
```json
{
  "bots": [
    {
      "id": "integer",
      "account_id": "integer",
      "name": "string",
      "is_active": "boolean",
      "follow_enabled": "boolean",
      "unfollow_enabled": "boolean",
      "like_enabled": "boolean",
      "comment_enabled": "boolean",
      "max_follows_per_day": "integer",
      "max_unfollows_per_day": "integer",
      "unfollow_after_days": "integer",
      "schedule_start_time": "string",
      "schedule_end_time": "string",
      "schedule_timezone": "string",
      "created_at": "string",
      "updated_at": "string"
    }
  ]
}
```

#### POST /bots/
Create a new bot.

**Request Body:**
```json
{
  "account_id": "integer",
  "name": "string",
  "follow_enabled": "boolean",
  "unfollow_enabled": "boolean",
  "like_enabled": "boolean",
  "comment_enabled": "boolean",
  "max_follows_per_day": "integer",
  "max_unfollows_per_day": "integer",
  "unfollow_after_days": "integer",
  "follow_keywords": ["string"],
  "follow_hashtags": ["string"],
  "follow_locations": ["string"]
}
```

#### PUT /bots/{bot_id}
Update an existing bot.

**Request Body:** Same as create bot.

#### POST /bots/{bot_id}/toggle
Start or stop a bot.

**Response:**
```json
{
  "message": "Bot started/stopped successfully",
  "bot": { ... }
}
```

#### DELETE /bots/{bot_id}
Delete a bot.

### Analytics

#### GET /analytics/{account_id}
Get analytics for a specific account.

**Query Parameters:**
- `days` (integer, default: 30): Number of days to look back

**Response:**
```json
{
  "account_id": "integer",
  "platform": "string",
  "period_days": "integer",
  "summary": {
    "followers_gained": "integer",
    "followers_lost": "integer",
    "net_followers": "integer",
    "follows_sent": "integer",
    "unfollows_sent": "integer",
    "likes_sent": "integer",
    "comments_sent": "integer"
  },
  "latest_metrics": {
    "total_followers": "integer",
    "total_following": "integer",
    "engagement_rate": "float"
  },
  "daily_data": [
    {
      "date": "string",
      "followers_gained": "integer",
      "followers_lost": "integer",
      "follows_sent": "integer",
      "unfollows_sent": "integer",
      "likes_sent": "integer",
      "comments_sent": "integer"
    }
  ]
}
```

#### GET /analytics/dashboard
Get dashboard summary analytics.

**Response:**
```json
{
  "total_accounts": "integer",
  "active_bots": "integer",
  "total_followers_gained": "integer",
  "platforms": {
    "twitter": {
      "followers_gained": "integer",
      "follows_sent": "integer",
      "likes_sent": "integer"
    },
    "instagram": { ... },
    "tiktok": { ... },
    "facebook": { ... }
  }
}
```

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "message": "Error description"
}
```

Common HTTP status codes:
- `200`: Success
- `201`: Created
- `400`: Bad Request
- `401`: Unauthorized
- `404`: Not Found
- `409`: Conflict
- `500`: Internal Server Error

## Rate Limiting

- Authentication endpoints: 10 requests per minute
- Bot management: 100 requests per hour
- Analytics: 500 requests per hour

## Data Formats

- All dates are in ISO 8601 format
- Boolean values are true/false
- Arrays are used for lists of strings (keywords, hashtags, locations)