
from app.db.database import Base, engine

# Import all models before creating tables
from app.models import (
    User,
    Accident,
    Report,
    AccidentStatistics,
    Journey,
    JourneyPoint,
    HazardReport,
    Intersection,
    Camera,
    StreamConfig,
)


def initialize_database():
    # Creates missing tables only.
    # Existing tables and records are preserved.
    Base.metadata.create_all(bind=engine)

    print("RoadGuard AI database initialized successfully!")
    print("Available database tables:")

    for table_name in sorted(Base.metadata.tables.keys()):
        print(f"- {table_name}")


if __name__ == "__main__":
    initialize_database()
