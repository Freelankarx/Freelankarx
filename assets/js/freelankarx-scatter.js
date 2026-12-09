/* Touch- and keyboard-friendly scatter interaction for Freelankarx image grids */
(() => {
  "use strict";
  document.querySelectorAll("[data-scatter-grid]").forEach(grid => {
    const button = grid.parentElement.querySelector("[data-scatter-toggle]");
    if (!button) return;
    const label = button.querySelector(".scatter-toggle-label");
    const setState = expanded => {
      grid.classList.toggle("is-scattered", expanded);
      button.setAttribute("aria-pressed", String(expanded));
      if (label) label.textContent = expanded ? "Bring the grid together" : "Spread the grid";
    };
    button.addEventListener("click", () => {
      setState(button.getAttribute("aria-pressed") !== "true");
    });
  });
})();
