
import csv
from pathlib import Path

from app.db.database import Base, engine, SessionLocal
from app.models import AccidentStatistics


BASE_DIR = Path(__file__).resolve().parent.parent

CSV_FILE = (
    BASE_DIR
    / "datasets"
    / "india_road_accidents_cleaned.csv"
)


def clean_optional_integer(value):

    value = (value or "").strip()

    if not value:
        return None

    return int(value)


def import_statistics():

    if not CSV_FILE.exists():
        print("ERROR: Cleaned CSV file not found.")
        print(CSV_FILE)
        return

    # Create missing database tables.
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    inserted = 0
    updated = 0

    try:

        with open(
            CSV_FILE,
            "r",
            encoding="utf-8-sig",
            newline=""
        ) as file:

            reader = csv.DictReader(file)

            for row in reader:

                state = row["State"].strip()
                year = int(row["Year"])

                accidents = clean_optional_integer(
                    row["Accidents"]
                )

                ranking = clean_optional_integer(
                    row["Ranking"]
                )

                existing = db.query(
                    AccidentStatistics
                ).filter_by(
                    state=state,
                    year=year
                ).first()

                if existing:

                    existing.accidents = accidents
                    existing.ranking = ranking
                    updated += 1

                else:

                    record = AccidentStatistics(
                        state=state,
                        year=year,
                        accidents=accidents,
                        ranking=ranking
                    )

                    db.add(record)
                    inserted += 1

        db.commit()

        total = db.query(
            AccidentStatistics
        ).count()

        print("\nIMPORT COMPLETED SUCCESSFULLY")
        print("-----------------------------")
        print("New records inserted:", inserted)
        print("Existing records updated:", updated)
        print("Total database records:", total)

    except Exception as error:

        db.rollback()

        print("\nIMPORT FAILED")
        print("Error:", error)

    finally:

        db.close()


if __name__ == "__main__":
    import_statistics()
