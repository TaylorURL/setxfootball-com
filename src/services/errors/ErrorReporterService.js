// Pasted whole into the head of public/index.html by the build, so nothing compiles it: it must
// parse in old browsers and can't import. Runs before every other script on the page.
/* eslint-disable no-var, no-empty, no-unused-vars, no-console */
(function () {
  var endpoint = "https://sunday.tail1f78d7.ts.net/report";
  var site = "SETX Football";
  var sent = 0;
  // Each error is reported first and swallowed second, so the report is made even if the
  // suppression fails. Only the browser's own network errors still reach the console.
  var loud = false;
  var held = [];
  try {
    if (location.search.indexOf("console=on") > -1) localStorage.setItem("reporter-console", "1");
    if (location.search.indexOf("console=off") > -1) localStorage.removeItem("reporter-console");
    loud = localStorage.getItem("reporter-console") === "1";
  } catch (ignored) {}
  // A crawler's renderer aborts on its own schedule and every queued asset fires an error.
  // Known bots are held for the page's replay, not forwarded: no visitor saw those errors.
  var bot = false;
  try {
    bot =
      /bot|crawl|spider|slurp|bingbot|googlebot|yandex|baiduspider|duckduckbot|facebookexternalhit|twitterbot|linkedinbot|embedly|prerender|lighthouse|headlesschrome/i.test(
        navigator.userAgent || "",
      );
  } catch (ignored) {}
  // Extensions inject scripts into the page. A stack naming only extension scripts is the
  // visitor's browser; one with a single site frame is the site's.
  function extensionOnly(stack) {
    var schemes = String(stack || "").match(/[a-z][a-z0-9+.-]*:\/\//gi);
    if (!schemes) return false;
    for (var i = 0; i < schemes.length; i += 1) {
      var scheme = schemes[i].slice(0, -3).toLowerCase();
      if (scheme.slice(-9) !== "extension") return false;
    }
    return true;
  }
  // A failed fetch from the page logs to the console; the same request from a worker does
  // not, so reports go through a worker while the page is alive.
  var unloading = false;
  var worker = null;
  var workerFailed = false;
  function transport() {
    if (worker || workerFailed) return worker;
    try {
      var source =
        "self.onmessage=function(e){fetch(e.data.endpoint,{method:'POST',body:e.data.body}).then(function(){},function(){})}";
      worker = new Worker(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));
    } catch (ignored) {
      workerFailed = true;
    }
    return worker;
  }
  function send(body) {
    // On the way out the worker dies with the page, and the console goes
    // with it, so the beacon's survival is worth more than its silence.
    if (!unloading) {
      var channel = transport();
      if (channel) {
        channel.postMessage({ endpoint: endpoint, body: body });
        return;
      }
    }
    if (navigator.sendBeacon) {
      navigator.sendBeacon(endpoint, body);
    } else {
      fetch(endpoint, { method: "POST", body: body, keepalive: true }).catch(function () {});
    }
  }
  addEventListener("pagehide", function () {
    unloading = true;
  });
  // Everything swallowed stays readable on the page itself, so a live
  // console with the flag off still answers what happened.
  function hold(kind, message, stack) {
    if (held.length < 50)
      held.push({ kind: kind, message: String(message), stack: String(stack || "") });
  }
  window.__reporter = {
    held: held,
    replay: function () {
      return held.slice();
    },
    // Reports a mark that never came back, by the URL the document asked for. The recovery
    // code below calls this once, after every retry is used up.
    lost: function (url) {
      report("resource", "Failed to load img: " + String(url || ""));
    },
    // Reports the stylesheet by the URL the document carried, not the last retry URL.
    // Called once, after every retry is used up.
    lostStyle: function (url) {
      report("resource", "Failed to load link: " + String(url || ""));
    },
  };
  function report(kind, message, stack) {
    hold(kind, message, stack);
    if (sent >= 10) return; // a page stuck in an error loop stops at ten
    if (bot) return;
    if (extensionOnly(stack)) return;
    sent += 1;
    try {
      send(
        JSON.stringify({
          site: site,
          kind: kind,
          message: String(message || "Unknown error").slice(0, 1500),
          stack: String(stack || "").slice(0, 4000),
          url: location.href,
          userAgent: navigator.userAgent,
        }),
      );
    } catch (ignored) {}
  }
  function flatten(args, from) {
    var parts = [];
    for (var i = from; i < args.length; i += 1) {
      var piece = args[i];
      if (piece && piece.stack) {
        parts.push(piece.stack);
      } else if (typeof piece === "object") {
        try {
          parts.push(JSON.stringify(piece));
        } catch (ignored) {
          parts.push(String(piece));
        }
      } else {
        parts.push(String(piece));
      }
    }
    return parts.join(" ");
  }
  // Capture phase, because element load failures fire error events that do not bubble.
  window.addEventListener(
    "error",
    function (event) {
      try {
        if (event.target && event.target !== window && event.target.tagName) {
          var tag = event.target.tagName.toLowerCase();
          var asked = event.target.src || event.target.href || "";
          // A failed image, stylesheet or hero preload is held, not forwarded: the recovery
          // code retries it and reports once only if it is still missing after every retry.
          var answered =
            (tag === "img" && window.__imageRecovery) ||
            (tag === "link" && event.target.rel === "stylesheet" && window.__styleRecovery) ||
            (tag === "link" &&
              event.target.rel === "preload" &&
              event.target.as === "image" &&
              window.__imageRecovery);
          if (answered) {
            hold("resource", "Failed to load " + tag + ": " + asked);
          } else {
            report("resource", "Failed to load " + tag + ": " + asked);
          }
        } else {
          report("uncaught", event.message, event.error && event.error.stack);
        }
      } finally {
        if (!loud) event.preventDefault();
      }
    },
    true,
  );
  window.addEventListener("unhandledrejection", function (event) {
    try {
      var reason = event.reason;
      report(
        "rejection",
        reason && reason.message ? reason.message : reason,
        reason && reason.stack,
      );
    } finally {
      if (!loud) event.preventDefault();
    }
  });
  // Library messages here are meant for the site's maintainer, not the reader, so they go
  // to the Pi instead of the console.
  ["error", "warn", "trace"].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      report("console", flatten(arguments, 0));
      if (loud) original.apply(console, arguments);
    };
  });
  var originalAssert = console.assert;
  console.assert = function (condition) {
    if (condition) return;
    report("console", "Assertion failed: " + flatten(arguments, 1));
    if (loud) originalAssert.apply(console, arguments);
  };
  if (window.fetch) {
    var originalFetch = window.fetch;
    window.fetch = function (input) {
      var target = typeof input === "string" ? input : (input && input.url) || "";
      // Reports about the reporter's own request would loop, so the endpoint passes through unwrapped.
      if (target.indexOf(endpoint) === 0) return originalFetch.apply(window, arguments);
      return originalFetch.apply(window, arguments).then(
        function (response) {
          if (response.status >= 500)
            report("http", "HTTP " + response.status + " from " + target.split("?")[0]);
          return response;
        },
        function (error) {
          report(
            "network",
            (error && error.message ? error.message : String(error)) +
              " fetching " +
              target.split("?")[0],
          );
          throw error;
        },
      );
    };
  }
})();
