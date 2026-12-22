from app import calculator, models, schemas


def build_plan(profile: models.Profile) -> schemas.TargetOut:
    bmr = calculator.calculate_bmr(
        profile.weight_kg, profile.height_cm, profile.age, profile.sex
    )
    tdee = calculator.calculate_tdee(bmr, profile.activity_level)
    target = calculator.calculate_target(tdee, profile.sex, profile.deficit)

    return schemas.TargetOut(
        bmr=round(bmr),
        tdee=round(tdee),
        deficit=profile.deficit,
        daily_target=round(target),
    )