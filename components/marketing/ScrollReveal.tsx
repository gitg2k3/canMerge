"use client";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const SLIDE = "article.group, li.group, .card, [data-reveal='up']";
const FADE = "h2, .eyebrow, [data-reveal='fade']";
const ZOOM = "[data-reveal='zoom']";
// The quiz, booking, calculators and legal text stay still.
const STILL = /\/(check|book|tools\/.+|privacy|terms|disclaimer|complaints|accessibility|cookies)$/;

const from = {
  slide: { opacity: 0, transform: "translateY(100px)" },
  fade: { opacity: 0 },
  zoom: { opacity: 0, transform: "scale(0.3)" },
};

/**
 * Plays each block's entrance once, when it scrolls into view. Blocks wait on a paused animation instead of a CSS
 * class, so they stay visible without JavaScript, and whatever is on screen at load never animates (protects LCP).
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (STILL.test(pathname) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const waiting = new Map<Element, Animation>();

    const arm = (el: Element) => {
      const kind = el.matches(ZOOM) ? "zoom" : el.matches(SLIDE) ? "slide" : "fade";
      const order = kind === "slide" ? [...el.parentElement!.children].indexOf(el) : 0;
      const animation = el.animate([from[kind], {}], {
        duration: 900,
        delay: Math.min(order, 6) * 50,
        easing: "cubic-bezier(.23,1,.32,1)",
        fill: "backwards",
      });
      animation.pause();
      waiting.set(el, animation);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          const animation = waiting.get(target);
          if (animation) {
            if (!isIntersecting) continue;
            animation.play();
            waiting.delete(target);
          } else if (!isIntersecting && boundingClientRect.top > 0) {
            arm(target); // first report, still below the screen
            continue;
          }
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -40px" },
    );

    for (const el of document.querySelectorAll(`:is(main, #prefooter) :is(${SLIDE}, ${FADE}, ${ZOOM})`)) {
      const nested = !el.matches(ZOOM) && el.parentElement?.closest(SLIDE);
      if (!nested && !el.closest("form")) observer.observe(el);
    }

    const showAll = () => {
      observer.disconnect();
      waiting.forEach((animation) => animation.cancel());
      waiting.clear();
    };
    window.addEventListener("beforeprint", showAll);
    return () => {
      window.removeEventListener("beforeprint", showAll);
      showAll();
    };
  }, [pathname]);

  return null;
}
