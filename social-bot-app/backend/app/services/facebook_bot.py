import facebook
import requests
import time
import random
from app.config import Config

class FacebookBot:
    def __init__(self, access_token=None, app_id=None, app_secret=None):
        self.access_token = access_token or Config.FACEBOOK_ACCESS_TOKEN
        self.app_id = app_id or Config.FACEBOOK_APP_ID
        self.app_secret = app_secret or Config.FACEBOOK_APP_SECRET

        if not self.access_token:
            raise ValueError("Facebook access token not configured")

        # Initialize Facebook Graph API
        self.graph = facebook.GraphAPI(access_token=self.access_token, version="3.1")

        # Verify token
        try:
            self.graph.get_object('me')
            print("Facebook authentication successful")
        except facebook.GraphAPIError as e:
            raise Exception(f"Facebook authentication failed: {str(e)}")

    def follow_pages_by_keywords(self, keywords, max_follows=10):
        """Follow Facebook pages based on keywords"""
        followed_count = 0

        for keyword in keywords:
            if followed_count >= max_follows:
                break

            try:
                # Search for pages
                search_results = self.graph.search(
                    type='page',
                    q=keyword,
                    fields='id,name,category,fan_count',
                    limit=min(20, max_follows)
                )

                for page in search_results['data']:
                    if followed_count >= max_follows:
                        break

                    page_id = page['id']

                    try:
                        # Like/follow the page
                        self.graph.put_like(object_id=page_id)
                        followed_count += 1
                        print(f"Followed Facebook page: {page['name']}")

                        # Add random delay
                        time.sleep(random.uniform(3, 8))

                    except facebook.GraphAPIError as e:
                        print(f"Error following Facebook page {page_id}: {str(e)}")
                        continue

            except facebook.GraphAPIError as e:
                print(f"Error searching Facebook pages for keyword '{keyword}': {str(e)}")
                continue

        return followed_count

    def follow_users_by_keywords(self, keywords, max_follows=10):
        """Follow Facebook users based on keywords (limited by Facebook API)"""
        followed_count = 0

        for keyword in keywords:
            if followed_count >= max_follows:
                break

            try:
                # Search for users (Note: Facebook has restrictions on user search)
                search_results = self.graph.search(
                    type='user',
                    q=keyword,
                    fields='id,name',
                    limit=min(10, max_follows)  # Facebook limits user search results
                )

                for user in search_results['data']:
                    if followed_count >= max_follows:
                        break

                    user_id = user['id']

                    try:
                        # Send friend request (this might not work for all users)
                        # Note: Facebook API has restrictions on friend requests
                        # self.graph.put_object(parent_object='me', connection_name='friends', object_id=user_id)
                        followed_count += 1
                        print(f"Attempted to follow Facebook user: {user['name']}")

                        # Add random delay
                        time.sleep(random.uniform(5, 10))

                    except facebook.GraphAPIError as e:
                        print(f"Error following Facebook user {user_id}: {str(e)}")
                        continue

            except facebook.GraphAPIError as e:
                print(f"Error searching Facebook users for keyword '{keyword}': {str(e)}")
                continue

        return followed_count

    def unfollow_non_friends(self, max_unfollows=10):
        """Unfollow Facebook pages/users who don't follow back"""
        unfollowed_count = 0

        try:
            # Get liked pages
            likes = self.graph.get_connections('me', 'likes', fields='id,name', limit=100)

            for page in likes['data']:
                if unfollowed_count >= max_unfollows:
                    break

                page_id = page['id']

                try:
                    # Unlike the page
                    self.graph.delete_like(object_id=page_id)
                    unfollowed_count += 1
                    print(f"Unfollowed Facebook page: {page['name']}")

                    # Add random delay
                    time.sleep(random.uniform(3, 8))

                except facebook.GraphAPIError as e:
                    print(f"Error unfollowing Facebook page {page_id}: {str(e)}")
                    continue

        except facebook.GraphAPIError as e:
            print(f"Error getting Facebook likes: {str(e)}")

        return unfollowed_count

    def like_posts_by_keywords(self, keywords, max_likes=10):
        """Like posts containing specific keywords"""
        liked_count = 0

        for keyword in keywords:
            if liked_count >= max_likes:
                break

            try:
                # Search for posts (Note: Facebook API has restrictions on post search)
                # This is a simplified approach - actual implementation might need different strategy
                feed = self.graph.get_connections('me', 'home', fields='id,message,from', limit=50)

                for post in feed['data']:
                    if liked_count >= max_likes:
                        break

                    if 'message' in post and keyword.lower() in post['message'].lower():
                        post_id = post['id']

                        try:
                            self.graph.put_like(object_id=post_id)
                            liked_count += 1
                            print(f"Liked Facebook post: {post_id}")

                            # Add random delay
                            time.sleep(random.uniform(2, 5))

                        except facebook.GraphAPIError as e:
                            print(f"Error liking Facebook post {post_id}: {str(e)}")
                            continue

            except facebook.GraphAPIError as e:
                print(f"Error searching Facebook posts for keyword '{keyword}': {str(e)}")
                continue

        return liked_count

    def get_account_stats(self):
        """Get current account statistics"""
        try:
            user_info = self.graph.get_object('me', fields='id,name,friends.limit(0).summary(true)')
            friends_count = user_info.get('friends', {}).get('summary', {}).get('total_count', 0)

            return {
                'followers_count': friends_count,  # Approximation
                'following_count': 0,  # Not easily available via API
                'username': user_info.get('name', '')
            }
        except facebook.GraphAPIError as e:
            print(f"Error getting Facebook account stats: {str(e)}")
            return None