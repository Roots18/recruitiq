from datetime import datetime, timedelta

async def schedule_interview(candidate_name: str, role: str) -> dict:
    base = datetime.now()
    slots = [
        (base + timedelta(days=2)).strftime("%A %d %b, 2:00 PM"),
        (base + timedelta(days=3)).strftime("%A %d %b, 10:00 AM"),
        (base + timedelta(days=4)).strftime("%A %d %b, 3:30 PM"),
    ]

    invite = f"""Dear {candidate_name},

We are pleased to invite you for a Technical Interview for the {role} position.

Please choose one of the following slots:
{chr(10).join(f'• {s}' for s in slots)}

Duration: 60 minutes | Format: Video Call

Best regards,
RecruitIQ Team"""

    return {
        "available_slots": slots,
        "draft_invite": invite,
        "interview_format": "Video Call",
        "duration_minutes": 60
    }
