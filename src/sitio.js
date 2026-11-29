"use strict";

const menu = document.querySelector("#menu");
const mobileMenu = document.querySelector("#mobile-menu");
const desktop = window.matchMedia("(min-width: 761px)");

menu.addEventListener("click", () => {
  mobileMenu.showModal();
  menu.setAttribute("aria-expanded", "true");
});
mobileMenu.querySelector("#menu-close").addEventListener("click", () => mobileMenu.close());
mobileMenu.addEventListener("click", event => {
  if (event.target.closest("a")) mobileMenu.close();
});
mobileMenu.addEventListener("close", () => {
  menu.setAttribute("aria-expanded", String(mobileMenu.open));
});
desktop.addEventListener("change", event => {
  if (event.matches && mobileMenu.open) mobileMenu.close();
});

const theme = document.querySelector("#theme");
function setTheme(value) {
  document.documentElement.dataset.theme = value;
  theme.setAttribute("aria-pressed", String(value === "dark"));
}
try { setTheme(localStorage.getItem("hc-apariencia") === "dark" ? "dark" : "light"); }
catch { setTheme("light"); }
theme.addEventListener("click", () => {
  const value = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(value);
  try { localStorage.setItem("hc-apariencia", value); } catch { /* Almacenamiento opcional. */ }
});

const slides = Array.from(document.querySelectorAll(".slide"));
const carousel = document.querySelector(".showcase");

if (carousel && slides.length > 1) {
  const description = document.querySelector("#slide-description");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeSlide = 0;
  let timer;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const active = position === activeSlide;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    const { cat, title, key } = slides[activeSlide].dataset;
    document.querySelector("#slide-cat").textContent = cat;
    const link = document.querySelector("#slide-title");
    link.textContent = title;
    link.href = "proyectos.html#" + key;
    document.querySelector("#slide-count").textContent =
      String(activeSlide + 1).padStart(2, "0") + " / " + String(slides.length).padStart(2, "0");
  }

  function schedule() {
    clearInterval(timer);
    if (!document.hidden && !reducedMotion.matches &&
        !carousel.matches(":hover") && !carousel.contains(document.activeElement)) {
      timer = setInterval(() => showSlide(activeSlide + 1), 6000);
    }
  }

  document.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => {
      description.setAttribute("aria-live", "polite");
      showSlide(activeSlide + Number(button.dataset.step));
    });
  });
  carousel.addEventListener("focusin", () => clearInterval(timer));
  carousel.addEventListener("focusout", () => setTimeout(schedule, 0));
  carousel.addEventListener("mouseenter", () => clearInterval(timer));
  carousel.addEventListener("mouseleave", schedule);
  document.addEventListener("visibilitychange", schedule);
  reducedMotion.addEventListener("change", schedule);
  schedule();
}

const filters = document.querySelectorAll("[data-filter]");
filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(item => item.setAttribute("aria-pressed", String(item === button)));
    let count = 0;
    document.querySelectorAll(".catalog .card").forEach(card => {
      card.hidden = button.dataset.filter !== "Todos" && button.dataset.filter !== card.dataset.category;
      if (!card.hidden) count++;
    });
    document.querySelector("#resultados").textContent = count + (count === 1 ? " proyecto" : " proyectos");
  });
});

const dialogs = Array.from(document.querySelectorAll("main dialog"));
function showProjectFromUrl() {
  const desired = document.getElementById("ficha-" + location.hash.slice(1));
  dialogs.forEach(dialog => {
    if (dialog.open && dialog !== desired) dialog.close();
  });
  if (dialogs.includes(desired) && !desired.open) desired.showModal();
}
dialogs.forEach(dialog => {
  dialog.querySelector(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.id === "ficha-" + location.hash.slice(1)) {
      history.replaceState(null, "", location.href.split("#")[0]);
    }
  });
});
if (dialogs.length) {
  window.addEventListener("hashchange", showProjectFromUrl);
  showProjectFromUrl();
}


const photoLinks = document.querySelectorAll(".project-photos a");
if (photoLinks.length) {
  const viewer = document.createElement("dialog");
  viewer.className = "photo-viewer";
  viewer.setAttribute("aria-labelledby", "photo-caption");
  viewer.innerHTML = `
    <div class="photo-viewer-top">
      <span class="photo-viewer-title"></span>
      <button type="button" class="photo-viewer-close" aria-label="Cerrar foto" autofocus>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
    </div>
    <figure>
      <img alt="">
      <figcaption id="photo-caption" aria-live="polite"></figcaption>
    </figure>
    <div class="photo-viewer-controls" role="group" aria-label="Navegación de fotos">
      <button type="button" data-photo-step="-1" aria-label="Foto anterior">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>
      </button>
      <span class="photo-viewer-count"></span>
      <button type="button" data-photo-step="1" aria-label="Foto siguiente">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>
      </button>
    </div>`;
  document.body.append(viewer);

  const title = viewer.querySelector(".photo-viewer-title");
  const photo = viewer.querySelector("img");
  const caption = viewer.querySelector("figcaption");
  const count = viewer.querySelector(".photo-viewer-count");
  let gallery = [];
  let current = 0;

  function showPhoto(index) {
    current = (index + gallery.length) % gallery.length;
    const link = gallery[current];
    photo.alt = link.querySelector("img").alt;
    photo.src = link.href;
    caption.textContent = link.closest("figure").querySelector("figcaption").textContent;
    count.textContent = (current + 1) + " / " + gallery.length;
  }

  photoLinks.forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      gallery = Array.from(link.closest(".project-photos").querySelectorAll("a"));
      title.textContent = link.closest("dialog").querySelector("h2").textContent;
      showPhoto(gallery.indexOf(link));
      viewer.showModal();
    });
  });

  dialogs.forEach(dialog => dialog.addEventListener("close", () => {
    if (viewer.open && gallery[current]?.closest("dialog") === dialog) viewer.close();
  }));
  viewer.querySelector(".photo-viewer-close").addEventListener("click", () => viewer.close());
  viewer.querySelectorAll("[data-photo-step]").forEach(button => {
    button.addEventListener("click", () => showPhoto(current + Number(button.dataset.photoStep)));
  });
  viewer.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    showPhoto(current + (event.key === "ArrowLeft" ? -1 : 1));
  });
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const bounds = viewer.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) viewer.close();
  });
}
const form = document.querySelector("#solicitud");
if (form) {
  const params = new URLSearchParams(location.search);
  const service = form.elements.servicio;
  if (Array.from(service.options).some(option => option.value === params.get("servicio"))) {
    service.value = params.get("servicio");
  }
  const reference = params.get("referencia");
  if (reference) form.elements.mensaje.value = "Me interesa una obra similar a " + reference.slice(0, 160) + ".";
  const draft = document.querySelector("#draft");
  form.addEventListener("input", event => {
    event.target.setCustomValidity("");
    draft.hidden = true;
  });
  form.addEventListener("submit", event => {
    event.preventDefault();
    for (const field of form.querySelectorAll("[required]")) {
      if (!field.value.trim()) {
        field.setCustomValidity("Completa este campo.");
        field.reportValidity();
        return;
      }
    }
    const data = new FormData(form);
    const value = name => data.get(name).trim();
    const message = [
      "Hola, H&C Constructora. Quisiera solicitar una cotización.",
      "",
      "Servicio: " + value("servicio"),
      "Ubicación de la obra: " + value("ubicacion"),
      ...(value("estado") ? ["Estado del proyecto: " + value("estado")] : []),
      ...(value("telefono") ? ["Teléfono: " + value("telefono")] : []),
      value("mensaje"),
      "",
      value("nombre"),
      value("correo")
    ].join("\n");
    document.querySelector("#message").textContent = message;
    document.querySelector("#whatsapp").href = "https://wa.me/50588888888?text=" + encodeURIComponent(message);
    document.querySelector("#email").href = "mailto:info@hcconstructora.com?subject=" +
      encodeURIComponent("Cotización · " + value("servicio")) + "&body=" + encodeURIComponent(message);
    draft.hidden = false;
    draft.focus();
  });
}

const mapElement = document.querySelector("#office-map");

if (mapElement) {
  const activate = document.querySelector(".contact-map-cover");
  const lock = document.querySelector(".contact-map-lock");

  activate.addEventListener("click", () => {
    mapElement.inert = false;
    mapElement.removeAttribute("tabindex");
    activate.hidden = true;
    lock.hidden = false;
    lock.focus();
  });

  lock.addEventListener("click", () => {
    mapElement.inert = true;
    mapElement.tabIndex = -1;
    lock.hidden = true;
    activate.hidden = false;
    activate.focus();
  });
}
