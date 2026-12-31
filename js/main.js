(function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  function closeNav() {
    if (!toggle || !nav) return;
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
    if (document.body.style.overflow === "hidden") document.body.style.overflow = "";
    if (document.documentElement.style.overflow === "hidden") document.documentElement.style.overflow = "";
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (!link || !nav.contains(link)) return;
      closeNav();
    });
  }
  window.addEventListener("pageshow", closeNav);

  var drop = document.querySelector(".nav-drop");
  if (drop) {
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") drop.classList.remove("open");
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
  var sliders = document.querySelectorAll("[data-ba]");
  if (sliders.length && "IntersectionObserver" in window) {
    var sliderWatch = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        initSlider(entry.target);
        sliderWatch.unobserve(entry.target);
      });
    }, { rootMargin: "200px 0px" });
    sliders.forEach(function (slider) { sliderWatch.observe(slider); });
  } else {
    sliders.forEach(initSlider);
  }

  var lightbox = document.querySelector("#lightbox");
  if (lightbox) {
    var lightImg = lightbox.querySelector("img");
    var lightCap = lightbox.querySelector(".lightbox-caption");
    document.querySelectorAll(".gallery-open").forEach(function (button) {
      button.addEventListener("click", function () {
        var img = button.querySelector("img");
        if (!img) return;
        lightImg.src = img.currentSrc || img.src;
        lightImg.alt = img.alt;
        lightCap.textContent = button.getAttribute("data-caption") || img.alt;
        lightbox.showModal();
      });
    });
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) lightbox.close();
    });
  }

  var thanks = document.querySelector("#thanks");
  if (thanks && window.location.hash === "#thanks") {
    thanks.hidden = false;
  }

  function settleHash() {
    var id = window.location.hash.slice(1);
    var target = id && document.getElementById(id);
    if (!target) return;
    var root = document.documentElement;
    var previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    var tries = 0;
    function tick() {
      target.scrollIntoView({ behavior: "auto", block: "start" });
      var top = target.getBoundingClientRect().top;
      if (top < 100 || top > 140) window.scrollBy(0, top - 112);
      tries += 1;
      if (tries < 16) {
        window.setTimeout(tick, 50);
      } else {
        root.style.scrollBehavior = previous;
      }
    }
    window.setTimeout(tick, 20);
  }
  document.addEventListener("click", function (event) {
    var link = event.target.closest("a[href*='#']");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    var hashAt = href.indexOf("#");
    if (hashAt === -1) return;
    var path = href.slice(0, hashAt);
    var id = href.slice(hashAt + 1);
    if (!id) return;
    var samePage = !path || path === "index.html" || path === "./index.html" || path === window.location.pathname;
    if (!samePage || !document.getElementById(id)) return;
    event.preventDefault();
    if (window.location.hash !== "#" + id) {
      history.pushState(null, "", "#" + id);
    }
    settleHash();
  });
  window.addEventListener("hashchange", settleHash);
  if (window.location.hash) {
    window.addEventListener("load", settleHash);
  }

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var popQuery = window.matchMedia("(max-width: 700px), (hover: none)");
  var popItems = document.querySelectorAll(".service-card, .grid-3 > .card, .grid-2 > .card, .gallery-item");
  if (popItems.length && "IntersectionObserver" in window && !reduceMotion.matches) {
    var popWatch = new IntersectionObserver(function (entries) {
      if (!popQuery.matches) return;
      entries.forEach(function (entry) {
        var item = entry.target;
        if (entry.isIntersecting) {
          var order = Number(item.getAttribute("data-pop-order") || "0");
          item.style.transitionDelay = (order % 3) * 70 + "ms";
          item.classList.add("is-popped");
        } else {
          item.style.transitionDelay = "0ms";
          item.classList.remove("is-popped");
        }
      });
    }, { rootMargin: "-38% 0px -38% 0px", threshold: 0 });
    popItems.forEach(function (item, index) {
      item.setAttribute("data-pop-order", String(index));
      popWatch.observe(item);
    });
  }

  var form = document.querySelector("#quote-form");
  if (!form) return;
  var status = form.querySelector(".form-status");
  var next = form.querySelector("[name='_next']");
  if (next) {
    next.value = window.location.origin + window.location.pathname + "#thanks";
  }

  form.addEventListener("submit", function (event) {
    if (form.querySelector("[name='_honey']").value) {
      event.preventDefault();
      return;
    }

    var multipart = form.getAttribute("enctype") === "multipart/form-data";
    var service = form.service.value;
    var missing = !form.name.value.trim() || !form.phone.value.trim() || !form.email.value.trim() || !service || !form.area.value.trim();
    if (missing) {
      event.preventDefault();
      status.textContent = "Please fill in your name, phone, email, what you need, and area or Eircode.";
      status.className = "form-status err";
      return;
    }

    if (multipart) {
      status.textContent = "Sending your quote request...";
      status.className = "form-status";
      return;
    }

    event.preventDefault();
    var data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      service: service,
      area: form.area.value.trim(),
      message: form.message.value.trim(),
      Source: "CleanSerene",
      _subject: "Clean & Serene quote request"
    };

    status.textContent = "Sending your quote request...";
    status.className = "form-status";

    fetch("https://formsubmit.co/ajax/kieran@teamkmresults.com", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then(function () {
        form.reset();
        status.textContent = "Thank you. Your quote request has been sent. We will be in touch shortly.";
        status.className = "form-status ok";
      })
      .catch(function () {
        status.textContent = "Sorry, the form could not be sent. Please call 085 188 8698 or message us on WhatsApp.";
        status.className = "form-status err";
      });
  });
})();
