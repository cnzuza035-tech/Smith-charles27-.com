from instabot import Bot
import time
import random
import os
from app.config import Config

class InstagramBot:
    def __init__(self, username=None, password=None):
        self.username = username or Config.INSTAGRAM_USERNAME
        self.password = password or Config.INSTAGRAM_PASSWORD

        if not self.username or not self.password:
            raise ValueError("Instagram credentials not configured")

        # Initialize Instabot
        self.bot = Bot()

        # Login
        try:
            self.bot.login(username=self.username, password=self.password)
            print("Instagram authentication successful")
        except Exception as e:
            raise Exception(f"Instagram authentication failed: {str(e)}")

    def follow_users_by_hashtags(self, hashtags, max_follows=10):
        """Follow users who posted with specific hashtags"""
        followed_count = 0

        for hashtag in hashtags:
            if followed_count >= max_follows:
                break

            try:
                # Get users who posted with this hashtag
                users = self.bot.get_hashtag_users(hashtag)

                for user_id in users:
                    if followed_count >= max_follows:
                        break

                    # Skip if already following
                    if self.bot.following(user_id):
                        continue

                    try:
                        self.bot.follow(user_id)
                        followed_count += 1
                        print(f"Followed Instagram user: {user_id}")

                        # Add random delay
                        time.sleep(random.uniform(3, 8))

                    except Exception as e:
                        print(f"Error following Instagram user {user_id}: {str(e)}")
                        continue

            except Exception as e:
                print(f"Error getting users for hashtag '{hashtag}': {str(e)}")
                continue

        return followed_count

    def follow_users_by_location(self, locations, max_follows=10):
        """Follow users based on location tags"""
        followed_count = 0

        for location in locations:
            if followed_count >= max_follows:
                break

            try:
                # Get media by location
                media = self.bot.get_location_feed(location)

                for item in media:
                    if followed_count >= max_follows:
                        break

                    user_id = item['user']['pk']

                    # Skip if already following
                    if self.bot.following(user_id):
                        continue

                    try:
                        self.bot.follow(user_id)
                        followed_count += 1
                        print(f"Followed Instagram user: {user_id} (via location)")

                        # Add random delay
                        time.sleep(random.uniform(3, 8))

                    except Exception as e:
                        print(f"Error following Instagram user {user_id}: {str(e)}")
                        continue

            except Exception as e:
                print(f"Error getting users for location '{location}': {str(e)}")
                continue

        return followed_count

    def unfollow_non_followers(self, max_unfollows=10):
        """Unfollow users who don't follow back"""
        unfollowed_count = 0

        try:
            # Get following list
            following = self.bot.following

            for user_id in following:
                if unfollowed_count >= max_unfollows:
                    break

                # Check if they follow me back
                if not self.bot.followers.get(user_id, False):
                    try:
                        self.bot.unfollow(user_id)
                        unfollowed_count += 1
                        print(f"Unfollowed Instagram user: {user_id}")

                        # Add random delay
                        time.sleep(random.uniform(3, 8))

                    except Exception as e:
                        print(f"Error unfollowing Instagram user {user_id}: {str(e)}")
                        continue

        except Exception as e:
            print(f"Error getting following list: {str(e)}")

        return unfollowed_count

    def like_posts_by_hashtags(self, hashtags, max_likes=10):
        """Like posts with specific hashtags"""
        liked_count = 0

        for hashtag in hashtags:
            if liked_count >= max_likes:
                break

            try:
                # Get hashtag media
                media = self.bot.get_hashtag_medias(hashtag, amount=min(50, max_likes * 2))

                for media_id in media:
                    if liked_count >= max_likes:
                        break

                    try:
                        self.bot.like(media_id)
                        liked_count += 1
                        print(f"Liked Instagram post: {media_id}")

                        # Add random delay
                        time.sleep(random.uniform(2, 5))

                    except Exception as e:
                        print(f"Error liking Instagram post {media_id}: {str(e)}")
                        continue

            except Exception as e:
                print(f"Error getting posts for hashtag '{hashtag}': {str(e)}")
                continue

        return liked_count

    def get_account_stats(self):
        """Get current account statistics"""
        try:
            user_info = self.bot.get_user_info(self.bot.user_id)
            return {
                'followers_count': user_info.get('follower_count', 0),
                'following_count': user_info.get('following_count', 0),
                'username': user_info.get('username', '')
            }
        except Exception as e:
            print(f"Error getting Instagram account stats: {str(e)}")
            return None

    def cleanup(self):
        """Clean up bot session"""
        try:
            self.bot.logout()
        except:
            pass