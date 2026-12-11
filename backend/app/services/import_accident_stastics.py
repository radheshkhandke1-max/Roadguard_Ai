
import csv
from pathlib import Path

from app.db.database import Base, engine, SessionLocal
from app.models import AccidentStatistics


# Dataset location
CSV_FILE = (
    Path(__file__).resolve().parents[2]
    / "data"
    / "road-accidents-2024-states-road-accidents.csv"
)

YEARS = [2020, 2021, 2022, 2023, 2024]


def number(value):
    """Convert CSV values into integers. Treat NA as missing."""

    value = (value or "").strip().replace(",", "")

    if value.upper() in ("", "NA", "N/A", "NULL", "-"):
        return None

    try:
        return int(float(value))
    except (ValueError, TypeError):
        return None


def import_statistics():

    if not CSV_FILE.exists():
        print("ERROR: Dataset file not found!")
        print(CSV_FILE)
        return

    # Create existing model tables if needed
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    added = 0
    updated = 0
    skipped = 0

    try:

        with CSV_FILE.open(
            "r",
            encoding="utf-8-sig",
            newline=""
        ) as file:

            reader = csv.DictReader(file)

            for row in reader:

                state = (row.get("State") or "").strip()

                if not state or state.upper() == "ALL INDIA":
                    skipped += 1
                    continue

                for year in YEARS:

                    accidents = number(row.get(f"{year} Accidents"))
                    ranking = number(row.get(f"{year} Ranking"))

                    if accidents is None:
                        skipped += 1
                        continue

                    record = (
                        db.query(AccidentStatistics)
                        .filter(
                            AccidentStatistics.state == state,
                            AccidentStatistics.year == year
                        )
                        .first()
                    )

                    if record:

                        record.accidents = accidents
                        record.ranking = ranking
                        updated += 1

                    else:

                        record = AccidentStatistics(
                            state=state,
                            year=year,
                            accidents=accidents,
                            ranking=ranking
                        )

                        db.add(record)
                        added += 1

        db.commit()

        print("\n================================")
        print("ROADGUARD AI DATA IMPORT SUCCESS")
        print("================================")
        print(f"New records: {added}")
        print(f"Updated records: {updated}")
        print(f"Skipped values: {skipped}")
        print(f"Dataset: {CSV_FILE.name}")

    except Exception as error:

        db.rollback()
        print("\nDATA IMPORT FAILED")
        print("Reason:", error)

    finally:

        db.close()


if __name__ == "__main__":
    import_statistics()
