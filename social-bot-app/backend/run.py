from app import create_app
from app.services.scheduler import scheduler

app = create_app()

if __name__ == '__main__':
    # Start the bot scheduler
    scheduler.start_scheduler()

    try:
        # Run the Flask app
        app.run(debug=True, host='0.0.0.0', port=5000)
    finally:
        # Stop scheduler on exit
        scheduler.stop_scheduler()