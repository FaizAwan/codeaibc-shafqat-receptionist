// AI Receptionist sales page — demo chat + booking form (browser only, no backend).
(function () {
  "use strict";

  /* ---------- Footer year ---------- */
  var yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  /* =====================================================
     Demo chat
  ===================================================== */
  var MENU = {
    "biryani": { label: "Chicken Biryani", price: 350 },
    "cold drink": { label: "Cold Drink", price: 100 },
    "karahi": { label: "Chicken Karahi", price: 1200 },
    "naan": { label: "Naan", price: 50 },
    "raita": { label: "Raita", price: 80 }
  };

  var log = document.getElementById("chat-log");
  var form = document.getElementById("chat-form");
  var input = document.getElementById("chat-input");
  var quickBtn = document.getElementById("quick-example");

  // Conversation state: greeting -> order -> name -> phone -> address -> summary
  var state = "greeting";
  var order = null;      // { items: [{label, qty, price}], total }
  var customer = { name: "", phone: "", address: "" };
  var appt = null;       // { name, phone, time } for appointments

  function addMsg(text, who) {
    var div = document.createElement("div");
    div.className = "msg " + who;
    div.textContent = text;
    log.appendChild(div);
    log.scrollTop = log.scrollHeight;
  }
  function botSay(text) { addMsg(text, "bot"); }
  function userSay(text) { addMsg(text, "user"); }

  // Parse the order text into items. Returns null if nothing recognised.
  function parseOrder(text) {
    var t = text.toLowerCase();
    // Normalise: "cold-drink" and "drink" both mean Cold Drink (qty 1 if unspecified).
    t = t.replace(/cold[\s-]?drink/g, "cold drink");
    t = t.replace(/\bdrink\b/g, "cold drink");
    var items = [];
    Object.keys(MENU).forEach(function (key) {
      // Match "2 biryani", "biryani", "2x biryani" — avoid matching inside longer words.
      var re = new RegExp("(\\d+)\\s*(?:x\\s*)?" + key.replace(" ", "\\s+"), "g");
      var m = re.exec(t);
      var qty = m ? parseInt(m[1], 10) : (t.indexOf(key) !== -1 ? 1 : 0);
      if (qty > 0) items.push({ key: key, label: MENU[key].label, qty: qty, price: MENU[key].price });
    });
    if (!items.length) return null;
    var total = 0;
    items.forEach(function (it) { total += it.qty * it.price; });
    return { items: items, total: total };
  }

  function isAppointment(text) {
    return /\b(appointment|book\s+a\s+(time|slot)|booking|schedule|visit|checkup|salon|doctor)\b/i.test(text);
  }

  function orderSummaryText() {
    var lines = ["Order summary:"];
    order.items.forEach(function (it) {
      lines.push(it.qty + "x " + it.label + " (Rs " + it.price + " each) = Rs " + (it.qty * it.price));
    });
    lines.push("Total: Rs " + order.total);
    lines.push("Name: " + customer.name);
    lines.push("Phone: " + customer.phone);
    lines.push("Address: " + customer.address);
    lines.push("");
    lines.push("This is a demo order — it has NOT been sent to a real restaurant.");
    return lines.join("\n");
  }

  function handle(text) {
    userSay(text);
    var t = text.toLowerCase();

    // Step-by-step flow while collecting customer details.
    if (state === "ask-name") {
      customer.name = text.trim();
      state = "ask-phone";
      botSay("Thanks, " + customer.name + ". What is your phone number?");
      return;
    }
    if (state === "ask-phone") {
      customer.phone = text.trim();
      state = "ask-address";
      botSay("Got it. What is your delivery address?");
      return;
    }
    if (state === "ask-address") {
      customer.address = text.trim();
      state = "done";
      botSay(orderSummaryText());
      botSay("You can type another order to start a new demo, or scroll down to book a free demo.");
      state = "greeting";
      order = null;
      return;
    }
    if (state === "appt-name") {
      appt.name = text.trim();
      state = "appt-phone";
      botSay("Thank you, " + appt.name + ". What is your phone number?");
      return;
    }
    if (state === "appt-phone") {
      appt.phone = text.trim();
      state = "appt-time";
      botSay("What is your preferred time for the appointment?");
      return;
    }
    if (state === "appt-time") {
      appt.time = text.trim();
      state = "done";
      botSay(
        "Appointment summary:\n" +
        "Name: " + appt.name + "\n" +
        "Phone: " + appt.phone + "\n" +
        "Preferred time: " + appt.time + "\n\n" +
        "This is a demo appointment — it has NOT been sent to a real business."
      );
      botSay("You can type another order or appointment to try the demo again.");
      state = "greeting";
      appt = null;
      return;
    }

    // New message: appointment wording first, then order parsing.
    if (isAppointment(t)) {
      appt = { name: "", phone: "", time: "" };
      state = "appt-name";
      botSay("I can book an appointment for you. May I have your name, please?");
      return;
    }

    var parsed = parseOrder(t);
    if (parsed) {
      order = parsed;
      state = "ask-name";
      var lines = ["Here is your order:"];
      parsed.items.forEach(function (it) {
        lines.push(it.qty + "x " + it.label + " (Rs " + it.price + " each) = Rs " + (it.qty * it.price));
      });
      lines.push("Total: Rs " + parsed.total);
      botSay(lines.join("\n"));
      botSay("May I have your name for the order?");
      return;
    }

    // Fallback help message.
    botSay(
      "Sorry, I did not recognise that. Try something like:\n" +
      "\"2 biryani + 1 cold drink\" or \"2 biryani + cold drink\"\n" +
      "You can also type \"appointment\" to book one. Sample menu prices are listed above."
    );
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    handle(text);
    input.value = "";
    input.focus();
  });

  quickBtn.addEventListener("click", function () {
    var example = "2 biryani + 1 cold drink";
    input.value = "";
    handle(example);
  });

  // Greet on load.
  botSay(
    "Hello! Welcome to our demo restaurant. I am the AI Receptionist.\n" +
    "You can type an order like \"2 biryani + 1 cold drink\", or type \"appointment\" to book one.\n" +
    "Note: this is a browser demo with sample menu prices."
  );

  /* =====================================================
     Book a free demo form (localStorage)
  ===================================================== */
  var bookForm = document.getElementById("book-form");
  var success = document.getElementById("book-success");

  function setError(id, show) {
    var err = document.getElementById(id + "-err");
    var field = document.getElementById(id);
    if (err) err.hidden = !show;
    if (field) field.setAttribute("aria-invalid", show ? "true" : "false");
  }

  bookForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = document.getElementById("bk-name").value.trim();
    var phone = document.getElementById("bk-phone").value.trim();
    var biz = document.getElementById("bk-biz").value.trim();

    var ok = true;
    setError("bk-name", !name); if (!name) ok = false;
    var phoneOk = (phone.replace(/\D/g, "").length >= 7);
    setError("bk-phone", !phoneOk); if (!phoneOk) ok = false;
    setError("bk-biz", !biz); if (!biz) ok = false;
    if (!ok) return;

    try {
      var key = "aiReceptionistDemoLeads";
      var leads = [];
      try { leads = JSON.parse(localStorage.getItem(key)) || []; } catch (err) { leads = []; }
      leads.push({ name: name, phone: phone, business: biz, at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(leads));
    } catch (err) {
      // Storage may be unavailable; still show the success message.
    }

    success.textContent = "Thank you, " + name + "! We have received your demo request for " + biz +
      " and we will contact you soon on " + phone + ".";
    success.hidden = false;
    bookForm.reset();
  });
})();