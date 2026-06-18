DIFFICULTIES = ["EASY", "MEDIUM", "HARD"]


def estimate_theta(responses):
    if not responses:
        return 0.0
    correct = sum(1 for response in responses if response.isCorrect)
    raw = (correct / len(responses)) * 2 - 1
    return round(raw, 3)


def next_difficulty(current_difficulty, responses):
    theta = estimate_theta(responses)
    current_index = DIFFICULTIES.index(current_difficulty) if current_difficulty in DIFFICULTIES else 1

    if responses:
        current_index += 1 if responses[-1].isCorrect else -1
    elif theta > 0.5:
        current_index += 1
    elif theta < -0.5:
        current_index -= 1

    bounded = max(0, min(len(DIFFICULTIES) - 1, current_index))
    return DIFFICULTIES[bounded], theta
