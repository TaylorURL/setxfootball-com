// Pasted whole into the head of public/index.html by the build, so nothing compiles it: it must
// parse in old browsers and can't import. Runs after ErrorReporterService, which it reports to.
/* eslint-disable no-var */
(function () {
  // Tells the reporter above to hold failed image requests, since this code retries them.
  // Set before any image is parsed, so none can fail first.
  window.__imageRecovery = true;
  window.__styleRecovery = true;
  function readable() {
    if (document.getElementById("stylesheet-fallback")) return;
    var rule = document.createElement("style");
    rule.id = "stylesheet-fallback";
    rule.textContent =
      '[style*="opacity:0"],[style*="opacity: 0"]' +
      "{opacity:1!important;filter:none!important;transform:none!important}" +
      // The same for the headings and sections the stylesheet itself holds back.
      ".scroll-animate{opacity:1!important;transform:none!important}" +
      ".rb-blur-word{animation:none!important}";
    (document.head || document.documentElement).appendChild(rule);
  }
  // A <picture> won't fall back to the next format by itself, so a failed source is retried
  // once on a fresh URL, then emptied so the browser picks again.

  /** The candidate URLs of a srcset, without their width descriptors. */
  function candidates(list) {
    var urls = [];
    var parts = (list || "").split(",");
    for (var i = 0; i < parts.length; i += 1) {
      var url = parts[i].trim().split(/\s+/)[0];
      if (url) urls.push(url);
    }
    return urls;
  }
  /** The same candidates, each asked for under a URL nothing holds yet. */
  function freshen(list, mark) {
    var parts = (list || "").split(",");
    for (var i = 0; i < parts.length; i += 1) {
      var piece = parts[i].trim();
      var url = piece.split(/\s+/)[0];
      if (!url) continue;
      parts[i] = url + (url.indexOf("?") > -1 ? "&" : "?") + mark + piece.slice(url.length);
    }
    return parts.join(", ");
  }
  function afresh(list) {
    return freshen(list, "retry=1");
  }
  /** Whether a srcset offers the file the browser settled on and lost. */
  function offers(list, chosen) {
    var urls = candidates(list);
    for (var i = 0; i < urls.length; i += 1) {
      if (chosen.slice(-urls[i].length) === urls[i]) return true;
    }
    return false;
  }
  // The element that named the failed file: the <source> whose srcset offers it, or the img
  // itself when the browser chose from the img's own candidates.
  function chosenBy(image, picture, chosen) {
    var sources = picture.getElementsByTagName("source");
    for (var i = 0; i < sources.length; i += 1) {
      if (sources[i].srcset && offers(sources[i].srcset, chosen)) return sources[i];
    }
    if (image.srcset && offers(image.srcset, chosen)) return image;
    return image.src && chosen.slice(-image.src.length) === image.src ? image : null;
  }
  function askAgain(element, image) {
    if (element.getAttribute("data-asked-again") === "1") return false;
    element.setAttribute("data-asked-again", "1");
    if (element.srcset) element.srcset = afresh(element.srcset);
    if (element === image && image.src) {
      image.src = image.src + (image.src.indexOf("?") > -1 ? "&" : "?") + "retry=1";
    }
    return true;
  }
  // A lone <img> (the icon set) has no fallback format, so it retries on a fresh URL after a
  // wait: three tries over about four seconds, each wait about triple the last.
  var WAITS = [400, 1200, 3000];
  // Marks whose three retries are used up and still haven't drawn; they get fresh retries
  // when the connection comes back (see below).
  var missing = [];
  // Every retry gets its own number, so it can't be answered from the cache entry
  // an earlier one failed against.
  var asks = 0;
  // A ceiling, because a file that truly cannot be fetched should stop
  // being asked for rather than follow the reader around the site.
  var REVIVALS = 5;
  var revivals = 0;
  // `online` fires only when the link drops completely, so a used-up mark also keeps retrying
  // on its own backoff, from seconds up to minutes.
  var KEEP = [8000, 20000, 45000, 90000, 180000];
  // All three retry paths share one cap per mark, so a file that truly can't be fetched
  // stops being requested.
  var MOST_ASKS = 12;
  // The URLs the document first named for a mark, saved before any retry rewrites them,
  // so every retry is built from the real URLs.
  function remember(image) {
    if (!image.getAttribute("data-src-origin") && image.getAttribute("src")) {
      image.setAttribute("data-src-origin", image.getAttribute("src"));
    }
    if (image.getAttribute("data-srcset-origin") === null) {
      image.setAttribute("data-srcset-origin", image.getAttribute("srcset") || "");
    }
  }
  // Every retry is used up and the mark is still missing. This is the only place an image
  // failure is reported, by the URL the document asked for, not the last retry URL.
  function giveUp(image) {
    if (image.getAttribute("data-reported") === "1") return;
    if (image.complete && image.naturalWidth > 0) return;
    image.setAttribute("data-reported", "1");
    var reporter = window.__reporter;
    if (!reporter || !reporter.lost) return;
    reporter.lost(image.getAttribute("data-src-origin") || image.getAttribute("src") || "");
  }
  function askNow(image, origin) {
    var made = Number(image.getAttribute("data-ask-total") || 0);
    if (made >= MOST_ASKS) {
      giveUp(image);
      return;
    }
    image.setAttribute("data-ask-total", String(made + 1));
    asks += 1;
    var mark = "retry=" + asks;
    // An img with a srcset fetches from the candidate list, not `src`, so the candidates get
    // the fresh query too. They are rebuilt from the original list so queries don't pile up.
    var list = image.getAttribute("data-srcset-origin");
    if (list === null) {
      list = image.getAttribute("srcset") || "";
      image.setAttribute("data-srcset-origin", list);
    }
    if (list) image.srcset = freshen(list, mark);
    image.src = origin + (origin.indexOf("?") > -1 ? "&" : "?") + mark;
  }
  // The next unconditional ask for a mark the ladder has given up on.
  function keepAsking(image) {
    if (image.getAttribute("data-waiting") === "1") return;
    var origin = image.getAttribute("data-src-origin");
    if (!origin) return;
    var step = Number(image.getAttribute("data-waits") || 0);
    if (step >= KEEP.length) {
      giveUp(image);
      return;
    }
    if (Number(image.getAttribute("data-ask-total") || 0) >= MOST_ASKS) {
      giveUp(image);
      return;
    }
    image.setAttribute("data-waits", String(step + 1));
    image.setAttribute("data-waiting", "1");
    // Jittered, so six marks lost in the same instant do not come back
    // in lockstep and land on the origin as one burst.
    var wait = Math.round(KEEP[step] * (0.75 + Math.random() * 0.5));
    window.setTimeout(function () {
      image.removeAttribute("data-waiting");
      if (!image.parentNode) return;
      if (image.getAttribute("data-src-origin") !== origin) return;
      if (image.complete && image.naturalWidth > 0) return;
      askNow(image, origin);
      // The next step isn't scheduled here: a failed retry fires `error` again, which arms
      // the next wait, and a retry that draws fires nothing, so the chain stops.
    }, wait);
  }
  function waitingOn(image) {
    var known = false;
    for (var i = 0; i < missing.length; i += 1) {
      if (missing[i] === image) known = true;
    }
    if (!known) missing.push(image);
    keepAsking(image);
  }
  function askForItAgain(image) {
    var origin = image.getAttribute("data-src-origin");
    if (!origin) {
      origin = image.getAttribute("src");
      // Nothing names a file to ask for again, so there is no recovery to
      // wait on and the failure is reported as it arrives.
      if (!origin) {
        giveUp(image);
        return;
      }
      image.setAttribute("data-src-origin", origin);
    }
    var asked = Number(image.getAttribute("data-asks") || 0);
    if (asked >= WAITS.length) {
      waitingOn(image);
      return;
    }
    image.setAttribute("data-asks", String(asked + 1));
    window.setTimeout(function () {
      // Skip it if the element was removed, was given a different file, or has drawn
      // since then.
      if (!image.parentNode) return;
      if (image.getAttribute("data-src-origin") !== origin) return;
      if (image.complete && image.naturalWidth > 0) return;
      askNow(image, origin);
    }, WAITS[asked]);
  }
  // Fresh retries for everything still waiting: the count resets to zero, so the first
  // retry comes 400ms from here.
  function askAgainForEverything() {
    // `onLine` is false only when the browser is sure there is no network; a retry then
    // would waste one of the three.
    if (navigator.onLine === false) return;
    askAgainForStyle();
    if (!missing.length) return;
    if (revivals >= REVIVALS) return;
    revivals += 1;
    var waiting = missing;
    missing = [];
    for (var i = 0; i < waiting.length; i += 1) {
      var image = waiting[i];
      if (!image.parentNode) continue;
      if (image.complete && image.naturalWidth > 0) continue;
      image.setAttribute("data-asks", "0");
      askForItAgain(image);
    }
  }
  // The connection coming back is the main signal. Returning to the tab is the backup, since
  // `onLine` stays true behind a captive portal or a gateway that never answers.
  window.addEventListener("online", askAgainForEverything);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) askAgainForEverything();
  });
  function stepBack(image) {
    var picture = image.parentNode;
    if (!picture || picture.tagName !== "PICTURE") return;
    var chosen = image.currentSrc;
    var element = chosen ? chosenBy(image, picture, chosen) : null;
    if (element && askAgain(element, image)) return;
    var sources = picture.getElementsByTagName("source");
    for (var i = 0; i < sources.length; i += 1) {
      if (sources[i].srcset) {
        sources[i].srcset = "";
        return;
      }
    }
    // Every format has been tried and the picture is on the img's own last candidate,
    // so it waits and retries like a mark.
    askForItAgain(image);
  }
  // The stylesheet uses the same retry ladder as a mark (WAITS, then KEEP, with jitter, same
  // cap), with `online` and tab return as the fast path. Each retry gets its own number.
  var styleOrigin = "";
  var styleAsks = 0;
  var styleStep = 0;
  var stylePending = false;
  var styleHere = false;
  // The stylesheet arrived, so the opening state goes back to the
  // stylesheet's own keeping and the page draws as it was designed to.
  function styleHasArrived() {
    styleHere = true;
    var rule = document.getElementById("stylesheet-fallback");
    if (rule && rule.parentNode) rule.parentNode.removeChild(rule);
  }
  function spentOnStyle() {
    if (styleHere || !styleOrigin) return;
    if (window.__reporter && window.__reporter.lostStyle) {
      window.__reporter.lostStyle(styleOrigin);
    }
  }
  function askForStyleNow() {
    if (styleHere) return;
    if (styleAsks >= MOST_ASKS) {
      spentOnStyle();
      return;
    }
    styleAsks += 1;
    asks += 1;
    var again = document.createElement("link");
    again.rel = "stylesheet";
    again.href = styleOrigin + (styleOrigin.indexOf("?") > -1 ? "&" : "?") + "retry=" + asks;
    // A link that loads fires nothing the capture listener can see, so arrival is read from
    // the element itself. A failed link fires `error`, which arms the next wait below.
    again.onload = styleHasArrived;
    (document.head || document.documentElement).appendChild(again);
  }
  function keepAskingForStyle() {
    if (styleHere || stylePending) return;
    if (styleAsks >= MOST_ASKS) {
      spentOnStyle();
      return;
    }
    var wait =
      styleStep < WAITS.length
        ? WAITS[styleStep]
        : KEEP[Math.min(styleStep - WAITS.length, KEEP.length - 1)];
    styleStep += 1;
    stylePending = true;
    window.setTimeout(
      function () {
        stylePending = false;
        askForStyleNow();
      },
      Math.round(wait * (0.75 + Math.random() * 0.5)),
    );
  }
  function styleLost(href) {
    if (styleHere) return;
    if (!styleOrigin) {
      styleOrigin = String(href || "").split("?")[0];
      if (!styleOrigin) return;
      // After 1.5 s, show the page unstyled instead of making the reader wait; lifting at
      // once would flash an unstyled page.
      window.setTimeout(function () {
        if (!styleHere) readable();
      }, 1500);
    }
    keepAskingForStyle();
  }
  // The stylesheet joins the marks on both revival signals: its ladder
  // goes back to the top and asks again from there.
  function askAgainForStyle() {
    if (styleHere || !styleOrigin) return;
    if (styleAsks >= MOST_ASKS) return;
    styleStep = 0;
    stylePending = false;
    askForStyleNow();
  }
  // Capture phase, because a link's error event does not bubble, and this
  // listener is installed before the build's own stylesheet tag is parsed.
  window.addEventListener(
    "error",
    function (event) {
      // A browser too old to read a script never runs the code that fades the page in, so the
      // prerendered page is shown as it stands.
      if (event.error && event.error.name === "SyntaxError") {
        readable();
        return;
      }
      var link = event.target;
      if (!link) return;
      if (link.tagName === "IMG") {
        remember(link);
        if (link.parentNode && link.parentNode.tagName === "PICTURE") stepBack(link);
        else askForItAgain(link);
        return;
      }
      if (link.tagName !== "LINK" || link.rel !== "stylesheet") return;
      styleLost(link.href);
    },
    true,
  );
})();
