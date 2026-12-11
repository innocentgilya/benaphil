// Shared behaviour for every page.
(function () {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- Header: solid background once the page scrolls ----------
    var header = document.querySelector(".site-header");
    function onScroll() {
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // ---------- Mobile menu (CSS checkbox toggle) ----------
    var toggle = document.getElementById("nav-toggle");
    if (toggle) {
        document.querySelectorAll(".site-nav a").forEach(function (link) {
            link.addEventListener("click", function () {
                toggle.checked = false;
            });
        });
        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") toggle.checked = false;
        });
    }

    // ---------- Footer year ----------
    document.querySelectorAll("[data-year]").forEach(function (el) {
        el.textContent = new Date().getFullYear();
    });

    // ---------- Count-up numbers ----------
    function countUp(el) {
        var target = parseFloat(el.getAttribute("data-count"));
        var suffix = el.getAttribute("data-suffix") || "";
        if (isNaN(target) || reduceMotion) return;
        var start = null;
        var duration = 1600;
        function frame(ts) {
            if (!start) start = ts;
            var p = Math.min((ts - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 4);
            el.textContent = Math.round(target * eased) + suffix;
            if (p < 1) requestAnimationFrame(frame);
        }
        el.textContent = "0" + suffix;
        requestAnimationFrame(frame);
    }

    // ---------- Scroll reveal ----------
    var revealEls = document.querySelectorAll("[data-reveal]");
    var countEls = document.querySelectorAll("[data-count]");

    if (!("IntersectionObserver" in window) || reduceMotion) {
        revealEls.forEach(function (el) {
            el.removeAttribute("data-reveal");
        });
    } else {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var el = entry.target;
                el.classList.add("is-visible");
                revealObserver.unobserve(el);
                // Hand control back to normal hover transitions once revealed.
                setTimeout(function () {
                    el.removeAttribute("data-reveal");
                    el.classList.remove("is-visible");
                }, 1600);
            });
        }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
        revealEls.forEach(function (el) {
            revealObserver.observe(el);
        });

        var countObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                countUp(entry.target);
                countObserver.unobserve(entry.target);
            });
        }, { threshold: 0.6 });
        countEls.forEach(function (el) {
            countObserver.observe(el);
        });
    }

    // ---------- Contact form ----------
    var form = document.getElementById("enquiry-form");
    if (!form) return;

    // Address that receives enquiries.
    var ENQUIRY_EMAIL = "pyugi@benaphilconsultants.com";

    var select = document.getElementById("organisation");
    var params = new URLSearchParams(window.location.search);
    var org = params.get("org");
    if (org && select && select.querySelector('option[value="' + org + '"]')) {
        select.value = org;
    }

    // Tint the page in the chosen organisation's colours.
    function applyTheme() {
        document.body.classList.toggle("theme-bird", select.value === "bird");
        document.body.classList.toggle("theme-benaphil", select.value === "consulting");
    }
    select.addEventListener("change", applyTheme);
    applyTheme();

    var status = document.getElementById("form-status");

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var data = new FormData(form);
        var orgLabel = select.options[select.selectedIndex].text;

        var body = [
            "Name: " + data.get("name"),
            "Email: " + data.get("email"),
            "Phone: " + (data.get("phone") || "-"),
            "Organisation: " + (data.get("company") || "-"),
            "Enquiry for: " + orgLabel,
            "",
            data.get("message")
        ].join("\n");

        window.location.href =
            "mailto:" + ENQUIRY_EMAIL +
            "?subject=" + encodeURIComponent("[" + orgLabel + "] " + data.get("subject")) +
            "&body=" + encodeURIComponent(body);

        status.textContent =
            "Your email app should now open with the enquiry ready to send. " +
            "If nothing happened, email us directly at " + ENQUIRY_EMAIL + ".";
    });
})();
