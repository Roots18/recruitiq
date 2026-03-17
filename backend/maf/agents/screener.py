async def screen_candidate(candidate_info: str, required_skills: list) -> dict:
    candidate_lower = candidate_info.lower()
    matched = [s for s in required_skills if s.lower() in candidate_lower]
    missing = [s for s in required_skills if s.lower() not in candidate_lower]
    score = int((len(matched) / max(len(required_skills), 1)) * 100)

    return {
        "match_score": score,
        "matched_skills": matched,
        "missing_skills": missing,
        "recommendation": "Strong Match" if score >= 70
                          else "Potential Match" if score >= 40
                          else "Not Recommended",
        "next_step": "Schedule Technical Interview" if score >= 70
                     else "Request Portfolio" if score >= 40
                     else "Send Rejection Email"
    }