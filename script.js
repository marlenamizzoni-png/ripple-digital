/* RIPPLE DIGITAL: the parts of the page that respond to clicks and scrolling */

const nav = document.getElementById("nav");
const menuButton = document.getElementById("menuButton");
const video = document.getElementById("heroVideo");
const ripple = document.getElementById("ripple");
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 1. Top menu turns black after you scroll past the video */
function updateNav() {
  nav.classList.toggle("nav-solid", window.scrollY > window.innerHeight * 0.7);
}
window.addEventListener("scroll", updateNav, { passive: true });
updateNav();

/* 2. Phone menu opens and closes */
function setMenu(open) {
  nav.classList.toggle("menu-open", open);
  menuButton.setAttribute("aria-expanded", open);
  menuButton.textContent = open ? "Close" : "Menu";
}
menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("menu-open")));

/* 3. Menu links scroll to the right section */
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const section = document.querySelector(link.getAttribute("href"));
    if (!section) return;
    event.preventDefault();
    setMenu(false);
    section.scrollIntoView();
    section.setAttribute("tabindex", "-1");
    section.focus({ preventScroll: true });
  });
});

/* 4. The hero video starts by itself, silently, and loops.
   It only stays still for people who turned off motion on their device. */
video.muted = true;
if (lessMotion) video.pause();
else video.play().catch(() => {});

/* 5. The drop falls and the ripples spread when you scroll to them */
if (!lessMotion && "IntersectionObserver" in window) {
  ripple.classList.add("will-animate");
  const watcher = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      ripple.classList.add("animate");
      ripple.classList.remove("will-animate");
      watcher.disconnect();
    }
  }, { rootMargin: "0px 0px -35% 0px" });
  watcher.observe(ripple);
}

/* 6. Play buttons: swap the picture for the real video */
document.querySelectorAll(".play-video").forEach((button) => {
  const address = button.dataset.video;
  const isFile = address.endsWith(".mp4");

  /* Hover to play: works for videos saved in the assets folder (.mp4).
     Google Drive doesn't allow it. It's silent until someone clicks. */
  if (isFile && !lessMotion && window.matchMedia("(hover: hover)").matches) {
    let preview;
    button.addEventListener("mouseenter", () => {
      preview = document.createElement("video");
      preview.className = "hover-preview";
      preview.src = address;
      preview.muted = true;
      preview.loop = true;
      preview.playsInline = true;
      button.append(preview);
      preview.play().catch(() => {});
    });
    button.addEventListener("mouseleave", () => preview?.remove());
  }

  /* Click to play the full video with sound */
  button.addEventListener("click", () => {
    const player = document.createElement(isFile ? "video" : "iframe");
    player.className = "player";
    player.title = button.getAttribute("aria-label");
    player.src = address;
    if (isFile) {
      player.controls = true;
      player.playsInline = true;
    } else {
      player.allow = "autoplay; fullscreen";
      player.allowFullscreen = true;
    }
    button.replaceWith(player);
    if (isFile) player.play().catch(() => {});
    player.focus();
  });
});
