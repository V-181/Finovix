const pages = [
    "Dashboard",
    "Transactions",
    "My Plans",
    "Spending Analytics",
    "FinoChat",
    "Savings Goals",
    "Investment Insights",
    "Notifications",
    "Settings",
    "Profile",
    "Cash Flow Forecast",
    "Scam Alerts",
    "Business News",
  ],
  systemTheme = matchMedia("(prefers-color-scheme: light)");
let page = 0;
function shell() {
  let light =
    db.theme === "Light" || (db.theme === "System" && systemTheme.matches);
  document.documentElement.classList.toggle("light", light);
  document.body.dataset.page = String(page);

  const primary = [0, 2, 4, 5, 6, 11, 12];
  $("nav").innerHTML = primary
    .map((i) =>
      '<a class="' +
      (page === i ? "active" : "") +
      '" href="#' +
      i +
      '">' +
      (i === 2
        ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v18M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>'
        : i === 4
          ? finochatLogo()
          : i === 5
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
            : i === 11
              ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2 3.5 5.5V11c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5.5L12 2Z M12 7v5 M12 16h.01"/></svg>'
              : i === 12
                ? '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21a2 2 0 0 1-2-2V7h4M5 21h14a2 2 0 0 0 2-2V3H7v16a2 2 0 0 1-2 2ZM10 7h8M10 11h8M10 15h5"/></svg>'
                : icon(i)) +
      pages[i] +
      "</a>",
    )
    .join("");

  const dateText = now.toLocaleDateString(window.finovixLocale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const initials = db.name
    .split(/ +/)
    .map((x) => x[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  $("header").innerHTML =
    btn(icon(10), "menu", "plain mobile-menu", "Toggle navigation") +
    '<div class="page-heading"><h1>' +
    pages[page] +
    "</h1><p>" +
    dateText +
    '</p></div><div class="header-actions">' +
    window.finovixLanguageButton() +
    btn(
      icon(light ? 12 : 13),
      "theme",
      "plain header-icon theme-control",
      "Toggle theme",
    ) +
    btn(
      icon(7),
      "go7",
      "plain header-icon notification-control " + (alerts().length ? "dot" : ""),
      "Notifications",
    ) +
    '<div class="account"><button type="button" class="plain user-trigger" data-act="user" aria-expanded="false" aria-haspopup="true">' +
    '<span class="avatar">' +
    esc(initials) +
    '</span><span class="user-meta"><b translate="no">' +
    esc(db.name) +
    "</b><small>" + (window.FinovixAuth.user()?.guest ? "Demo Workspace" : "Personal Workspace") + "</small></span>" +
    icon(17) +
    '</button><div id="account-links" class="account-links" role="menu">' +
    btn(icon(9) + "Profile", "go9", "dropdown-item", "Profile") +
    btn(icon(11) + "Search", "search", "dropdown-item", "Search") +
    btn(icon(1) + "Transactions", "go1", "dropdown-item", "Transactions") +
    btn(icon(3) + "Spending Analytics", "go3", "dropdown-item", "Spending Analytics") +
    btn(icon(3) + "Cash Flow Forecast", "go10", "dropdown-item", "Cash Flow Forecast") +
    btn(icon(8) + "Settings", "go8", "dropdown-item", "Settings") +
    btn(icon(15) + "Sign out", "logout", "dropdown-item", "Sign out") +
    "</div></div></div>";
}
$("nav").addEventListener("click", (e) => {
  if (innerWidth <= 1000 && e.target.closest("a"))
    document.body.classList.remove("fold");
});
