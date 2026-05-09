from app import db
from datetime import datetime

class Analytics(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    account_id = db.Column(db.Integer, db.ForeignKey('account.id'), nullable=False)
    date = db.Column(db.Date, nullable=False)
    platform = db.Column(db.String(50), nullable=False)

    # Metrics
    followers_gained = db.Column(db.Integer, default=0)
    followers_lost = db.Column(db.Integer, default=0)
    follows_sent = db.Column(db.Integer, default=0)
    unfollows_sent = db.Column(db.Integer, default=0)
    likes_sent = db.Column(db.Integer, default=0)
    comments_sent = db.Column(db.Integer, default=0)

    # Platform-specific metrics
    total_followers = db.Column(db.Integer)
    total_following = db.Column(db.Integer)
    engagement_rate = db.Column(db.Float)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'account_id': self.account_id,
            'date': self.date.isoformat(),
            'platform': self.platform,
            'followers_gained': self.followers_gained,
            'followers_lost': self.followers_lost,
            'follows_sent': self.follows_sent,
            'unfollows_sent': self.unfollows_sent,
            'likes_sent': self.likes_sent,
            'comments_sent': self.comments_sent,
            'total_followers': self.total_followers,
            'total_following': self.total_following,
            'engagement_rate': self.engagement_rate,
            'created_at': self.created_at.isoformat()
        }