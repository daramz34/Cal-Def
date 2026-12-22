def calculate_bmr(weight, height, age, sex):
    bmr = 10 * weight + 6.25 * height -5 * age
    sex = sex.lower()
    if sex in ("m", "male"):
        bmr += 5
    elif sex in ("f", "female"):
        bmr -= 161
    else:
        raise ValueError("Sex must be male or female")

    return bmr





ACTIVITY_MULTIPLIERS = {
    "sedentary": 1.2,
    "light": 1.375,
    "moderate": 1.55,
    "very_active": 1.725,
}
def calculate_tdee(bmr, activity_level):
    activity_level = activity_level.lower()
    if activity_level not in ACTIVITY_MULTIPLIERS:
        raise ValueError("Invalid activity level.")
    
    tdee = bmr * ACTIVITY_MULTIPLIERS[activity_level]
    return tdee





def calculate_target(tdee, sex, deficit=500):
    sex = sex.lower()
    if sex in ("m", "male"):
        target_calories = max(tdee - deficit,1500)
    elif sex in ("f", "female"):
        target_calories = max(tdee - deficit, 1200)
    else:
        raise ValueError("Sex must be male or female")

    return target_calories





MET_VALUES = {
    "walking": 3.5,
    "running": 7.0,
    "cycling": 7.5,
    "swimming": 6,
    "skipping_rope": 11
}

def calories_to_minutes(calories, weight):
    if calories <= 0 or weight <= 0:
        raise ValueError("Calories and weight must be greater than zero.")

    results = {}
    for name, met in MET_VALUES.items():
        hours = calories / (met *  weight )
        results[name] = round(hours * 60)

    return results




if __name__ == "__main__":
    weight = float(input("Enter your weight in kg: "))
    height = float(input("Enter your height in cm: "))
    age = int(input("Enter your age: "))
    sex = input("Enter sex(M or F): ")


    
    bmr = calculate_bmr(weight, height, age, sex)
    tdee = calculate_tdee(bmr, "moderate")
    print(calculate_target(tdee, sex))
    print(calculate_target(1600, "f"))
    print(calories_to_minutes(300, 84))

