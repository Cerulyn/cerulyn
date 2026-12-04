"""Re-verify a stored result months later, using only its job ID.

    python verify_job.py job_7Qm2c9
"""
import sys

import cerulyn

job_id = sys.argv[1] if len(sys.argv) > 1 else "job_7Qm2c9"

ok = cerulyn.verify_job(job_id)  # fetches the on-chain commitment and checks it
print(f"{job_id}: {'verified' if ok else 'NOT verified'}")
sys.exit(0 if ok else 1)
