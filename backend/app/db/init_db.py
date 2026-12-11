
from app.db.database import Base, engine

# Import models before creating tables
from app.models import User, Accident, Report


def initialize_database():
    Base.metadata.create_all(bind=engine)

    print("RoadGuard AI database initialized successfully!")
    print("Database tables created:")
    print("- users")
    print("- accidents")
    print("- reports")


if __name__ == "__main__":
    initialize_database()
