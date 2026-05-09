from app import db
from datetime import datetime

class BotConfig(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    account_id = db.Column(db.Integer, db.ForeignKey('account.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    is_active = db.Column(db.Boolean, default=False)

    # Bot settings
    follow_enabled = db.Column(db.Boolean, default=True)
    unfollow_enabled = db.Column(db.Boolean, default=True)
    like_enabled = db.Column(db.Boolean, default=False)
    comment_enabled = db.Column(db.Boolean, default=False)

    # Follow settings
    max_follows_per_day = db.Column(db.Integer, default=50)
    follow_keywords = db.Column(db.Text)  # JSON string of keywords
    follow_hashtags = db.Column(db.Text)  # JSON string of hashtags
    follow_locations = db.Column(db.Text)  # JSON string of locations

    # Unfollow settings
    max_unfollows_per_day = db.Column(db.Integer, default=30)
    unfollow_after_days = db.Column(db.Integer, default=7)

    # Schedule settings
    schedule_start_time = db.Column(db.Time, default=datetime.strptime('09:00', '%H:%M').time())
    schedule_end_time = db.Column(db.Time, default=datetime.strptime('18:00', '%H:%M').time())
    schedule_timezone = db.Column(db.String(50), default='UTC')

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'account_id': self.account_id,
            'name': self.name,
            'is_active': self.is_active,
            'follow_enabled': self.follow_enabled,
            'unfollow_enabled': self.unfollow_enabled,
            'like_enabled': self.like_enabled,
            'comment_enabled': self.comment_enabled,
            'max_follows_per_day': self.max_follows_per_day,
            'max_unfollows_per_day': self.max_unfollows_per_day,
            'unfollow_after_days': self.unfollow_after_days,
            'schedule_start_time': self.schedule_start_time.strftime('%H:%M') if self.schedule_start_time else None,
            'schedule_end_time': self.schedule_end_time.strftime('%H:%M') if self.schedule_end_time else None,
            'schedule_timezone': self.schedule_timezone,
            'created_at': self.created_at.isoformat(),
            'updated_at': self.updated_at.isoformat()
        }