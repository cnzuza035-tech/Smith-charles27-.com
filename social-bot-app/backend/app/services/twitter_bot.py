import tweepy
from app.config import Config
import time
import random
from datetime import datetime, timedelta

class TwitterBot:
    def __init__(self, access_token=None, access_token_secret=None):
        self.api_key = Config.TWITTER_API_KEY
        self.api_secret = Config.TWITTER_API_SECRET
        self.access_token = access_token or Config.TWITTER_ACCESS_TOKEN
        self.access_token_secret = access_token_secret or Config.TWITTER_ACCESS_TOKEN_SECRET

        if not all([self.api_key, self.api_secret, self.access_token, self.access_token_secret]):
            raise ValueError("Twitter API credentials not configured")

        # Initialize Tweepy
        auth = tweepy.OAuth1UserHandler(
            self.api_key, self.api_secret,
            self.access_token, self.access_token_secret
        )
        self.api = tweepy.API(auth, wait_on_rate_limit=True)

        # Verify credentials
        try:
            self.api.verify_credentials()
            print("Twitter authentication successful")
        except Exception as e:
            raise Exception(f"Twitter authentication failed: {str(e)}")

    def follow_users_by_keywords(self, keywords, max_follows=10):
        """Follow users based on keywords in their bio or recent tweets"""
        followed_count = 0

        for keyword in keywords:
            if followed_count >= max_follows:
                break

            try:
                # Search for users by keyword
                users = self.api.search_users(keyword, count=min(20, max_follows - followed_count))

                for user in users:
                    if followed_count >= max_follows:
                        break

                    # Skip if already following
                    if user.following:
                        continue

                    # Skip protected accounts
                    if user.protected:
                        continue

                    try:
                        self.api.create_friendship(user.id)
                        followed_count += 1
                        print(f"Followed: {user.screen_name}")

                        # Add random delay to avoid rate limits
                        time.sleep(random.uniform(2, 5))

                    except tweepy.TweepyException as e:
                        print(f"Error following {user.screen_name}: {str(e)}")
                        continue

            except tweepy.TweepyException as e:
                print(f"Error searching for keyword '{keyword}': {str(e)}")
                continue

        return followed_count

    def follow_users_by_hashtags(self, hashtags, max_follows=10):
        """Follow users who recently tweeted with specific hashtags"""
        followed_count = 0

        for hashtag in hashtags:
            if followed_count >= max_follows:
                break

            try:
                # Search for tweets with hashtag
                tweets = self.api.search_tweets(f"#{hashtag}", count=min(50, max_follows * 2), result_type="recent")

                followed_users = set()

                for tweet in tweets:
                    if followed_count >= max_follows:
                        break

                    user = tweet.user

                    # Skip if already following or already processed
                    if user.following or user.id in followed_users:
                        continue

                    # Skip protected accounts
                    if user.protected:
                        continue

                    try:
                        self.api.create_friendship(user.id)
                        followed_users.add(user.id)
                        followed_count += 1
                        print(f"Followed: {user.screen_name} (via #{hashtag})")

                        # Add random delay
                        time.sleep(random.uniform(2, 5))

                    except tweepy.TweepyException as e:
                        print(f"Error following {user.screen_name}: {str(e)}")
                        continue

            except tweepy.TweepyException as e:
                print(f"Error searching for hashtag '{hashtag}': {str(e)}")
                continue

        return followed_count

    def unfollow_non_followers(self, max_unfollows=10, unfollow_after_days=7):
        """Unfollow users who don't follow back after a certain period"""
        unfollowed_count = 0

        try:
            # Get friends (people I follow)
            friends = []
            for friend in tweepy.Cursor(self.api.get_friends, count=200).items():
                friends.append(friend)

            for friend in friends:
                if unfollowed_count >= max_unfollows:
                    break

                # Check if they follow me back
                friendship = self.api.get_friendship(source_id=self.api.get_user().id, target_id=friend.id)

                if not friendship[1].following:  # They don't follow me
                    # Check how long I've been following them
                    # Note: This is a simplified check - in practice you'd want to store follow dates
                    try:
                        self.api.destroy_friendship(friend.id)
                        unfollowed_count += 1
                        print(f"Unfollowed: {friend.screen_name}")

                        # Add random delay
                        time.sleep(random.uniform(2, 5))

                    except tweepy.TweepyException as e:
                        print(f"Error unfollowing {friend.screen_name}: {str(e)}")
                        continue

        except tweepy.TweepyException as e:
            print(f"Error getting friends list: {str(e)}")

        return unfollowed_count

    def get_account_stats(self):
        """Get current account statistics"""
        try:
            user = self.api.get_user()
            return {
                'followers_count': user.followers_count,
                'following_count': user.friends_count,
                'username': user.screen_name
            }
        except tweepy.TweepyException as e:
            print(f"Error getting account stats: {str(e)}")
            return None