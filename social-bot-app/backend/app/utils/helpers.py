import json
import os
from datetime import datetime, timedelta

def validate_json_field(field_value, field_name):
    """Validate and parse JSON field"""
    if not field_value:
        return []

    try:
        data = json.loads(field_value)
        if isinstance(data, list):
            return data
        else:
            return [data]
    except (json.JSONDecodeError, TypeError):
        print(f"Invalid JSON in {field_name}: {field_value}")
        return []

def calculate_engagement_rate(likes, comments, followers):
    """Calculate engagement rate"""
    if followers == 0:
        return 0.0

    total_interactions = likes + comments
    return (total_interactions / followers) * 100

def format_datetime(dt):
    """Format datetime for API responses"""
    if isinstance(dt, datetime):
        return dt.isoformat()
    return dt

def safe_get_env(key, default=None):
    """Safely get environment variable"""
    return os.getenv(key, default)

def validate_platform_credentials(platform, credentials):
    """Validate platform credentials format"""
    if platform == 'twitter':
        required = ['api_key', 'api_secret', 'access_token', 'access_token_secret']
    elif platform in ['instagram', 'tiktok']:
        required = ['username', 'password']
    elif platform == 'facebook':
        required = ['access_token']
    else:
        return False, "Unsupported platform"

    missing = [key for key in required if not credentials.get(key)]
    if missing:
        return False, f"Missing credentials: {', '.join(missing)}"

    return True, "Valid credentials"

def generate_random_delay(min_seconds=1, max_seconds=5):
    """Generate random delay for bot actions"""
    import random
    return random.uniform(min_seconds, max_seconds)

def clean_username(username):
    """Clean and validate username"""
    if not username:
        return None

    # Remove @ symbol and extra spaces
    username = username.strip().lstrip('@')

    # Basic validation
    if len(username) < 1 or len(username) > 100:
        return None

    return username

def is_within_schedule(start_time, end_time, timezone='UTC'):
    """Check if current time is within schedule"""
    from datetime import datetime
    import pytz

    if not start_time or not end_time:
        return True  # No schedule restriction

    try:
        tz = pytz.timezone(timezone)
        now = datetime.now(tz)

        current_time = now.time()

        if start_time <= end_time:
            # Same day schedule
            return start_time <= current_time <= end_time
        else:
            # Overnight schedule
            return current_time >= start_time or current_time <= end_time

    except Exception as e:
        print(f"Error checking schedule: {str(e)}")
        return True  # Default to allowing if there's an error