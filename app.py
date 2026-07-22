"""
GB Cinemas - Movie Ticket Booking Website
-------------------------------------------
A simple Flask backend that powers a movie ticket booking demo.
No database is used - all "server side" data lives in Python
dictionaries/lists defined below, and booking details are passed
from the booking form straight through to the confirmation page.

Run with:  python app.py
"""

from flask import Flask, render_template, request, redirect, url_for, flash
import random
import string
import os
from datetime import datetime, timedelta

# Point Flask to the templates and static folders inside GB_Cinemas
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
app = Flask(
    __name__,
    template_folder=os.path.join(BASE_DIR, "GB_Cinemas", "templates"),
    static_folder=os.path.join(BASE_DIR, "GB_Cinemas", "static"),
)
app.secret_key = "gb-cinemas-secret-key"  # needed for flash() messages


# ---------------------------------------------------------------------------
# STATIC "DATABASE" (plain Python data - no real database is used)
# ---------------------------------------------------------------------------

# Details for every movie shown at GB Cinemas.
MOVIES = {
    "Varanasi": {
        "poster": "varanasi.jpg",
        "genre": "Mystery / Thriller",
        "duration": "3h 05m",
        "rating": "9.4",
        "language": "Telugu, Tamil, Hindi, English, Malayalam, Kannada, Spanish, French, German, Italian, Japanese, Korean, Chinese",
    },
    "Spirit": {
        "poster": "spirit.jpg",
        "genre": "Action/Crime",
        "duration": "3h 00m",
        "rating": "8.9",
        "language": "Telugu, Tamil, Hindi, English, Malayalam, Kannada",
    },
    "Raaka": {
        "poster": "raaka.jpg",
        "genre": "Sci-Fi/ Drama",
        "duration": "2h 54m",
        "rating": "8.1",
        "language": "Telugu, Tamil, Hindi, English, Malayalam, Kannada",
    },
    "Dragon": {
        "poster": "dragon.jpg",
        "genre": "Action/Adventure/Period Drama",
        "duration": "2h 41m",
        "rating": "8.6",
        "language": "Telugu, Tamil, Hindi, English, Malayalam, Kannada",
    },
}

# Prices per seat category (in rupees).
SEAT_PRICES = {
    "Economy": 99,
    "Balcony": 149,
    "Recliners": 249,
}

# Prices for each food combo (in rupees).
FOOD_COMBOS = {
    "None": 0,
    "Popcorn": 120,
    "Popcorn + Coke": 180,
    "Nachos Combo": 220,
    "Family Combo": 450,
}

# Show timings offered every day.
SHOW_TIMES = ["Morning - 10:30 AM", "Matinee - 02:30 PM", "Night - 09:15 PM"]

GST_RATE = 0.18          # 18% GST on the ticket + food subtotal
CONVENIENCE_FEE = 30     # flat convenience fee per booking


def generate_booking_id():
    """Create a random, human-friendly booking ID e.g. GB-7F3K9Q."""
    chars = string.ascii_uppercase + string.digits
    return "GB-" + "".join(random.choices(chars, k=6))


def calculate_bill(seat_type, tickets, food_combo):
    """
    Given the seat type, number of tickets and food combo,
    work out every line of the bill. Returns a dictionary so the
    confirmation page can show a full breakdown.
    """
    ticket_cost = SEAT_PRICES.get(seat_type, 0) * tickets
    food_cost = FOOD_COMBOS.get(food_combo, 0) * tickets
    subtotal = ticket_cost + food_cost
    gst = round(subtotal * GST_RATE, 2)
    grand_total = round(subtotal + gst + CONVENIENCE_FEE, 2)

    return {
        "ticket_cost": ticket_cost,
        "food_cost": food_cost,
        "gst": gst,
        "convenience_fee": CONVENIENCE_FEE,
        "grand_total": grand_total,
    }


# ---------------------------------------------------------------------------
# ROUTES
# ---------------------------------------------------------------------------

@app.route("/")
def index():
    """Landing page + booking form."""
    return render_template(
        "index.html",
        movies=MOVIES,
        seat_prices=SEAT_PRICES,
        food_combos=FOOD_COMBOS,
        show_times=SHOW_TIMES,
        gst_rate=int(GST_RATE * 100),
        convenience_fee=CONVENIENCE_FEE,
        current_year=datetime.now().year,
    )


@app.route("/book", methods=["POST"])
def book():
    """
    Handles the booking form submission.
    Validates the input, calculates the total, generates a booking ID
    and renders the confirmation ticket.
    """

    # --- Read form data -----------------------------------------------
    movie = request.form.get("movie", "").strip()
    show_time = request.form.get("show_time", "").strip()
    seat_type = request.form.get("seat_type", "").strip()
    food_combo = request.form.get("food_combo", "None").strip()
    seats_raw = request.form.get("selected_seats", "").strip()
    tickets_raw = request.form.get("tickets", "").strip()

    # --- Validation ------------------------------------------------------
    errors = []

    if movie not in MOVIES:
        errors.append("Please choose a valid movie.")

    if show_time not in SHOW_TIMES:
        errors.append("Please choose a valid show time.")

    if seat_type not in SEAT_PRICES:
        errors.append("Please choose a valid seat category.")

    if food_combo not in FOOD_COMBOS:
        food_combo = "None"

    # Ticket count must be a positive whole number between 1 and 10.
    try:
        tickets = int(tickets_raw)
        if tickets < 1 or tickets > 10:
            errors.append("Number of tickets must be between 1 and 10.")
    except (ValueError, TypeError):
        tickets = 0
        errors.append("Number of tickets is invalid.")

    # Seats must have been picked on the seat map, and the count must
    # match the number of tickets chosen.
    selected_seats = [s for s in seats_raw.split(",") if s.strip()]
    if not selected_seats:
        errors.append("Please select at least one seat from the seat map.")
    elif tickets and len(selected_seats) != tickets:
        errors.append(
            f"You selected {len(selected_seats)} seat(s) but chose {tickets} ticket(s). "
            "They must match."
        )

    if errors:
        for e in errors:
            flash(e)
        return redirect(url_for("index"))

    # --- Everything is valid: calculate the bill ------------------------
    bill = calculate_bill(seat_type, tickets, food_combo)
    booking_id = generate_booking_id()

    now = datetime.now()
    booking_date = now.strftime("%d %b %Y")
    booking_time = now.strftime("%I:%M %p")

    return render_template(
        "confirmation.html",
        booking_id=booking_id,
        movie=movie,
        movie_info=MOVIES[movie],
        show_time=show_time,
        seat_type=seat_type,
        seats=selected_seats,
        tickets=tickets,
        food_combo=food_combo,
        bill=bill,
        booking_date=booking_date,
        booking_time=booking_time,
        cinema_name="GB Cinemas - IMAX Screen 3, City Mall",
    )


if __name__ == "__main__":
    # debug=True gives helpful error pages while developing.
    app.run(debug=True)
