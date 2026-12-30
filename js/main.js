(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function initSlider(slider) {
    if (slider.dataset.ready) return;
    var range = slider.querySelector(".ba-range");
    var frame = slider.querySelector(".ba-frame");
    if (!range || !frame) return;
    slider.dataset.ready = "1";
    function setPos(value) {
      var pos = Math.max(0, Math.min(100, Number(value)));
      frame.style.setProperty("--pos", pos + "%");
      range.value = String(pos);
      range.setAttribute("aria-valuenow", String(pos));
    }
    range.addEventListener("input", function () { setPos(range.value); });
    setPos(range.value);
  }
  document.querySelectorAll("[data-ba]").forEach(initSlider);

  var lightbox = document.querySelector("#lightbox");
  if (lightbox) {
    var lightImg = lightbox.querySelector("img");
    var lightCap = lightbox.querySelector(".lightbox-caption");
    document.querySelectorAll(".gallery-open").forEach(function (button) {
      button.addEventListener("click", function () {
        var img = button.querySelector("img");
        if (!img) return;
        lightImg.src = img.getAttribute("src") || img.currentSrc || img.src;
        lightImg.alt = img.alt;
        lightCap.textContent = button.getAttribute("data-caption") || img.alt;
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) lightbox.close();
    });
  }

  var form = document.querySelector("#quote-form");
  if (!form) return;
  var status = form.querySelector(".form-status");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (form.querySelector("[name='_honey']") && form.querySelector("[name='_honey']").value) return;

    var name = form.name.value.trim();
    var phone = form.phone.value.trim();
    var email = form.email.value.trim();
    var service = form.service.value;
    var area = form.area.value.trim();
    var message = form.message.value.trim();
    var photo = form.photo && form.photo.files && form.photo.files[0];

    if (!name || !phone || !email || !service || !area) {
      status.textContent = "Please fill in your name, phone, email, what you need, and area or Eircode.";
      status.className = "form-status err";
      return;
    }

    var body = [
      "Name: " + name,
      "Phone: " + phone,
      "Email: " + email,
      "Service: " + service,
      "Area or Eircode: " + area,
      "Message: " + (message || "(none)"),
      photo ? "Photo selected: " + photo.name + " (please attach this photo in the email)" : "Photo: none"
    ].join("\n");

    // TODO: replace this mailto fallback with a form endpoint that can accept photo uploads.
    var mailto = "mailto:[EMAIL]?subject=" + encodeURIComponent("Clean & Serene quote request") +
      "&body=" + encodeURIComponent(body);
    status.textContent = photo
      ? "Opening your email app. Please attach the photo before sending. TODO: connect a form backend so photos can upload automatically."
      : "Opening your email app with the quote request. TODO: replace [EMAIL] and connect a form backend.";
    status.className = "form-status ok";
    window.location.href = mailto;
  });
})();
