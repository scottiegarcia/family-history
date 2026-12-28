// Keeps the "Spotted a mistake?" links (top bar and footer) pointing at what
// the reader is actually looking at.
//
// The link is rendered server-side with the subject of the PAGE that was
// loaded. On a desktop screen, though, clicking a person opens them in the
// side panel instead of navigating: the URL gains ?panel=<slug> but the page,
// and so the rendered links, stay the one underneath. A reader who spots an error in
// the panel and clicks the link would send a correction naming the tree page
// they started from, which is the one page their mail is not about.
//
// So the mailto is rebuilt at click time, from the live state rather than from
// whatever was true when the page was served. Doing it on click (rather than
// listening for every panel open, switch, close and history move) means there
// is one code path and nothing to keep in sync.
//
// The body gets location.href, the real published URL. The server-rendered
// fallback can only offer a path, and during the static freeze even that is
// the unprefixed route, so a site served under a sub-path reports "/" for its
// home page. The browser knows better; ask it.
//
// With JavaScript off, the server-rendered href still works: it names the page
// and omits the panel, which is the correct answer for a reader who cannot
// have opened one.
(function () {
  function start() {
    // There is one in the top bar and one in the footer; both need the handler.
    var links = document.querySelectorAll("a.site-correction");
    if (!links.length) return;

    // The panel's own heading, when a panel is open and on screen. Reading the
    // rendered name rather than un-slugging ?panel= keeps punctuation the slug
    // throws away: Thomas_R_O_Leary is "Thomas R. O'Leary".
    function openPanelName() {
      var panel = document.getElementById("person-panel");
      if (!panel || panel.offsetParent === null) return "";
      var name = panel.querySelector(".panel-name");
      return name ? name.textContent.trim() : "";
    }

    Array.prototype.forEach.call(links, function (link) {
      var email = link.getAttribute("data-email");
      var pageSubject = link.getAttribute("data-subject") || "";
      if (!email) return;
      link.addEventListener("click", function () {
        var subject = openPanelName() || pageSubject;
        link.href =
          "mailto:" + email +
          "?subject=" + encodeURIComponent("Correction: " + subject) +
          "&body=" + encodeURIComponent("\n\n---\nPage: " + location.href);
      });
    });
  }

  // This script is loaded in <head>, so the links do not exist yet.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
