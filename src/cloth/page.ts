import { createCloth } from "./cloth";

/** Screens of scroll up to which the text of the opening is shown. */
const BEAT = 0.45;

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
  // Over the white page the header turns light; over the cloth it stays dark.
  const nav = document.querySelector<HTMLElement>(".nav");
  const page = document.querySelector<HTMLElement>("#page");
  if (!nav || !page) return;
  const tone = () => {
    const { top, bottom } = page.getBoundingClientRect();
    const middle = nav.offsetHeight / 2;
    nav.toggleAttribute("data-light", top <= middle && bottom > middle);
  };
  addEventListener("scroll", tone, { passive: true });
  addEventListener("resize", tone);
  tone();
}

/** Puts the cloth behind the page. Without WebGL the page stays as plain HTML. */
export function hang() {
  const root = document.documentElement;
  const canvas = document.querySelector<HTMLCanvasElement>("#cloth");
  const opening = document.querySelector<HTMLElement>("#top");
  const page = document.querySelector<HTMLElement>("#page");
  if (!canvas || !opening || !page) return;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cloth = createCloth(canvas, { name: ["Diyorbek", "Rustamjonov"], last: ["Salom"] }, still);
  if (!cloth) return;
  root.classList.add("woven");

  const beats = [...opening.querySelectorAll<HTMLElement>(".beat")];
  let ending = false;
  const scroll = () => {
    const h = canvas.clientHeight;
    const { top, bottom } = page.getBoundingClientRect();
    const y = window.scrollY / h;
    for (const beat of beats) {
      const on = y < BEAT;
      beat.toggleAttribute("data-on", on);
      beat.inert = !on;
    }
    const end = bottom < h && top < 0;
    if (end !== ending) {
      ending = end;
      if (end) cloth.weave(1);
      else cloth.slide(0);
    }
    cloth.run(!document.hidden && (top > 0 || bottom < h));
  };
  window.addEventListener("scroll", scroll, { passive: true });
  document.addEventListener("visibilitychange", scroll);
  const point = (e: PointerEvent) => cloth.point(e.clientX / canvas.clientWidth, 1 - e.clientY / canvas.clientHeight);
  window.addEventListener("pointermove", point, { passive: true });
  window.addEventListener("pointerdown", point, { passive: true });
  canvas.addEventListener("webglcontextlost", () => {
    root.classList.remove("woven");
    for (const beat of beats) beat.inert = false;
    window.removeEventListener("scroll", scroll);
    document.removeEventListener("visibilitychange", scroll);
    cloth.run(false);
  });

  let timer = 0;
  new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      void cloth.dress();
      scroll();
    }, 120);
  }).observe(canvas);
  scroll();
}
