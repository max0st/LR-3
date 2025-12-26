import numpy as np
from scipy.optimize import minimize

def calculate_position(satellites_data):
    def objective(point):
        x, y = point
        total_error = 0

        for sat_x, sat_y, measured_dist in satellites_data:
            # Calculate distance from point to satellite
            calc_dist = np.sqrt((x - sat_x) ** 2 + (y - sat_y) ** 2)
            # Add squared error
            total_error += (calc_dist - measured_dist) ** 2

        return total_error

    # Initial guess: average position of satellites
    avg_x = np.mean([s[0] for s in satellites_data])
    avg_y = np.mean([s[1] for s in satellites_data])
    initial_guess = [avg_x, avg_y]

    # Minimize objective function
    result = minimize(objective, initial_guess)

    return result.x.tolist()
