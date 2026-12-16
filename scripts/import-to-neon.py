"""Import kits from Google Sheet data into Neon via psql."""
import csv
import io
import json
import re
import subprocess
import sys
import os

SHEET_DATA_PATH = "/Users/Ferj/.hermes/cache/scratch/sheet_data.json"
DATABASE_URL = os.environ.get("DATABASE_URL", "")
PSQL = "/opt/homebrew/opt/libpq/bin/psql"


def run_sql(sql):
    result = subprocess.run(
        [PSQL, DATABASE_URL, "-c", sql],
        capture_output=True, text=True, timeout=10
    )
    if result.returncode != 0 and "ERROR" in result.stderr:
        print(f"  SQL ERROR: {result.stderr.strip()}")
        return False
    return True


def escape(s):
    if s is None:
        return "NULL"
    return "'" + s.replace("'", "''") + "'"


def parse_date(s):
    if not s or not s.strip():
        return None
    s = s.strip()
    for fmt in ["%Y-%m-%d", "%m/%d/%Y", "%m %d %Y"]:
        try:
            from datetime import datetime
            return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    parts = re.split(r'[\s/\-]+', s)
    if len(parts) == 3:
        try:
            m, d, y = int(parts[0]), int(parts[1]), int(parts[2])
            if y < 100: y += 2000
            from datetime import date as _d
            return _d(y, m, d).isoformat()
        except ValueError:
            pass
    return None


def parse_condition(s):
    if not s:
        return "good"
    s = s.strip().lower()
    mapping = {"good": "good", "fair": "fair", "needs repair": "needs_repair",
               "missing/lost": "missing_lost", "missing": "missing_lost",
               "decommissioned": "decommissioned"}
    return mapping.get(s, "good")


def parse_csv(text):
    return list(csv.reader(io.StringIO(text)))


def main():
    if not DATABASE_URL:
        print("ERROR: Set DATABASE_URL env var")
        sys.exit(1)

    # Get chapter IDs from Neon
    result = subprocess.run(
        [PSQL, DATABASE_URL, "-t", "-A", "-c", "SELECT id, name, is_hq FROM chapters ORDER BY name;"],
        capture_output=True, text=True
    )
    chapter_map = {}
    hq_id = None
    for line in result.stdout.strip().split("\n"):
        if "|" in line:
            parts = line.split("|")
            chapter_map[parts[1]] = parts[0]
            if parts[2] == "t":
                hq_id = parts[0]

    print(f"Found {len(chapter_map)} chapters, HQ={hq_id}")

    with open(SHEET_DATA_PATH) as f:
        sheet_data = json.load(f)

    total_kits = 0
    total_loans = 0

    for chapter_name, csv_text in sheet_data.items():
        print(f"\n--- {chapter_name} ---")
        chapter_id = chapter_map.get(chapter_name)
        if not chapter_id:
            print(f"  SKIP: no chapter for '{chapter_name}'")
            continue

        rows = parse_csv(csv_text)
        section = "permanent"

        for row in rows:
            while row and not row[-1].strip():
                row.pop()
            if not row or all(not c.strip() for c in row):
                continue

            first = row[0].strip().upper()
            if "HQ LOANED KITS" in first:
                section = "loaned"
                continue
            elif "LGU DONATED KITS" in first:
                section = "donated"
                continue
            elif "PERMANENT KITS" in first or "KIT NUMBER" in first:
                continue
            if (row[1].strip().lower() if len(row) > 1 else "") == "kit name":
                continue

            kit_name = row[1].strip() if len(row) > 1 else ""
            if not kit_name:
                continue
            # Sample/template row on the sheet, not a real kit
            if kit_name.lower() == "indoor inventory drone kit":
                continue

            kit_code = row[0].strip() if row[0].strip() else None

            if section == "permanent":
                category = row[2].strip() if len(row) > 2 and row[2].strip() else None
                qty = int(row[3]) if len(row) > 3 and row[3].strip().isdigit() else 1
                cond = parse_condition(row[4] if len(row) > 4 else "")
                # HQ has different column order (Comments/Remarks at col 5, Date at col 6)
                if chapter_name == "HQ":
                    date_acq = parse_date(row[6] if len(row) > 6 else "")
                    storage = row[7].strip() if len(row) > 7 and row[7].strip() else None
                    notes = row[5].strip() if len(row) > 5 and row[5].strip() else None
                else:
                    date_acq = parse_date(row[5] if len(row) > 5 else "")
                    storage = row[6].strip() if len(row) > 6 and row[6].strip() else None
                    notes = row[8].strip() if len(row) > 8 and row[8].strip() else None

                sql = f"""INSERT INTO kits (chapter_id, ownership_type, kit_code, kit_name, category, quantity, condition, storage_location, notes, date_acquired)
VALUES ({escape(chapter_id)}, 'permanent', {escape(kit_code)}, {escape(kit_name)}, {escape(category)}, {qty}, {escape(cond)}, {escape(storage)}, {escape(notes)}, {escape(date_acq)});"""
                if run_sql(sql):
                    total_kits += 1
                    print(f"  ✓ {kit_name} (qty: {qty})")

            elif section == "loaned":
                qty = int(row[2]) if len(row) > 2 and row[2].strip().isdigit() else 1
                purpose = row[3].strip() if len(row) > 3 and row[3].strip() else None
                date_recv = parse_date(row[4] if len(row) > 4 else "")
                expected_ret = parse_date(row[5] if len(row) > 5 else "")
                actual_ret = parse_date(row[6] if len(row) > 6 else "")
                status_str = row[7].strip().lower() if len(row) > 7 else "on_loan"
                cond = parse_condition(row[8] if len(row) > 8 else "")
                notes = row[10].strip() if len(row) > 10 and row[10].strip() else None

                status = "on_loan"
                if "return" in status_str: status = "returned"
                elif "overdue" in status_str: status = "overdue"

                # Insert kit first
                kit_sql = f"""INSERT INTO kits (chapter_id, ownership_type, kit_code, kit_name, quantity, condition, notes)
VALUES ({escape(chapter_id)}, 'hq_loaned', {escape(kit_code)}, {escape(kit_name)}, {qty}, {escape(cond)}, {escape(notes)})
RETURNING id;"""
                result = subprocess.run(
                    [PSQL, DATABASE_URL, "-q", "-t", "-A", "-c", kit_sql],
                    capture_output=True, text=True, timeout=10
                )
                kit_id = result.stdout.strip()
                if kit_id:
                    total_kits += 1
                    print(f"  ✓ Loaned: {kit_name} (qty: {qty})")
                    date_sent = date_recv or "2026-01-01"
                    loan_sql = f"""INSERT INTO loans (kit_id, from_chapter_id, to_chapter_id, purpose, date_sent, expected_return, actual_return, status, notes)
VALUES ({escape(kit_id)}, {escape(hq_id)}, {escape(chapter_id)}, {escape(purpose)}, {escape(date_sent)}, {escape(expected_ret)}, {escape(actual_ret)}, {escape(status)}, {escape(notes)});"""
                    if run_sql(loan_sql):
                        total_loans += 1

            elif section == "donated":
                category = row[2].strip() if len(row) > 2 and row[2].strip() else None
                qty = int(row[3]) if len(row) > 3 and row[3].strip().isdigit() else 1
                donor = row[4].strip() if len(row) > 4 and row[4].strip() else None
                date_don = parse_date(row[5] if len(row) > 5 else "")
                cond = parse_condition(row[6] if len(row) > 6 else "")
                storage = row[7].strip() if len(row) > 7 and row[7].strip() else None
                notes = row[9].strip() if len(row) > 9 and row[9].strip() else None

                sql = f"""INSERT INTO kits (chapter_id, ownership_type, kit_code, kit_name, category, quantity, condition, storage_location, donor_name, date_donated, notes)
VALUES ({escape(chapter_id)}, 'lgu_donated', {escape(kit_code)}, {escape(kit_name)}, {escape(category)}, {qty}, {escape(cond)}, {escape(storage)}, {escape(donor)}, {escape(date_don)}, {escape(notes)});"""
                if run_sql(sql):
                    total_kits += 1
                    print(f"  ✓ Donated: {kit_name}")

    print(f"\n{'='*40}")
    print(f"Import complete! Kits: {total_kits}, Loans: {total_loans}")


if __name__ == "__main__":
    main()
