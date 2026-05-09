from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import Account

accounts_bp = Blueprint('accounts', __name__)

@accounts_bp.route('/', methods=['GET'])
@jwt_required()
def get_accounts():
    user_id = get_jwt_identity()
    accounts = Account.query.filter_by(user_id=user_id).all()

    return jsonify({
        'accounts': [account.to_dict() for account in accounts]
    }), 200

@accounts_bp.route('/', methods=['POST'])
@jwt_required()
def add_account():
    user_id = get_jwt_identity()
    data = request.get_json()

    if not data or not data.get('platform') or not data.get('username'):
        return jsonify({'message': 'Missing required fields'}), 400

    # Validate platform
    valid_platforms = ['twitter', 'instagram', 'tiktok', 'facebook']
    if data['platform'] not in valid_platforms:
        return jsonify({'message': 'Invalid platform'}), 400

    # Check if account already exists for this user
    existing_account = Account.query.filter_by(
        user_id=user_id,
        platform=data['platform'],
        username=data['username']
    ).first()

    if existing_account:
        return jsonify({'message': 'Account already exists'}), 409

    # Create new account
    account = Account(
        user_id=user_id,
        platform=data['platform'],
        username=data['username'],
        account_id=data.get('account_id'),
        access_token=data.get('access_token'),
        refresh_token=data.get('refresh_token')
    )

    db.session.add(account)
    db.session.commit()

    return jsonify({
        'message': 'Account added successfully',
        'account': account.to_dict()
    }), 201

@accounts_bp.route('/<int:account_id>', methods=['PUT'])
@jwt_required()
def update_account(account_id):
    user_id = get_jwt_identity()
    account = Account.query.filter_by(id=account_id, user_id=user_id).first()

    if not account:
        return jsonify({'message': 'Account not found'}), 404

    data = request.get_json()

    # Update fields
    if 'username' in data:
        account.username = data['username']
    if 'account_id' in data:
        account.account_id = data['account_id']
    if 'access_token' in data:
        account.access_token = data['access_token']
    if 'refresh_token' in data:
        account.refresh_token = data['refresh_token']
    if 'is_active' in data:
        account.is_active = data['is_active']

    db.session.commit()

    return jsonify({
        'message': 'Account updated successfully',
        'account': account.to_dict()
    }), 200

@accounts_bp.route('/<int:account_id>', methods=['DELETE'])
@jwt_required()
def delete_account(account_id):
    user_id = get_jwt_identity()
    account = Account.query.filter_by(id=account_id, user_id=user_id).first()

    if not account:
        return jsonify({'message': 'Account not found'}), 404

    db.session.delete(account)
    db.session.commit()

    return jsonify({'message': 'Account deleted successfully'}), 200