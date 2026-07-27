import os
import sqlite3

DB_PATH = os.path.join(os.path.dirname(__file__), "data", "logs.db")


def _connect():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = _connect()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            request_id TEXT,
            ticket_id INTEGER,
            subject TEXT,
            status TEXT,
            duration_seconds REAL,
            ai_model TEXT,
            input_tokens INTEGER,
            output_tokens INTEGER,
            change_id INTEGER,
            outcome TEXT,
            error TEXT,
            sections_json TEXT,
            created_at TEXT
        )
        """
    )
    conn.commit()
    conn.close()


def insert_log(**fields):
    conn = _connect()
    cur = conn.cursor()
    keys = ", ".join(fields.keys())
    placeholders = ", ".join(["?"] * len(fields))
    cur.execute(
        f"INSERT INTO logs ({keys}) VALUES ({placeholders})",
        list(fields.values()),
    )
    conn.commit()
    log_id = cur.lastrowid

    # Give every row a human-friendly, stable request id once we know
    # its row id (e.g. REQ-000042).
    request_id = f"REQ-{log_id:06d}"
    conn.execute(
        "UPDATE logs SET request_id = ? WHERE id = ?",
        (request_id, log_id),
    )
    conn.commit()
    conn.close()
    return log_id


def update_log(log_id, **fields):
    if not fields:
        return
    conn = _connect()
    set_clause = ", ".join(f"{k} = ?" for k in fields.keys())
    conn.execute(
        f"UPDATE logs SET {set_clause} WHERE id = ?",
        list(fields.values()) + [log_id],
    )
    conn.commit()
    conn.close()


def list_logs(limit: int = 200):
    import json

    conn = _connect()
    rows = conn.execute(
        "SELECT * FROM logs ORDER BY id DESC LIMIT ?", (limit,)
    ).fetchall()
    conn.close()

    results = []
    for r in rows:
        row = dict(r)
        raw = row.pop("sections_json", None)
        row["sections"] = json.loads(raw) if raw else None
        results.append(row)
    return results


def get_summary():
    conn = _connect()
    total = conn.execute("SELECT COUNT(*) FROM logs").fetchone()[0]
    success = conn.execute(
        "SELECT COUNT(*) FROM logs WHERE status = 'success'"
    ).fetchone()[0]
    failed = conn.execute(
        "SELECT COUNT(*) FROM logs WHERE status = 'failed'"
    ).fetchone()[0]
    in_progress = conn.execute(
        "SELECT COUNT(*) FROM logs WHERE status = 'in_progress'"
    ).fetchone()[0]
    conn.close()
    return {
        "total": total,
        "success": success,
        "failed": failed,
        "in_progress": in_progress,
    }

def delete_log(log_id: int) -> bool:
    conn = _connect()
    cur = conn.execute("DELETE FROM logs WHERE id = ?", (log_id,))
    conn.commit()
    deleted = cur.rowcount > 0
    conn.close()
    return deleted


def delete_all_logs() -> int:
    conn = _connect()
    cur = conn.execute("DELETE FROM logs")
    conn.commit()
    deleted_count = cur.rowcount
    conn.close()
    return deleted_count