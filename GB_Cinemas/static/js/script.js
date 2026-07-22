/* =====================================================================
   GB CINEMAS — MAIN JAVASCRIPT (Vanilla JS, no jQuery)
   Handles: loader, navbar, scroll animations, seat map, live pricing,
   ticket counter, form validation, ripple buttons, clock, scroll-to-top
   ===================================================================== */

document.addEventListener("DOMContentLoaded", function () {

  /* ---------------- 1. PAGE LOADER ---------------- */
  const loader = document.getElementById("loader");
  if (loader) {
    window.addEventListener("load", function () {
      setTimeout(() => loader.classList.add("hidden"), 400);
    });
  }

  /* ---------------- 2. FLASH MESSAGE CLOSE ---------------- */
  const flashOverlay = document.getElementById("flashOverlay");
  const closeFlash = document.getElementById("closeFlash");
  if (closeFlash) {
    closeFlash.addEventListener("click", () => flashOverlay.remove());
  }

  /* ---------------- 3. LIVE CLOCK + HERO DATE ---------------- */
  const liveClock = document.getElementById("liveClock");
  const heroDate = document.getElementById("heroDate");

  function updateClock() {
    const now = new Date();
    if (liveClock) {
      liveClock.textContent = now.toLocaleTimeString("en-IN", {
        hour: "2-digit", minute: "2-digit", second: "2-digit"
      });
    }
    if (heroDate) {
      heroDate.textContent = now.toLocaleDateString("en-IN", {
        weekday: "long", year: "numeric", month: "long", day: "numeric"
      });
    }
  }
  updateClock();
  setInterval(updateClock, 1000);

  /* ---------------- 4. NAVBAR SCROLL STATE + HAMBURGER ---------------- */
  const navbar = document.getElementById("navbar");
  window.addEventListener("scroll", function () {
    if (!navbar) return;
    if (window.scrollY > 40) navbar.classList.add("scrolled");
    else navbar.classList.remove("scrolled");
  });

  const hamburger = document.getElementById("hamburger");
  const navLinks = document.querySelector(".nav-links");
  if (hamburger && navLinks) {
    hamburger.addEventListener("click", () => navLinks.classList.toggle("open"));
    navLinks.querySelectorAll("a").forEach(link =>
      link.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }

  /* ---------------- 5. SCROLL-TRIGGERED FADE-IN ---------------- */
  const fadeEls = document.querySelectorAll(".fade-in");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  fadeEls.forEach(el => observer.observe(el));

  /* ---------------- 6. SCROLL TO TOP BUTTON ---------------- */
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  if (scrollTopBtn) {
    window.addEventListener("scroll", function () {
      if (window.scrollY > 500) scrollTopBtn.classList.add("show");
      else scrollTopBtn.classList.remove("show");
    });
    scrollTopBtn.addEventListener("click", () =>
      window.scrollTo({ top: 0, behavior: "smooth" })
    );
  }

  /* ---------------- 7. BUTTON RIPPLE EFFECT ---------------- */
  document.querySelectorAll(".btn").forEach(btn => {
    btn.addEventListener("click", function (e) {
      const rect = btn.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(rect.width, rect.height);
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = (e.clientX - rect.left - size / 2) + "px";
      ripple.style.top = (e.clientY - rect.top - size / 2) + "px";
      btn.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  });

  /* ---------------- 8. "SELECT & BOOK" ON MOVIE CARDS ---------------- */
  document.querySelectorAll(".select-movie-btn").forEach(btn => {
    btn.addEventListener("click", function () {
      const movieName = btn.dataset.movie;
      const radio = document.querySelector(`.movie-radio input[value="${movieName}"]`);
      if (radio) radio.checked = true;
      document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
      recalculatePrice();
    });
  });

  /* =====================================================================
     BOOKING FORM LOGIC (only runs on the page that has #bookingForm)
     ===================================================================== */
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {

    /* ---- 9. TICKET COUNTER ---- */
    const ticketInput = document.getElementById("ticketCount");
    const increaseBtn = document.getElementById("increaseTickets");
    const decreaseBtn = document.getElementById("decreaseTickets");

    function setTicketCount(value) {
      value = Math.min(10, Math.max(1, value));
      ticketInput.value = value;
      buildSeatMap();     // seat map depends on nothing here, but re-check selection limit
      recalculatePrice();
    }

    increaseBtn.addEventListener("click", () => setTicketCount(parseInt(ticketInput.value) + 1));
    decreaseBtn.addEventListener("click", () => setTicketCount(parseInt(ticketInput.value) - 1));

    /* ---- 10. SEAT MAP GENERATION ---- */
    const seatMap = document.getElementById("seatMap");
    const selectedSeatsInput = document.getElementById("selectedSeatsInput");
    const ROWS = ["A", "B", "C", "D", "E"];
    const SEATS_PER_ROW = 10;

    // A handful of seats are randomly pre-booked to make the demo realistic.
    const BOOKED_SEATS = new Set(["A3", "A4", "B7", "C1", "C2", "D9", "E5", "E6"]);
    let selectedSeats = [];

    function buildSeatMap() {
      seatMap.innerHTML = "";
      selectedSeats = [];
      updateSelectedSeatsInput();

      ROWS.forEach(row => {
        for (let i = 1; i <= SEATS_PER_ROW; i++) {
          const seatId = row + i;
          const seatEl = document.createElement("div");
          seatEl.className = "seat";
          seatEl.textContent = seatId;
          seatEl.dataset.seat = seatId;

          if (BOOKED_SEATS.has(seatId)) {
            seatEl.classList.add("booked");
          } else {
            seatEl.addEventListener("click", () => toggleSeat(seatEl, seatId));
          }
          seatMap.appendChild(seatEl);
        }
      });
    }

    function toggleSeat(seatEl, seatId) {
      const maxSeats = parseInt(ticketInput.value) || 1;

      if (seatEl.classList.contains("selected")) {
        seatEl.classList.remove("selected");
        selectedSeats = selectedSeats.filter(s => s !== seatId);
      } else {
        if (selectedSeats.length >= maxSeats) {
          showFormError(`You can only select ${maxSeats} seat(s). Increase ticket count to pick more.`);
          return;
        }
        seatEl.classList.add("selected");
        selectedSeats.push(seatId);
      }
      clearFormError();
      updateSelectedSeatsInput();
    }

    function updateSelectedSeatsInput() {
      selectedSeatsInput.value = selectedSeats.join(",");
    }

    buildSeatMap();

    /* ---- 11. LIVE PRICE CALCULATION ---- */
    const sumTicketCost = document.getElementById("sumTicketCost");
    const sumFoodCost = document.getElementById("sumFoodCost");
    const sumGst = document.getElementById("sumGst");
    const sumConvenience = document.getElementById("sumConvenience");
    const sumTotal = document.getElementById("sumTotal");

    function getCheckedValue(name) {
      const el = bookingForm.querySelector(`input[name="${name}"]:checked`);
      return el ? el.value : null;
    }

    function recalculatePrice() {
      const seatType = getCheckedValue("seat_type");
      const foodCombo = getCheckedValue("food_combo") || "None";
      const tickets = parseInt(ticketInput.value) || 1;

      const seatPrice = SEAT_PRICES[seatType] || 0;
      const foodPrice = FOOD_COMBOS[foodCombo] || 0;

      const ticketCost = seatPrice * tickets;
      const foodCost = foodPrice * tickets;
      const subtotal = ticketCost + foodCost;
      const gst = subtotal * GST_RATE;
      const total = subtotal + gst + CONVENIENCE_FEE;

      sumTicketCost.textContent = "₹" + ticketCost.toFixed(0);
      sumFoodCost.textContent = "₹" + foodCost.toFixed(0);
      sumGst.textContent = "₹" + gst.toFixed(2);
      sumConvenience.textContent = "₹" + CONVENIENCE_FEE;
      sumTotal.textContent = "₹" + total.toFixed(2);
    }

    // Recalculate whenever seat type, food combo, or ticket count changes.
    bookingForm.addEventListener("change", function (e) {
      if (e.target.name === "seat_type" || e.target.name === "food_combo") {
        recalculatePrice();
      }
    });

    recalculatePrice();

    /* ---- 12. FORM VALIDATION BEFORE SUBMIT ---- */
    const formError = document.getElementById("formError");

    function showFormError(message) {
      formError.textContent = message;
      formError.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    function clearFormError() {
      formError.textContent = "";
    }

    bookingForm.addEventListener("submit", function (e) {
      const movie = getCheckedValue("movie");
      const showTime = getCheckedValue("show_time");
      const seatType = getCheckedValue("seat_type");
      const tickets = parseInt(ticketInput.value) || 0;

      if (!movie) {
        e.preventDefault();
        return showFormError("Please select a movie before booking.");
      }
      if (!showTime) {
        e.preventDefault();
        return showFormError("Please select a show timing.");
      }
      if (!seatType) {
        e.preventDefault();
        return showFormError("Please select a seat category.");
      }
      if (tickets < 1) {
        e.preventDefault();
        return showFormError("Number of tickets cannot be negative or zero.");
      }
      if (selectedSeats.length === 0) {
        e.preventDefault();
        return showFormError("Please select your seat(s) on the seat map.");
      }
      if (selectedSeats.length !== tickets) {
        e.preventDefault();
        return showFormError(
          `Selected seats (${selectedSeats.length}) must match number of tickets (${tickets}).`
        );
      }
      clearFormError();
      // If everything is valid, the form submits normally to Flask.
    });
  }

  /* =====================================================================
     COUNTDOWN TO NEXT SHOW (used on landing page hero, purely cosmetic)
     ===================================================================== */
  const showTimes = ["10:30", "14:30", "21:15"];
  function getNextShowCountdown() {
    const now = new Date();
    let next = null;

    for (const t of showTimes) {
      const [h, m] = t.split(":").map(Number);
      const showDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
      if (showDate > now) { next = showDate; break; }
    }
    if (!next) {
      // No more shows today - use tomorrow's morning show.
      next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 10, 30, 0);
    }
    return next - now;
  }

  // getNextShowCountdown() is available for any element that wants to
  // display "Next show starts in HH:MM:SS" - kept lightweight since the
  // hero already shows the full date.
});
