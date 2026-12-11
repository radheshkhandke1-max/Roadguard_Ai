
import csv
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "datasets"

INPUT_FILE = DATASET_DIR / "india_road_accidents_2020_2024.csv"
OUTPUT_FILE = DATASET_DIR / "india_road_accidents_cleaned.csv"

YEARS = [2020, 2021, 2022, 2023, 2024]

MISSING_VALUES = {"", "NA", "N/A", "NULL", "NONE", "-"}


def clean_number(value):
    value = (value or "").strip().replace(",", "")

    if value.upper() in MISSING_VALUES:
        return None

    try:
        return int(float(value))
    except ValueError:
        raise ValueError(f"Unexpected numeric value: {value}")


def process_dataset():

    if not INPUT_FILE.exists():
        print("ERROR: Original dataset not found.")
        return

    cleaned_records = []
    missing_accidents = 0
    missing_rankings = 0

    with open(INPUT_FILE, "r", encoding="utf-8-sig", newline="") as file:

        reader = csv.DictReader(file)

        for row in reader:

            state = (row.get("State") or "").strip()

            if not state:
                continue

            for year in YEARS:

                accidents = clean_number(
                    row.get(f"{year} Accidents")
                )

                ranking = clean_number(
                    row.get(f"{year} Ranking")
                )

                if accidents is None:
                    missing_accidents += 1

                if ranking is None:
                    missing_rankings += 1

                cleaned_records.append({
                    "State": state,
                    "Year": year,
                    "Accidents": accidents if accidents is not None else "",
                    "Ranking": ranking if ranking is not None else ""
                })

    with open(
        OUTPUT_FILE,
        "w",
        encoding="utf-8-sig",
        newline=""
    ) as file:

        fieldnames = ["State", "Year", "Accidents", "Ranking"]

        writer = csv.DictWriter(file, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(cleaned_records)

    print("\nDATASET CLEANING COMPLETED")
    print("--------------------------")
    print("Cleaned file:", OUTPUT_FILE.name)
    print("Total cleaned records:", len(cleaned_records))
    print("Missing accident values:", missing_accidents)
    print("Missing ranking values:", missing_rankings)

    print("\nSample records:")

    for record in cleaned_records[:5]:
        print(record)

    print("\nTotal accidents by year:")

    for year in YEARS:

        valid_values = [
            record["Accidents"]
            for record in cleaned_records
            if record["Year"] == year
            and record["Accidents"] != ""
        ]

        total = sum(valid_values)

        print(
            f"{year}: {total:,} "
            f"(based on {len(valid_values)} available records)"
        )


if __name__ == "__main__":
    process_dataset()
