"""ER-004 (#85) synthetic control. Run this file with Python 3.12.

A and B share task, verifier and answer bytes. A worker commits both pending
submissions, closes its connection, and two fresh workers see A's late receipt.
Can they verify A once while leaving B pending? Compare a content-only matcher
to a submission-bound matcher on the same rows. The test expects the former
to misattribute A's evidence. A fresh reader checks durable transitions.
@salahmakboul's split read/write control (#106) shows why the final rows
alone cannot tell us how many workers reported success.

This is a fixture check, not a pilot. It uses temporary SQLite files, no
external services, models or budget. A connection restart is not a machine
crash. The input represents already validated receipts. Receipt authenticity,
answer quality and any effects outside this transaction are out of scope.
"""

from concurrent.futures import ThreadPoolExecutor
from contextlib import closing
import sqlite3
import tempfile
import threading
import unittest
from pathlib import Path


def seed(path):
    """Close the writer before any receipt arrives."""
    with closing(sqlite3.connect(path)) as db, db:
        db.execute("""CREATE TABLE submissions (
            id TEXT PRIMARY KEY, task TEXT, verifier TEXT, answer BLOB,
            receipt_for TEXT)""")
        db.executemany(
            "INSERT INTO submissions VALUES (?, 'task', 'reviewer', ?, NULL)",
            [("A", b"same"), ("B", b"same")],
        )


def observe(path):
    with closing(sqlite3.connect(path)) as db:
        return dict(db.execute("SELECT id, receipt_for FROM submissions"))


def apply(path, receipt, *, bind_id=True, barrier=None):
    """Record the subject of a receipt in a single conditional write."""
    subject, task, verifier, answer = receipt
    with closing(sqlite3.connect(path, timeout=5)) as db, db:
        if barrier is not None:
            barrier.wait(timeout=5)
        sql = """UPDATE submissions SET receipt_for = ?
                 WHERE task = ? AND verifier = ? AND answer = ?
                 AND receipt_for IS NULL"""
        params = (subject, task, verifier, answer)
        if bind_id:
            sql += " AND id = ?"
            params += (subject,)
        return db.execute(sql, params).rowcount


def apply_split(path, receipt, *, barrier):
    """Deliberately broken: both workers see pending before either writes."""
    match = "id = ? AND task = ? AND verifier = ? AND answer = ?"
    with closing(sqlite3.connect(path, timeout=5)) as db, db:
        # Finish the read before waiting. No transaction spans the two steps.
        rows = db.execute("SELECT receipt_for FROM submissions WHERE " + match,
                          receipt).fetchall()
        if rows != [(None,)]:
            raise AssertionError("expected one pending submission before the barrier")
        barrier.wait(timeout=5)
        # Keep the identity check but omit the pending condition at write time.
        return db.execute("UPDATE submissions SET receipt_for = ? WHERE " + match,
                          (receipt[0], *receipt)).rowcount


def race(worker, path, receipt, **kwargs):
    barrier = threading.Barrier(2)
    with ThreadPoolExecutor(max_workers=2) as pool:
        workers = [pool.submit(worker, path, receipt, barrier=barrier, **kwargs)
                   for _ in range(2)]
        return sorted(future.result() for future in workers)


A = ("A", "task", "reviewer", b"same")
B = ("B", "task", "reviewer", b"same")


class DelayedReceiptTest(unittest.TestCase):
    def test_two_workers_one_late_receipt(self):
        for bind_id in (False, True):
            with self.subTest(bind_id=bind_id), tempfile.TemporaryDirectory() as tmp:
                path = Path(tmp) / "state.db"
                seed(path)
                counts = race(apply, path, A, bind_id=bind_id)

                # Fixed expected states do not reuse either matcher's query.
                if not bind_id:
                    self.assertEqual(counts, [0, 2])
                    self.assertEqual(observe(path), {"A": "A", "B": "A"})
                    continue
                self.assertEqual(counts, [0, 1])
                self.assertEqual(observe(path), {"A": "A", "B": None})
                self.assertEqual(apply(path, A), 0)
                self.assertEqual(apply(path, B), 1)
                self.assertEqual(observe(path), {"A": "A", "B": "B"})

    def test_split_read_write_reports_two_successes_for_the_same_final_rows(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "state.db"
            seed(path)
            self.assertEqual(race(apply_split, path, A), [1, 1])
            self.assertEqual(observe(path), {"A": "A", "B": None})

    def test_serial_replay_matches_conditional_worker_counts(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "state.db"
            seed(path)
            self.assertEqual([apply(path, A), apply(path, A)], [1, 0])
            self.assertEqual(observe(path), {"A": "A", "B": None})

    def test_missing_or_mismatched_receipts_keep_both_pending(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "state.db"
            seed(path)
            self.assertEqual(observe(path), {"A": None, "B": None})
            for receipt in [
                ("X", "task", "reviewer", b"same"),
                ("A", "other", "reviewer", b"same"),
                ("A", "task", "other", b"same"),
                ("A", "task", "reviewer", b"corrupt"),
            ]:
                with self.subTest(receipt=receipt):
                    self.assertEqual(apply(path, receipt), 0)
                    self.assertEqual(observe(path), {"A": None, "B": None})


if __name__ == "__main__":
    unittest.main(verbosity=2)
