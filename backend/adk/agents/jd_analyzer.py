async def analyze_jd(job_description: str) -> dict:
    skills = []
    keywords = ["React", "Python", "Node", "AWS", "Docker",
                "SQL", "TypeScript", "Java", "Kubernetes", "FastAPI"]
    for kw in keywords:
        if kw.lower() in job_description.lower():
            skills.append(kw)

    seniority = "Senior" if any(w in job_description.lower()
                for w in ["senior", "lead", "principal"]) else "Mid"

    return {
        "extracted_skills": skills if skills else ["JavaScript", "Communication"],
        "seniority_level": seniority,
        "salary_range": "$80,000 - $120,000",
        "department": "Engineering"
    }