# 🎬 GB Cinemas — Movie Ticket Booking Website

A full-stack movie ticket booking demo built with **Python (Flask)**,
**HTML5**, **CSS3**, and **vanilla JavaScript** — no database, no
frameworks, just clean beginner-friendly code with a premium,
BookMyShow-style dark cinematic UI.

---

## ✨ Features

- Animated hero landing page with floating lights and a gradient background
- "Now Showing" movie grid (Varanasi, Spirit, Raaka, Dragon) with posters, ratings, genre & duration
- Step-by-step booking form: movie → show time → seat category → ticket count → seat map → food combo
- Interactive seat map (green = available, red = booked, blue = selected)
- **Live price calculator** — ticket cost, food cost, 18% GST, and convenience fee update instantly with JavaScript, no page refresh
- Server-side validation (Flask) for negative tickets, missing seats, invalid movies, mismatched seat/ticket counts
- Premium animated ticket confirmation page with a booking ID, QR placeholder, and full price breakdown
- Fully responsive, mobile-friendly, dark-mode-only design with glassmorphism cards, button ripple effects, and scroll-triggered fade-ins

---

## 📁 Folder Structure

```
GB_Cinemas/
├── app.py                  # Flask backend
├── requirements.txt
├── README.md
├── templates/
│   ├── index.html          # Landing page + booking form
│   └── confirmation.html   # Ticket confirmation page
└── static/
    ├── css/style.css       # All styling (600+ lines)
    ├── js/script.js        # All interactivity
    └── images/
        ├── varanasi.jpg
        ├── spirit.jpg
        ├── raaka.jpg
        ├── dragon.jpg
        └── logo.png
```

---

## 🚀 How to Run

**1. Make sure Python 3.8+ is installed.**

```bash
python --version
```

**2. (Optional but recommended) Create a virtual environment.**

```bash
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate
```

**3. Install the dependencies.**

```bash
pip install -r requirements.txt
```

**4. Run the app.**

```bash
python app.py
```

**5. Open your browser and go to:**

```
http://127.0.0.1:5000
```

That's it — no database setup required! 🎉

---

## 🧭 How It Works

1. **Landing page (`index.html`)** shows the hero section and the "Now
   Showing" movie grid, followed by the booking form.
2. As the user picks a **seat category**, **number of tickets**, or a
   **food combo**, `script.js` recalculates the ticket cost, food cost,
   GST (18%), convenience fee, and grand total live — entirely in the
   browser, with no page reload.
3. The user clicks seats directly on the **visual seat map**. The
   number of seats picked must match the number of tickets chosen.
4. On **"Book Now"**, the form is validated in JavaScript first (for a
   snappy experience), then submitted to Flask's `/book` route, which
   validates everything again on the server, calculates the final
   bill, generates a random **booking ID**, and renders the
   **confirmation ticket**.
5. No database is used — all movie/price/food data lives in Python
   dictionaries inside `app.py`, and booking details travel from the
   form straight to the confirmation page via Flask's `render_template`.

---

## 🎨 Design System

| Token          | Value      |
|----------------|------------|
| Background     | `#0B1026`  |
| Primary        | `#E50914`  |
| Secondary      | `#FFD166`  |
| Cards          | `#1C2340`  |
| Text           | `#FFFFFF`  |
| Accent (Cyan)  | `#00D4FF`  |

Fonts: **Poppins** (display) + **Montserrat** (body). Icons: **Font Awesome 6**.

---

## 🛠️ Notes for Beginners

- Every important function in `app.py` has a comment explaining what it does.
- The seat map, price calculator, and validation logic are all in
  `static/js/script.js`, broken into clearly numbered sections.
- The poster images in `static/images/` are simple generated
  placeholders — swap them out with your own artwork any time by
  replacing the files (keep the same filenames, or update the
  `MOVIES` dictionary in `app.py`).
- To add a new movie, just add an entry to the `MOVIES` dictionary in
  `app.py` and drop a poster image into `static/images/`.

Enjoy building on top of GB Cinemas! 🍿
