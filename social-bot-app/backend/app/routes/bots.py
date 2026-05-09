from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import BotConfig, Account
from app.services.scheduler import start_bot, stop_bot
import json

bots_bp = Blueprint('bots', __name__)

@bots_bp.route('/', methods=['GET'])
@jwt_required()
def get_bots():
    user_id = get_jwt_identity()
    bots = BotConfig.query.filter_by(user_id=user_id).all()

    return jsonify({
        'bots': [bot.to_dict() for bot in bots]
    }), 200

@bots_bp.route('/', methods=['POST'])
@jwt_required()
def create_bot():
    user_id = get_jwt_identity()
    data = request.get_json()

    if not data or not data.get('account_id') or not data.get('name'):
        return jsonify({'message': 'Missing required fields'}), 400

    # Check if account belongs to user
    account = Account.query.filter_by(id=data['account_id'], user_id=user_id).first()
    if not account:
        return jsonify({'message': 'Account not found'}), 404

    # Create bot configuration
    bot = BotConfig(
        user_id=user_id,
        account_id=data['account_id'],
        name=data['name'],
        follow_enabled=data.get('follow_enabled', True),
        unfollow_enabled=data.get('unfollow_enabled', True),
        like_enabled=data.get('like_enabled', False),
        comment_enabled=data.get('comment_enabled', False),
        max_follows_per_day=data.get('max_follows_per_day', 50),
        max_unfollows_per_day=data.get('max_unfollows_per_day', 30),
        unfollow_after_days=data.get('unfollow_after_days', 7)
    )

    # Handle JSON fields
    if 'follow_keywords' in data:
        bot.follow_keywords = json.dumps(data['follow_keywords'])
    if 'follow_hashtags' in data:
        bot.follow_hashtags = json.dumps(data['follow_hashtags'])
    if 'follow_locations' in data:
        bot.follow_locations = json.dumps(data['follow_locations'])

    db.session.add(bot)
    db.session.commit()

    return jsonify({
        'message': 'Bot created successfully',
        'bot': bot.to_dict()
    }), 201

@bots_bp.route('/<int:bot_id>', methods=['PUT'])
@jwt_required()
def update_bot(bot_id):
    user_id = get_jwt_identity()
    bot = BotConfig.query.filter_by(id=bot_id, user_id=user_id).first()

    if not bot:
        return jsonify({'message': 'Bot not found'}), 404

    data = request.get_json()

    # Update basic fields
    if 'name' in data:
        bot.name = data['name']
    if 'follow_enabled' in data:
        bot.follow_enabled = data['follow_enabled']
    if 'unfollow_enabled' in data:
        bot.unfollow_enabled = data['unfollow_enabled']
    if 'like_enabled' in data:
        bot.like_enabled = data['like_enabled']
    if 'comment_enabled' in data:
        bot.comment_enabled = data['comment_enabled']
    if 'max_follows_per_day' in data:
        bot.max_follows_per_day = data['max_follows_per_day']
    if 'max_unfollows_per_day' in data:
        bot.max_unfollows_per_day = data['max_unfollows_per_day']
    if 'unfollow_after_days' in data:
        bot.unfollow_after_days = data['unfollow_after_days']

    # Handle JSON fields
    if 'follow_keywords' in data:
        bot.follow_keywords = json.dumps(data['follow_keywords'])
    if 'follow_hashtags' in data:
        bot.follow_hashtags = json.dumps(data['follow_hashtags'])
    if 'follow_locations' in data:
        bot.follow_locations = json.dumps(data['follow_locations'])

    db.session.commit()

    return jsonify({
        'message': 'Bot updated successfully',
        'bot': bot.to_dict()
    }), 200

@bots_bp.route('/<int:bot_id>/toggle', methods=['POST'])
@jwt_required()
def toggle_bot(bot_id):
    user_id = get_jwt_identity()
    bot = BotConfig.query.filter_by(id=bot_id, user_id=user_id).first()

    if not bot:
        return jsonify({'message': 'Bot not found'}), 404

    # Toggle bot status
    bot.is_active = not bot.is_active

    if bot.is_active:
        # Start the bot
        success = start_bot(bot.id)
        if not success:
            return jsonify({'message': 'Failed to start bot'}), 500
    else:
        # Stop the bot
        success = stop_bot(bot.id)
        if not success:
            return jsonify({'message': 'Failed to stop bot'}), 500

    db.session.commit()

    return jsonify({
        'message': f'Bot {"started" if bot.is_active else "stopped"} successfully',
        'bot': bot.to_dict()
    }), 200

@bots_bp.route('/<int:bot_id>', methods=['DELETE'])
@jwt_required()
def delete_bot(bot_id):
    user_id = get_jwt_identity()
    bot = BotConfig.query.filter_by(id=bot_id, user_id=user_id).first()

    if not bot:
        return jsonify({'message': 'Bot not found'}), 404

    # Stop bot if running
    if bot.is_active:
        stop_bot(bot.id)

    db.session.delete(bot)
    db.session.commit()

    return jsonify({'message': 'Bot deleted successfully'}), 200