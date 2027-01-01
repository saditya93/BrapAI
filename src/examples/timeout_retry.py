import asyncio
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import mkdtemp

from brapai.guard.policy import Policy
from brapai.runtime import Runtime, Stop

root = Path(mkdtemp(prefix="brapai-timeout-"))
ledger = root / "agent.sqlite"
receiver = root / "receiver.sqlite"
args = {"operation_id": "ticket-001", "subject": "Synthetic incident"}

with closing(sqlite3.connect(receiver)) as db, db:
    db.execute("CREATE TABLE tickets (operation_id TEXT, subject TEXT)")


async def create_ticket(payload):
    # The simulated receiver commits, then the response is lost.
    with closing(sqlite3.connect(receiver)) as db, db:
        db.execute("INSERT INTO tickets VALUES (?, ?)",
                   (payload["operation_id"], payload["subject"]))
    raise TimeoutError("Simulated lost receipt")


async def main():
    policy = Policy(strict_mode=False, capability_map={},
                    approval_required_tools=["create_ticket"])
    runtime = Runtime("Create one synthetic ticket", ledger, policy,
                      {"create_ticket": "operation_id"})
    held = await runtime.execute("create_ticket", args, create_ticket)
    assert isinstance(held, Stop) and held.code == "HOLD"
    assert held.reference
    # Explicit approval for this synthetic fixture, not production automation.
    runtime.session.approvals.approve(held.reference)

    first = await runtime.execute("create_ticket", args, create_ticket)
    retry = await runtime.execute("create_ticket", args, create_ticket)
    assert isinstance(first, Stop) and first.code == "UNCERTAIN"
    assert isinstance(retry, Stop) and retry.code == "UNCERTAIN"
    assert first.reference == retry.reference

    with closing(sqlite3.connect(receiver)) as db:
        count = db.execute("SELECT COUNT(*) FROM tickets").fetchone()[0]
    assert count == 1
    print(first.code, retry.code, "receiver writes:", count)
    print(f'Inspect: brapai --db "{ledger}" recovery --json')


asyncio.run(main())
