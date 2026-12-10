"use strict";

for (const card of document.querySelectorAll("[data-document]")) {
  const select = card.querySelector("select");
  if (!select) continue;
  const sheet = card.querySelector(".sheet");
  const image = sheet.querySelector("img");
  function changePage() {
    const page = select.value;
    image.src = card.dataset.document + "/page-" + page + ".webp";
    image.alt = image.alt.replace(/page \d+ of/, "page " + page + " of");
    sheet.href = card.dataset.document + "/document.pdf#page=" + page;
  }
  select.addEventListener("change", changePage);
  changePage();
}
