ROLE_RULES = {
    "Backend Developer": {"Java": 70, "SQL": 75, "Node": 65},
    "Frontend Developer": {"React": 75, "Security": 50},
    "Full Stack Developer": {"React": 65, "Node": 65, "SQL": 60},
    "Data Analyst Intern": {"SQL": 80},
}


def rank_roles(skills):
    ranked = []
    for role, requirements in ROLE_RULES.items():
        if not requirements:
            score = 0
        else:
            score = sum(min(100, (skills.get(skill, 0) / required) * 100) for skill, required in requirements.items()) / len(requirements)
        ranked.append({"roleName": role, "matchScore": round(score, 2)})
    return sorted(ranked, key=lambda item: item["matchScore"], reverse=True)
