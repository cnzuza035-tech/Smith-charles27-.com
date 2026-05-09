from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime, time
import json
from app import db
from app.models import BotConfig, Account, Analytics
from app.services.twitter_bot import TwitterBot
from app.services.instagram_bot import InstagramBot
from app.services.tiktok_bot import TikTokBot
from app.services.facebook_bot import FacebookBot

class BotScheduler:
    def __init__(self):
        self.scheduler = BackgroundScheduler()
        self.active_bots = {}  # bot_id -> job_id mapping

    def start_scheduler(self):
        """Start the background scheduler"""
        self.scheduler.start()
        print("Bot scheduler started")

    def stop_scheduler(self):
        """Stop the background scheduler"""
        self.scheduler.shutdown()
        print("Bot scheduler stopped")

    def start_bot(self, bot_id):
        """Start a bot with scheduled tasks"""
        try:
            bot_config = BotConfig.query.get(bot_id)
            if not bot_config:
                return False

            account = Account.query.get(bot_config.account_id)
            if not account or not account.is_active:
                return False

            # Remove existing job if any
            if bot_id in self.active_bots:
                self.scheduler.remove_job(self.active_bots[bot_id])

            # Create cron trigger based on schedule
            start_time = bot_config.schedule_start_time or time(9, 0)
            end_time = bot_config.schedule_end_time or time(18, 0)

            # Run every hour during active hours
            trigger = CronTrigger(
                hour=f"{start_time.hour}-{end_time.hour}",
                minute="0",
                timezone=bot_config.schedule_timezone or "UTC"
            )

            # Add job to scheduler
            job = self.scheduler.add_job(
                func=self.run_bot_cycle,
                trigger=trigger,
                args=[bot_id],
                id=f"bot_{bot_id}",
                name=f"Bot {bot_config.name}"
            )

            self.active_bots[bot_id] = job.id
            print(f"Bot {bot_id} started with job ID: {job.id}")
            return True

        except Exception as e:
            print(f"Error starting bot {bot_id}: {str(e)}")
            return False

    def stop_bot(self, bot_id):
        """Stop a bot"""
        try:
            if bot_id in self.active_bots:
                self.scheduler.remove_job(self.active_bots[bot_id])
                del self.active_bots[bot_id]
                print(f"Bot {bot_id} stopped")
                return True
            return False
        except Exception as e:
            print(f"Error stopping bot {bot_id}: {str(e)}")
            return False

    def run_bot_cycle(self, bot_id):
        """Run one cycle of bot operations"""
        try:
            bot_config = BotConfig.query.get(bot_id)
            if not bot_config or not bot_config.is_active:
                return

            account = Account.query.get(bot_config.account_id)
            if not account or not account.is_active:
                return

            print(f"Running bot cycle for {bot_config.name} on {account.platform}")

            # Initialize bot based on platform
            bot_instance = self._create_bot_instance(account)

            if not bot_instance:
                print(f"Failed to create bot instance for {account.platform}")
                return

            # Track actions performed
            actions = {
                'follows_sent': 0,
                'unfollows_sent': 0,
                'likes_sent': 0,
                'comments_sent': 0
            }

            try:
                # Perform follow actions
                if bot_config.follow_enabled:
                    follows_count = self._perform_follow_actions(bot_instance, bot_config, account.platform)
                    actions['follows_sent'] = follows_count

                # Perform unfollow actions
                if bot_config.unfollow_enabled:
                    unfollows_count = self._perform_unfollow_actions(bot_instance, bot_config, account.platform)
                    actions['unfollows_sent'] = unfollows_count

                # Perform like actions
                if bot_config.like_enabled:
                    likes_count = self._perform_like_actions(bot_instance, bot_config, account.platform)
                    actions['likes_sent'] = likes_count

                # Get updated account stats
                stats = bot_instance.get_account_stats()

                # Save analytics data
                self._save_analytics(account.id, account.platform, actions, stats)

                print(f"Bot cycle completed: {actions}")

            finally:
                # Cleanup bot instance if needed
                if hasattr(bot_instance, 'cleanup'):
                    bot_instance.cleanup()

        except Exception as e:
            print(f"Error in bot cycle for bot {bot_id}: {str(e)}")

    def _create_bot_instance(self, account):
        """Create bot instance based on platform"""
        try:
            if account.platform == 'twitter':
                return TwitterBot(
                    access_token=account.access_token,
                    access_token_secret=account.refresh_token  # Using refresh_token field for access_token_secret
                )
            elif account.platform == 'instagram':
                return InstagramBot(
                    username=account.username,
                    password=account.access_token  # Using access_token field for password
                )
            elif account.platform == 'tiktok':
                return TikTokBot(
                    username=account.username,
                    password=account.access_token
                )
            elif account.platform == 'facebook':
                return FacebookBot(access_token=account.access_token)
            else:
                return None
        except Exception as e:
            print(f"Error creating bot instance for {account.platform}: {str(e)}")
            return None

    def _perform_follow_actions(self, bot_instance, bot_config, platform):
        """Perform follow actions based on bot configuration"""
        follows_count = 0

        # Follow by keywords
        if bot_config.follow_keywords:
            keywords = json.loads(bot_config.follow_keywords)
            if platform == 'twitter':
                follows_count += bot_instance.follow_users_by_keywords(keywords, bot_config.max_follows_per_day // 2)
            elif platform == 'tiktok':
                follows_count += bot_instance.follow_users_by_keywords(keywords, bot_config.max_follows_per_day // 2)

        # Follow by hashtags
        if bot_config.follow_hashtags:
            hashtags = json.loads(bot_config.follow_hashtags)
            if platform in ['twitter', 'instagram', 'tiktok']:
                if platform == 'twitter':
                    follows_count += bot_instance.follow_users_by_hashtags(hashtags, bot_config.max_follows_per_day // 2)
                elif platform == 'instagram':
                    follows_count += bot_instance.follow_users_by_hashtags(hashtags, bot_config.max_follows_per_day // 2)
                elif platform == 'tiktok':
                    follows_count += bot_instance.follow_users_by_hashtags(hashtags, bot_config.max_follows_per_day // 2)

        # Follow by locations (Instagram specific)
        if platform == 'instagram' and bot_config.follow_locations:
            locations = json.loads(bot_config.follow_locations)
            follows_count += bot_instance.follow_users_by_location(locations, bot_config.max_follows_per_day // 2)

        return follows_count

    def _perform_unfollow_actions(self, bot_instance, bot_config, platform):
        """Perform unfollow actions"""
        if platform in ['twitter', 'instagram']:
            return bot_instance.unfollow_non_followers(bot_config.max_unfollows_per_day)
        return 0

    def _perform_like_actions(self, bot_instance, bot_config, platform):
        """Perform like actions"""
        likes_count = 0

        if bot_config.follow_hashtags:
            hashtags = json.loads(bot_config.follow_hashtags)
            if platform == 'instagram':
                likes_count += bot_instance.like_posts_by_hashtags(hashtags, bot_config.max_follows_per_day // 2)
            elif platform == 'tiktok':
                likes_count += bot_instance.like_videos_by_hashtags(hashtags, bot_config.max_follows_per_day // 2)
            elif platform == 'facebook':
                likes_count += bot_instance.like_posts_by_keywords(hashtags, bot_config.max_follows_per_day // 2)

        return likes_count

    def _save_analytics(self, account_id, platform, actions, stats):
        """Save analytics data"""
        try:
            today = datetime.utcnow().date()

            # Check if analytics record exists for today
            analytics = Analytics.query.filter_by(
                account_id=account_id,
                date=today
            ).first()

            if not analytics:
                analytics = Analytics(
                    account_id=account_id,
                    date=today,
                    platform=platform
                )
                db.session.add(analytics)

            # Update metrics
            analytics.follows_sent += actions['follows_sent']
            analytics.unfollows_sent += actions['unfollows_sent']
            analytics.likes_sent += actions['likes_sent']
            analytics.comments_sent += actions['comments_sent']

            if stats:
                analytics.total_followers = stats.get('followers_count')
                analytics.total_following = stats.get('following_count')

            db.session.commit()

        except Exception as e:
            print(f"Error saving analytics: {str(e)}")
            db.session.rollback()

# Global scheduler instance
scheduler = BotScheduler()

def start_bot(bot_id):
    return scheduler.start_bot(bot_id)

def stop_bot(bot_id):
    return scheduler.stop_bot(bot_id)