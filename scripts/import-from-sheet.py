import csv
import io
import json
import re
import sys
from datetime import datetime

# ---- Config ----
SHEET_DATA_PATH = "/Users/Ferj/.hermes/cache/scratch/sheet_data.json"
SUPABASE_URL = None  # filled from .env.local
SERVICE_KEY = None

def load_env():
    global SUPABASE_URL, SERVICE_KEY
    with open(".env.local") as f:
        for line in f:
            line = line.strip()
            if line.startswith("NEXT_PUBLIC_SUPABASE_URL="):
                SUPABASE_URL = line.split("=", 1)[1]
            elif line.startswith("SUPABASE_SERVICE_ROLE_KEY="):
                SERVICE_KEY = line.split("=", 1)[1]

def supabase_request(method, endpoint, data=None):
    """Make a request to Supabase REST API."""
    import urllib.request
    url = f"{SUPABASE_URL}/rest/v1/{endpoint}"
    headers = {
        "apikey": SERVICE_KEY,
        "Authorization": f"Bearer {SERVICE_KEY}",
        "Content-Type": "application/json",
        "Prefer": "return=representation",
    }
    body = json.dumps(data).encode() if data else None
    req = urllib.request.Request(url, data=body, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode())
    except Exception as e:
        print(f"  ERROR: {e}")
        if hasattr(e, 'read'):
            print(f"  Response: {e.read().decode()}")
        return None

def parse_date(s):
    """Try to parse various date formats."""
    if not s or not s.strip():
        return None
    s = s.strip()
    # Try common formats
    for fmt in ["%Y-%m-%d", "%m/%d/%Y", "%m %d %Y", "%d %m %Y", "%B %d, %Y", "%b %d, %Y"]:
        try:
            return datetime.strptime(s, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    # Try parsing "04 07 2025" style
    parts = re.split(r'[\s/\-]+', s)
    if len(parts) == 3:
        try:
            m, d, y = int(parts[0]), int(parts[1]), int(parts[2])
            if y < 100:
                y += 2000
            return f"{y:04d}-{m:02d}-{d:02d}"
        except ValueError:
            pass
    return None

def parse_condition(s):
    """Map condition strings to enum values."""
    if not s:
        return "good"
    s = s.strip().lower()
    mapping = {
        "good": "good",
        "fair": "fair",
        "needs repair": "needs_repair",
        "needs_repair": "needs_repair",
        "missing/lost": "missing_lost",
        "missing_lost": "missing_lost",
        "missing": "missing_lost",
        "lost": "missing_lost",
        "decommissioned": "decommissioned",
    }
    return mapping.get(s, "good")

def parse_csv(text):
    """Parse CSV text into rows."""
    reader = csv.reader(io.StringIO(text))
    return list(reader)

def is_section_header(row, keyword):
    """Check if a row is a section header."""
    first = (row[0] if row else "").upper()
    return keyword.upper() in first

def is_column_header(row):
    """Check if a row is a column header row."""
    first = (row[0] if row else "").strip().lower()
    return first in ["kit number / code", "kit number", "kit code"]

def parse_chapter_data(chapter_name, csv_text):
    """Parse a chapter's CSV into permanent kits, loaned kits, and donated kits."""
    rows = parse_csv(csv_text)
    if not rows:
        return [], [], []

    permanent_kits = []
    loaned_kits = []
    donated_kits = []

    section = "permanent"  # Start in permanent section
    skip_next_header = True  # First row is always the header

    for row in rows:
        # Clean empty trailing columns
        while row and not row[-1].strip():
            row.pop()

        if not row or all(not c.strip() for c in row):
            continue

        first_cell = row[0].strip().upper() if row else ""

        # Detect section changes
        if "HQ LOANED KITS" in first_cell:
            section = "loaned"
            skip_next_header = True
            continue
        elif "LGU DONATED KITS" in first_cell:
            section = "donated"
            skip_next_header = True
            continue
        elif "PERMANENT KITS" in first_cell and section == "permanent":
            # This is the first row header for permanent section
            skip_next_header = False  # Already on the header row
            continue

        # Skip column header rows
        if is_column_header(row):
            skip_next_header = False
            continue
        if skip_next_header:
            skip_next_header = False
            continue

        # Check if the row has actual data (at least a kit name)
        kit_name = row[1].strip() if len(row) > 1 else ""
        if not kit_name:
            continue

        kit_code = row[0].strip() if row[0].strip() else None

        if section == "permanent":
            # Columns: Code, Name, Category, Qty, Condition, Date Acquired, Storage, Photo, Notes
            permanent_kits.append({
                "kit_code": kit_code,
                "kit_name": kit_name,
                "category": row[2].strip() if len(row) > 2 else None,
                "quantity": int(row[3]) if len(row) > 3 and row[3].strip().isdigit() else 1,
                "condition": parse_condition(row[4] if len(row) > 4 else ""),
                "date_acquired": parse_date(row[5] if len(row) > 5 else ""),
                "storage_location": row[6].strip() if len(row) > 6 and row[6].strip() else None,
                "notes": row[8].strip() if len(row) > 8 and row[8].strip() else None,
                "ownership_type": "permanent",
            })

        elif section == "loaned":
            # Columns: Code, Name, Qty, Purpose/Event, Date Received, Expected Return, Actual Return, Status, Condition, Photo, Notes
            qty = 1
            if len(row) > 2 and row[2].strip().isdigit():
                qty = int(row[2])

            purpose = row[3].strip() if len(row) > 3 and row[3].strip() else None
            date_received = parse_date(row[4] if len(row) > 4 else "")
            expected_return = parse_date(row[5] if len(row) > 5 else "")
            actual_return = parse_date(row[6] if len(row) > 6 else "")
            status_str = row[7].strip().lower() if len(row) > 7 else "on_loan"
            condition = parse_condition(row[8] if len(row) > 8 else "")
            notes = row[10].strip() if len(row) > 10 and row[10].strip() else None

            status = "on_loan"
            if "return" in status_str:
                status = "returned"
            elif "overdue" in status_str:
                status = "overdue"

            loaned_kits.append({
                "kit_code": kit_code,
                "kit_name": kit_name,
                "quantity": qty,
                "condition": condition,
                "ownership_type": "hq_loaned",
                "purpose": purpose,
                "date_sent": date_received,
                "expected_return": expected_return,
                "actual_return": actual_return,
                "status": status,
                "notes": notes,
            })

        elif section == "donated":
            # Columns: Code, Name, Category, Qty, Donor, Date Donated, Condition, Storage, Photo, Notes
            donated_kits.append({
                "kit_code": kit_code,
                "kit_name": kit_name,
                "category": row[2].strip() if len(row) > 2 and row[2].strip() else None,
                "quantity": int(row[3]) if len(row) > 3 and row[3].strip().isdigit() else 1,
                "donor_name": row[4].strip() if len(row) > 4 and row[4].strip() else None,
                "date_donated": parse_date(row[5] if len(row) > 5 else ""),
                "condition": parse_condition(row[6] if len(row) > 6 else ""),
                "storage_location": row[7].strip() if len(row) > 7 and row[7].strip() else None,
                "notes": row[9].strip() if len(row) > 9 and row[9].strip() else None,
                "ownership_type": "lgu_donated",
            })

    return permanent_kits, loaned_kits, donated_kits


def parse_hq_data(csv_text):
    """Parse HQ tab — it has a different column structure with Comments/Remarks."""
    rows = parse_csv(csv_text)
    permanent_kits = []
    skip_header = True

    for row in rows:
        while row and not row[-1].strip():
            row.pop()

        if not row or all(not c.strip() for c in row):
            continue

        first_cell = row[0].strip().upper()

        if "PERMANENT KITS" in first_cell or "KIT NUMBER" in first_cell:
            skip_header = False
            continue
        if skip_header:
            continue

        kit_name = row[1].strip() if len(row) > 1 else ""
        if not kit_name:
            continue

        kit_code = row[0].strip() if row[0].strip() else None

        # HQ columns: Code, Name, Category, Qty, Condition, Comments/Remarks, Date Acquired, Storage, Photo, Notes
        permanent_kits.append({
            "kit_code": kit_code,
            "kit_name": kit_name,
            "category": row[2].strip() if len(row) > 2 and row[2].strip() else None,
            "quantity": int(row[3]) if len(row) > 3 and row[3].strip().isdigit() else 1,
            "condition": parse_condition(row[4] if len(row) > 4 else ""),
            "date_acquired": parse_date(row[6] if len(row) > 6 else ""),
            "storage_location": row[7].strip() if len(row) > 7 and row[7].strip() else None,
            "notes": row[5].strip() if len(row) > 5 and row[5].strip() else None,  # Comments/Remarks as notes
            "ownership_type": "permanent",
        })

    return permanent_kits, [], []


def main():
    load_env()
    print(f"Supabase URL: {SUPABASE_URL}")

    # Load sheet data
    with open(SHEET_DATA_PATH) as f:
        sheet_data = json.load(f)

    # Fetch chapters from Supabase to get their UUIDs
    chapters = supabase_request("GET", "chapters?select=id,name,is_hq")
    if not chapters:
        print("ERROR: Could not fetch chapters. Run the SQL migration first.")
        sys.exit(1)

    chapter_map = {ch["name"]: ch["id"] for ch in chapters}
    hq_id = next(ch["id"] for ch in chapters if ch["is_hq"])
    print(f"Found {len(chapters)} chapters")

    total_kits = 0
    total_loans = 0

    for chapter_name, csv_text in sheet_data.items():
        print(f"\n--- {chapter_name} ---")
        chapter_id = chapter_map.get(chapter_name)
        if not chapter_id:
            print(f"  WARNING: No chapter found for '{chapter_name}', skipping")
            continue

        # Parse the data
        if chapter_name == "HQ":
            permanent, loaned, donated = parse_hq_data(csv_text)
        else:
            permanent, loaned, donated = parse_chapter_data(chapter_name, csv_text)

        print(f"  Permanent: {len(permanent)}, Loaned: {len(loaned)}, Donated: {len(donated)}")

        # Insert permanent kits
        for kit in permanent:
            kit_data = {
                "chapter_id": chapter_id,
                "ownership_type": kit["ownership_type"],
                "kit_code": kit.get("kit_code"),
                "kit_name": kit["kit_name"],
                "category": kit.get("category"),
                "quantity": kit.get("quantity", 1),
                "condition": kit.get("condition", "good"),
                "storage_location": kit.get("storage_location"),
                "notes": kit.get("notes"),
                "date_acquired": kit.get("date_acquired"),
            }
            result = supabase_request("POST", "kits", kit_data)
            if result:
                total_kits += 1
                print(f"  ✓ Kit: {kit['kit_name']} (qty: {kit.get('quantity', 1)})")
            else:
                print(f"  ✗ Failed: {kit['kit_name']}")

        # Insert donated kits
        for kit in donated:
            kit_data = {
                "chapter_id": chapter_id,
                "ownership_type": "lgu_donated",
                "kit_code": kit.get("kit_code"),
                "kit_name": kit["kit_name"],
                "category": kit.get("category"),
                "quantity": kit.get("quantity", 1),
                "condition": kit.get("condition", "good"),
                "storage_location": kit.get("storage_location"),
                "notes": kit.get("notes"),
                "donor_name": kit.get("donor_name"),
                "date_donated": kit.get("date_donated"),
            }
            result = supabase_request("POST", "kits", kit_data)
            if result:
                total_kits += 1
                print(f"  ✓ Donated: {kit['kit_name']} (qty: {kit.get('quantity', 1)})")

        # Insert loaned kits — first create the kit, then the loan record
        for loan in loaned:
            kit_data = {
                "chapter_id": chapter_id,
                "ownership_type": "hq_loaned",
                "kit_code": loan.get("kit_code"),
                "kit_name": loan["kit_name"],
                "quantity": loan.get("quantity", 1),
                "condition": loan.get("condition", "good"),
                "notes": loan.get("notes"),
            }
            kit_result = supabase_request("POST", "kits", kit_data)
            if kit_result and len(kit_result) > 0:
                total_kits += 1
                kit_id = kit_result[0]["id"]
                print(f"  ✓ Loaned Kit: {loan['kit_name']} (qty: {loan.get('quantity', 1)})")

                # Create loan record
                loan_data = {
                    "kit_id": kit_id,
                    "from_chapter_id": hq_id,
                    "to_chapter_id": chapter_id,
                    "purpose": loan.get("purpose"),
                    "date_sent": loan.get("date_sent") or "2026-01-01",
                    "expected_return": loan.get("expected_return"),
                    "actual_return": loan.get("actual_return"),
                    "status": loan.get("status", "on_loan"),
                    "notes": loan.get("notes"),
                }
                loan_result = supabase_request("POST", "loans", loan_data)
                if loan_result:
                    total_loans += 1
                    print(f"    ✓ Loan: {loan.get('status', 'on_loan')}")
            else:
                print(f"  ✗ Failed loaned kit: {loan['kit_name']}")

    print(f"\n{'='*40}")
    print(f"Import complete!")
    print(f"Total kits imported: {total_kits}")
    print(f"Total loans created: {total_loans}")


if __name__ == "__main__":
    main()
