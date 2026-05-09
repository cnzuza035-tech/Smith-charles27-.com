from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models import Analytics, Account
from datetime import datetime, timedelta
from sqlalchemy import func

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/<int:account_id>', methods=['GET'])
@jwt_required()
def get_analytics(account_id):
    user_id = get_jwt_identity()

    # Check if account belongs to user
    account = Account.query.filter_by(id=account_id, user_id=user_id).first()
    if not account:
        return jsonify({'message': 'Account not found'}), 404

    # Get date range from query parameters
    days = int(request.args.get('days', 30))
    start_date = datetime.utcnow().date() - timedelta(days=days)

    # Get analytics data
    analytics = Analytics.query.filter(
        Analytics.account_id == account_id,
        Analytics.date >= start_date
    ).order_by(Analytics.date).all()

    # Calculate summary statistics
    total_followers_gained = sum(a.followers_gained for a in analytics)
    total_followers_lost = sum(a.followers_lost for a in analytics)
    total_follows_sent = sum(a.follows_sent for a in analytics)
    total_unfollows_sent = sum(a.unfollows_sent for a in analytics)
    total_likes_sent = sum(a.likes_sent for a in analytics)
    total_comments_sent = sum(a.comments_sent for a in analytics)

    # Get latest metrics
    latest_analytics = analytics[-1] if analytics else None

    return jsonify({
        'account_id': account_id,
        'platform': account.platform,
        'period_days': days,
        'summary': {
            'followers_gained': total_followers_gained,
            'followers_lost': total_followers_lost,
            'net_followers': total_followers_gained - total_followers_lost,
            'follows_sent': total_follows_sent,
            'unfollows_sent': total_unfollows_sent,
            'likes_sent': total_likes_sent,
            'comments_sent': total_comments_sent
        },
        'latest_metrics': {
            'total_followers': latest_analytics.total_followers if latest_analytics else 0,
            'total_following': latest_analytics.total_following if latest_analytics else 0,
            'engagement_rate': latest_analytics.engagement_rate if latest_analytics else 0
        },
        'daily_data': [a.to_dict() for a in analytics]
    }), 200

@analytics_bp.route('/dashboard', methods=['GET'])
@jwt_required()
def get_dashboard_analytics():
    user_id = get_jwt_identity()

    # Get all user's accounts
    accounts = Account.query.filter_by(user_id=user_id).all()
    account_ids = [a.id for a in accounts]

    if not account_ids:
        return jsonify({
            'total_accounts': 0,
            'active_bots': 0,
            'total_followers_gained': 0,
            'platforms': {}
        }), 200

    # Get analytics for last 7 days
    start_date = datetime.utcnow().date() - timedelta(days=7)

    # Aggregate analytics
    analytics_data = db.session.query(
        Analytics.platform,
        func.sum(Analytics.followers_gained).label('followers_gained'),
        func.sum(Analytics.follows_sent).label('follows_sent'),
        func.sum(Analytics.likes_sent).label('likes_sent')
    ).filter(
        Analytics.account_id.in_(account_ids),
        Analytics.date >= start_date
    ).group_by(Analytics.platform).all()

    # Get active bots count
    from app.models import BotConfig
    active_bots = BotConfig.query.filter_by(user_id=user_id, is_active=True).count()

    # Format platform data
    platforms = {}
    total_followers_gained = 0

    for platform, followers_gained, follows_sent, likes_sent in analytics_data:
        platforms[platform] = {
            'followers_gained': followers_gained or 0,
            'follows_sent': follows_sent or 0,
            'likes_sent': likes_sent or 0
        }
        total_followers_gained += followers_gained or 0

    return jsonify({
        'total_accounts': len(accounts),
        'active_bots': active_bots,
        'total_followers_gained': total_followers_gained,
        'platforms': platforms
    }), 200