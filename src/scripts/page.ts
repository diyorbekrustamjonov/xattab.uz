/** Marks the section on screen in the header. */
export function follow() {
  const links = new Map(
    [...document.querySelectorAll<HTMLAnchorElement>(".nav nav a")].map((link) => [link.hash.slice(1), link]),
  );
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) links.get(target.id)?.setAttribute("aria-current", "true");
        else links.get(target.id)?.removeAttribute("aria-current");
      }
    },
    { rootMargin: "-45% 0px -54%" },
  );
  for (const id of links.keys()) {
    const section = document.getElementById(id);
    if (section) seen.observe(section);
  }
  // The header gets a line once the page moves under it.
  const nav = document.querySelector<HTMLElement>(".nav");
  const edge = () => nav?.toggleAttribute("data-lifted", scrollY > 8);
  addEventListener("scroll", edge, { passive: true });
  edge();
}

/** Lets blocks rise into place as they come on screen. Without JavaScript they are simply there. */
export function reveal() {
  const blocks = document.querySelectorAll<HTMLElement>("[data-reveal]");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const block of blocks) block.setAttribute("data-in", "");
    return;
  }
  const seen = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-in", "");
        seen.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -8%" },
  );
  for (const block of blocks) seen.observe(block);
}
