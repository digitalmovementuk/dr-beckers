/*
 * Digital Movement UK — privacy-first analytics
 * Destination: Google Analytics 4 — G-3WSHWP27M6
 * Consent: Google Consent Mode v2 (analytics opt-in; advertising always denied)
 */
(function () {
  "use strict";

  var GA_MEASUREMENT_ID = "G-3WSHWP27M6";
  var CONSENT_KEY = "dmuk_analytics_consent_v3";
  var RECIPIENT_KEYS = ["dm_recipient", "recipient", "rid", "lead"];
  var MAX_TEXT_LENGTH = 80;
  var consentChoice = readConsent();
  var activeSeconds = 0;
  var lastEngagementSent = 0;
  var formStarted = new WeakSet();
  var viewedSections = new WeakSet();
  var scrollMarks = [25, 50, 75, 90, 100];
  var sentScrollMarks = {};
  var recipientHash = "";
  var recipientEventSent = false;
  var recipientRawCode = stripRecipientFromUrl();

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () {
    window.dataLayer.push(arguments);
  };

  window.gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500
  });
  window.gtag("set", "ads_data_redaction", true);
  window.gtag("set", "url_passthrough", false);

  if (consentChoice) {
    applyConsent(consentChoice, false);
  }

  loadGoogleAnalytics();
  prepareRecipientHash();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialiseTracking, { once: true });
  } else {
    initialiseTracking();
  }

  function loadGoogleAnalytics() {
    window.gtag("js", new Date());
    window.gtag("config", GA_MEASUREMENT_ID, {
      send_page_view: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var firstScript = document.getElementsByTagName("script")[0];
    var analyticsScript = document.createElement("script");
    analyticsScript.async = true;
    analyticsScript.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA_MEASUREMENT_ID);
    firstScript.parentNode.insertBefore(analyticsScript, firstScript);
  }

  function readConsent() {
    try {
      var stored = JSON.parse(localStorage.getItem(CONSENT_KEY) || "null");
      return stored && (stored.choice === "granted" || stored.choice === "denied")
        ? stored.choice
        : "";
    } catch (_error) {
      return "";
    }
  }

  function saveConsent(choice) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({
        choice: choice,
        updated_at: new Date().toISOString(),
        version: 3
      }));
    } catch (_error) {
      // Consent still applies for the current page if storage is unavailable.
    }
  }

  function applyConsent(choice, announce) {
    consentChoice = choice;
    window.gtag("consent", "update", {
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
      analytics_storage: choice,
      functionality_storage: "granted",
      security_storage: "granted"
    });
    saveConsent(choice);

    if (announce && choice === "granted") {
      sendEvent("analytics_consent_update", {
        consent_state: "granted"
      });
      sendEvent("page_view", {
        page_title: document.title,
        page_location: location.href,
        page_path: location.pathname
      });
      sendAttributionEvent();
      sendRecipientEvent();
    }
  }

  function initialiseTracking() {
    injectConsentControls();
    bindClickTracking();
    bindFormTracking();
    observeSections();
    observeCalendars();
    trackScrollDepth();
    trackEngagement();
    sendAttributionEvent();
  }

  function injectConsentControls() {
    var style = document.createElement("style");
    style.textContent =
      "#dmuk-consent{position:fixed;z-index:2147483646;left:50%;bottom:max(16px,env(safe-area-inset-bottom));width:min(680px,calc(100% - 28px));transform:translateX(-50%);padding:18px;border:1px solid rgba(255,255,255,.18);border-radius:20px;background:#1a0e2e;color:#fff;box-shadow:0 20px 70px rgba(0,0,0,.35);font:500 14px/1.5 system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;text-align:left}" +
      "#dmuk-consent[hidden]{display:none!important}#dmuk-consent strong{display:block;margin-bottom:5px;font-size:16px}#dmuk-consent p{margin:0;color:#eee6f4}" +
      "#dmuk-consent a{color:#ffd24a;text-decoration:underline;text-underline-offset:3px}#dmuk-consent-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:14px}" +
      "#dmuk-consent button{min-height:42px;padding:9px 15px;border:1px solid rgba(255,255,255,.3);border-radius:999px;background:transparent;color:#fff;font:700 13px/1 system-ui,-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;cursor:pointer}" +
      "#dmuk-consent button[data-choice=granted]{border-color:#ffd24a;background:#ffd24a;color:#1a0e2e}#dmuk-consent button:focus-visible,#dmuk-consent-settings:focus-visible{outline:3px solid #f53ba3;outline-offset:3px}" +
      "#dmuk-consent-settings{position:fixed;z-index:2147483645;left:12px;bottom:max(12px,env(safe-area-inset-bottom));width:40px;height:40px;border:1px solid rgba(255,255,255,.28);border-radius:50%;background:#1a0e2e;color:#fff;box-shadow:0 6px 24px rgba(0,0,0,.22);font:700 17px/1 system-ui;cursor:pointer}" +
      "@media(max-width:560px){#dmuk-consent{text-align:center;padding:17px 15px}#dmuk-consent-actions{display:grid}#dmuk-consent button{width:100%}}";
    document.head.appendChild(style);

    var panel = document.createElement("aside");
    panel.id = "dmuk-consent";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Datenschutz-Einstellungen");
    panel.hidden = Boolean(consentChoice);
    panel.innerHTML =
      "<strong>Datenschutz-Einstellungen</strong>" +
      "<p>Mit Ihrer Erlaubnis messen wir pseudonymisierte Besuche, ungefähre Region, Gerät, Herkunft und Interaktionen. Werbedaten bleiben ausgeschaltet. " +
      "<a href=\"https://digitalmovement.uk/privacy-policy/\" target=\"_blank\" rel=\"noopener\">Mehr erfahren</a>.</p>" +
      "<div id=\"dmuk-consent-actions\">" +
      "<button type=\"button\" data-choice=\"denied\">Nur erforderlich</button>" +
      "<button type=\"button\" data-choice=\"granted\">Analyse erlauben</button>" +
      "</div>";
    document.body.appendChild(panel);

    panel.addEventListener("click", function (event) {
      var button = event.target.closest("button[data-choice]");
      if (!button) return;
      applyConsent(button.dataset.choice, true);
      panel.hidden = true;
      settings.hidden = false;
    });

    var settings = document.createElement("button");
    settings.id = "dmuk-consent-settings";
    settings.type = "button";
    settings.title = "Datenschutz-Einstellungen ändern";
    settings.setAttribute("aria-label", "Datenschutz-Einstellungen ändern");
    settings.textContent = "◉";
    settings.hidden = !consentChoice;
    settings.addEventListener("click", function () {
      panel.hidden = false;
      settings.hidden = true;
      var firstButton = panel.querySelector("button");
      if (firstButton) firstButton.focus();
    });
    document.body.appendChild(settings);
  }

  function sendEvent(name, parameters) {
    if (consentChoice !== "granted") return;
    var eventParameters = Object.assign({
      page_variant: getPageVariant(),
      send_to: GA_MEASUREMENT_ID
    }, parameters || {});
    if (recipientHash) eventParameters.recipient_code = recipientHash;
    window.gtag("event", name, eventParameters);
  }

  function sendAttributionEvent() {
    if (consentChoice !== "granted") return;
    var query = new URLSearchParams(location.search);
    var attribution = {};
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"].forEach(function (key) {
      var value = safeAttribution(query.get(key) || "");
      if (value) attribution[key] = value;
    });
    attribution.referrer_domain = safeDomain(document.referrer);
    attribution.entry_path = location.pathname;
    sendEvent("visit_attribution", attribution);
  }

  function bindClickTracking() {
    document.addEventListener("click", function (event) {
      var target = event.target.closest("a,button,[role=button]");
      if (!target) return;

      var href = target.getAttribute("href") || "";
      var label = safeLabel(target);
      var className = safeText(typeof target.className === "string" ? target.className : "");
      var common = {
        link_text: label,
        element_id: safeText(target.id || ""),
        element_class: className
      };

      if (/^mailto:/i.test(href)) {
        sendEvent("contact_click", Object.assign({ contact_method: "email" }, common));
        return;
      }
      if (/^tel:/i.test(href)) {
        sendEvent("contact_click", Object.assign({ contact_method: "phone" }, common));
        return;
      }
      if (/wa\.me|whatsapp\.(com|me)/i.test(href)) {
        sendEvent("contact_click", Object.assign({ contact_method: "whatsapp" }, common));
        return;
      }
      if (/calendar\.google\.com|calendar\.app\.google|calendly\.com/i.test(href) || /book|booking|termin|kalender/i.test(label + " " + className)) {
        sendEvent("booking_click", Object.assign({ destination_domain: safeDomain(href) }, common));
        return;
      }
      if (/\.(pdf|docx?|xlsx?|csv|zip)(?:[?#]|$)/i.test(href)) {
        sendEvent("file_download", Object.assign({
          file_extension: (href.match(/\.(pdf|docx?|xlsx?|csv|zip)(?:[?#]|$)/i) || [])[1] || ""
        }, common));
        return;
      }
      if (href.charAt(0) === "#") {
        sendEvent("navigation_click", Object.assign({
          target_section: safeText(href.slice(1))
        }, common));
      } else if (href && isExternal(href)) {
        sendEvent("outbound_click", Object.assign({
          destination_domain: safeDomain(href)
        }, common));
      } else if (target.matches("button,[role=button],.button,.btn,[class*=cta],[class*=action]")) {
        sendEvent("cta_click", common);
      }

      var serviceElement = target.closest("[data-offer],[data-tab],[data-service],[id*=service],[class*=service]");
      if (serviceElement) {
        sendEvent("service_interest", {
          service_name: safeText(
            serviceElement.getAttribute("data-offer") ||
            serviceElement.getAttribute("data-tab") ||
            serviceElement.getAttribute("data-service") ||
            serviceElement.id ||
            label
          ),
          interaction_type: "click"
        });
      }
    }, { passive: true });
  }

  function bindFormTracking() {
    document.addEventListener("focusin", function (event) {
      var form = event.target.closest("form");
      if (!form || formStarted.has(form)) return;
      formStarted.add(form);
      sendEvent("form_start", { form_name: formName(form) });
    });
    document.addEventListener("submit", function (event) {
      sendEvent("form_submit", { form_name: formName(event.target) });
    });
  }

  function observeSections() {
    if (!("IntersectionObserver" in window)) return;
    var candidates = Array.prototype.slice.call(
      document.querySelectorAll("main section[id],main [id].track-section,section[data-offer],[data-section]")
    );
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || viewedSections.has(entry.target)) return;
        viewedSections.add(entry.target);
        sendEvent("section_view", {
          section_id: safeText(entry.target.id || entry.target.getAttribute("data-section") || entry.target.getAttribute("data-offer") || ""),
          section_name: sectionName(entry.target)
        });
      });
    }, { threshold: 0.35 });
    candidates.forEach(function (section) { observer.observe(section); });
  }

  function observeCalendars() {
    var calendars = Array.prototype.slice.call(
      document.querySelectorAll("iframe[src*=calendar],iframe[src*=calendly],.calendar-widget,[class*=booking]")
    );
    if (!calendars.length || !("IntersectionObserver" in window)) return;
    var seen = new WeakSet();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting || seen.has(entry.target)) return;
        seen.add(entry.target);
        sendEvent("calendar_view", {
          calendar_type: entry.target.tagName === "IFRAME" ? "embedded" : "section"
        });
      });
    }, { threshold: 0.3 });
    calendars.forEach(function (calendar) { observer.observe(calendar); });
  }

  function trackScrollDepth() {
    var queued = false;
    function measure() {
      queued = false;
      var root = document.documentElement;
      var available = Math.max(1, root.scrollHeight - window.innerHeight);
      var depth = Math.min(100, Math.round((window.scrollY / available) * 100));
      scrollMarks.forEach(function (mark) {
        if (depth >= mark && !sentScrollMarks[mark]) {
          sentScrollMarks[mark] = true;
          sendEvent("scroll_depth", { percent_scrolled: mark });
        }
      });
    }
    window.addEventListener("scroll", function () {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(measure);
    }, { passive: true });
    measure();
  }

  function trackEngagement() {
    window.setInterval(function () {
      if (!document.hidden && document.hasFocus()) activeSeconds += 5;
      if (activeSeconds >= lastEngagementSent + 30) {
        lastEngagementSent = activeSeconds;
        sendEvent("active_engagement", {
          active_seconds: activeSeconds,
          engagement_interval: 30
        });
      }
    }, 5000);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && activeSeconds > lastEngagementSent) {
        lastEngagementSent = activeSeconds;
        sendEvent("active_engagement", {
          active_seconds: activeSeconds,
          engagement_interval: "page_hidden"
        });
      }
    });
  }

  function prepareRecipientHash() {
    if (!recipientRawCode || !window.crypto || !window.crypto.subtle || !window.TextEncoder) return;
    window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(recipientRawCode))
      .then(function (buffer) {
        recipientHash = Array.prototype.map.call(new Uint8Array(buffer).slice(0, 8), function (byte) {
          return byte.toString(16).padStart(2, "0");
        }).join("");
        sendRecipientEvent();
      })
      .catch(function () { recipientHash = ""; });
  }

  function stripRecipientFromUrl() {
    try {
      var cleanUrl = new URL(location.href);
      var rawCode = "";
      RECIPIENT_KEYS.forEach(function (key) {
        if (!rawCode) rawCode = cleanUrl.searchParams.get(key) || "";
        cleanUrl.searchParams.delete(key);
      });
      if (rawCode && cleanUrl.href !== location.href) {
        history.replaceState(history.state, document.title, cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
      }
      return rawCode;
    } catch (_error) {
      return "";
    }
  }

  function sendRecipientEvent() {
    if (!recipientHash || recipientEventSent || consentChoice !== "granted") return;
    recipientEventSent = true;
    sendEvent("recipient_link_open", {
      recipient_code: recipientHash
    });
  }

  function getPageVariant() {
    if (location.pathname.indexOf("homepage-prototype-v1") !== -1) return "homepage_prototype_v1";
    if (location.pathname.indexOf("digitec-x-digitalmovement") !== -1) return "digitec_follow_up";
    return safeText(location.pathname);
  }

  function formName(form) {
    if (!form || form.tagName !== "FORM") return "unknown_form";
    return safeText(form.getAttribute("name") || form.id || form.getAttribute("aria-label") || "contact_form");
  }

  function sectionName(section) {
    var heading = section.querySelector("h1,h2,h3,[class*=eyebrow]");
    return safeLabel(heading || section);
  }

  function safeLabel(element) {
    if (!element) return "";
    var value = element.getAttribute && (element.getAttribute("aria-label") || element.getAttribute("title"));
    value = value || element.textContent || "";
    if (/@|(?:\+?\d[\d\s()./-]{6,})/.test(value)) return "";
    return safeText(value);
  }

  function safeText(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .replace(/[<>{}]/g, "")
      .trim()
      .slice(0, MAX_TEXT_LENGTH);
  }

  function safeAttribution(value) {
    if (/@|(?:\+?\d[\d\s()./-]{6,})/.test(value)) return "";
    return safeText(value);
  }

  function safeDomain(value) {
    if (!value) return "";
    try {
      return new URL(value, location.href).hostname.replace(/^www\./, "");
    } catch (_error) {
      return "";
    }
  }

  function isExternal(href) {
    try {
      return new URL(href, location.href).origin !== location.origin;
    } catch (_error) {
      return false;
    }
  }
})();
