gsap.registerPlugin(ScrollTrigger);

const loader = document.querySelector(".loader");
const counter = document.querySelector(".loader-counter");
const progress = document.querySelector(".loader-progress");

const loaderTl = gsap.timeline();

const loaderObj = { value: 0 };

loaderTl.to(loaderObj, {
  value: 100,
  duration: 2.5,
  ease: "power2.inOut",

  onUpdate: () => {
    const value = Math.round(loaderObj.value);

    counter.textContent = `${value}%`;

    gsap.set(progress, {
      width: `${value}%`,
    });
  },
});

loaderTl.to({}, { duration: 0.3 });

loaderTl.to(loader, {
  yPercent: -100,
  duration: 1.2,
  ease: "power4.inOut",
});

loaderTl.set(loader, {
  display: "none",
});

loaderTl.call(() => {
  ScrollTrigger.refresh();
});

// ---------------- LENIS SMOOTH SCROLL ---------------- //

const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  touchMultiplier: 1.5,
});

lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});

gsap.ticker.lagSmoothing(0);

// ---------------- NAVBAR SCROLL & MOBILE MENU ---------------- //

const navbar = document.querySelector(".navbar");
const menuToggle = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");

let lastScrollY = 0;

lenis.on("scroll", ({ scroll }) => {
  if (scroll > 40) {
    navbar.classList.add("is-scrolled");
  } else {
    navbar.classList.remove("is-scrolled");
  }

  if (
    scroll > lastScrollY &&
    scroll > 160 &&
    !mobileMenu.classList.contains("is-open")
  ) {
    navbar.classList.add("is-hidden");
  } else {
    navbar.classList.remove("is-hidden");
  }

  lastScrollY = scroll;
});

function setMobileMenu(open) {
  menuToggle.classList.toggle("is-active", open);
  mobileMenu.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  mobileMenu.setAttribute("aria-hidden", String(!open));
  if (open) {
    lenis.stop();
  } else {
    lenis.start();
  }
}

menuToggle.addEventListener("click", () => {
  const isOpen = mobileMenu.classList.contains("is-open");
  setMobileMenu(!isOpen);
});

// ---------------- CUSTOM CURSORS (POINTER DEVICES) ---------------- //

const isPointerDevice = window.matchMedia(
  "(hover: hover) and (pointer: fine)",
).matches;

const crsrImg = document.querySelector(".crsr img");
const crsrWrap = document.querySelector(".crsr");

if (isPointerDevice && crsrWrap && crsrImg) {
  const moveX = gsap.quickTo(crsrWrap, "x", {
    duration: 0.35,
    ease: "power3.out",
  });

  const moveY = gsap.quickTo(crsrWrap, "y", {
    duration: 0.35,
    ease: "power3.out",
  });

  let cursorVisible = false;

  window.addEventListener("mousemove", (e) => {
    moveX(e.clientX);
    moveY(e.clientY);

    if (!cursorVisible) {
      cursorVisible = true;

      gsap.to(crsrWrap, {
        opacity: 1,
        autoAlpha: 1,
        duration: 0.3,
        ease: "power2.out",
      });
    }
  });

  document.addEventListener("mouseleave", () => {
    cursorVisible = false;

    gsap.to(crsrWrap, {
      autoAlpha: 0,
      duration: 0.25,
      overwrite: "auto",
    });
  });
}

// ---------------- HERO & SCROLL ANIMATIONS ---------------- //

const mm = gsap.matchMedia();

mm.add("(min-width: 769px)", () => {
  const heroTl = gsap.timeline({
    scrollTrigger: {
      trigger: ".page1",
      start: "top top",
      end: "+=110%",
      pin: true,
      scrub: 1,
      anticipatePin: 1,
    },
  });

  heroTl
    .to(".top", { yPercent: -105, ease: "power2.inOut", duration: 1 }, 0)
    .to(".bottom", { yPercent: 105, ease: "power2.inOut", duration: 1 }, 0)
    .fromTo(
      ".center-part2 video",
      { scale: 0.88 },
      { scale: 1.45, ease: "power2.out", duration: 1 },
      0,
    )
    .from(
      ".center-part1 h1",
      { x: -60, opacity: 0, ease: "power2.out", duration: 0.7 },
      0.15,
    )
    .from(
      ".center-part3 p",
      { x: 60, opacity: 0, ease: "power2.out", duration: 0.7 },
      0.15,
    );
});

mm.add("(max-width: 768px)", () => {
  const mobileHeroTl = gsap.timeline({ delay: 4 });

  mobileHeroTl
    .to(".top", { yPercent: -105, duration: 0.9, ease: "power3.inOut" }, 0)
    .to(".bottom", { yPercent: 105, duration: 0.9, ease: "power3.inOut" }, 0)
    .from(
      ".center-part1, .center-part2, .center-part3",
      {
        y: 28,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power3.out",
      },
      0.35,
    );
});

// ---------------- PAGE 2: WAVE TITLE & LOGOS ---------------- //

gsap.registerPlugin(SplitText);

gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
  const heading = document.querySelector(".page2-part1 h1");
  const split = SplitText.create(heading, { type: "chars" });

  // Moving letters can't share the h1's clipped image, so each letter
  // gets its own slice of it. The result looks the same as the original.
  const image = new Image();
  image.src = getComputedStyle(heading).backgroundImage.slice(5, -2);

  const paintLetters = () => {
    const width = heading.offsetWidth;
    const height = heading.offsetHeight;
    // same maths as "background-size: cover; background-position: center"
    const scale = Math.max(width / image.width, height / image.height);
    const bgWidth = image.width * scale;
    const bgHeight = image.height * scale;

    split.chars.forEach((char) => {
      const x = (width - bgWidth) / 2 - (char.offsetLeft - heading.offsetLeft);
      const y = (height - bgHeight) / 2 - (char.offsetTop - heading.offsetTop);

      Object.assign(char.style, {
        backgroundImage: `url("${image.src}")`,
        backgroundSize: `${bgWidth}px ${bgHeight}px`,
        backgroundPosition: `${x}px ${y}px`,
        backgroundClip: "text",
        webkitBackgroundClip: "text",
        // extra paint room so tight letter-spacing doesn't crop letters
        padding: "0.05em 0.08em",
        margin: "-0.05em -0.08em",
      });
    });

    heading.style.backgroundImage = "none";
  };

  image.onload = () => document.fonts.ready.then(paintLetters);
  window.addEventListener("resize", paintLetters);

  // Wrap each logo so GSAP moves the wrapper, leaving the img's
  // own opacity and hover effect untouched.
  const logos = gsap.utils.toArray(".page2-part2 img").map((img) => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "display:flex;justify-content:center;align-items:center;width:100%";
    img.before(wrap);
    wrap.append(img);
    return wrap;
  });

 gsap
  .timeline({
    scrollTrigger: {
      trigger: ".page2",
      start: "top 85%",
      end: "top 20%",
      scrub: 2,
    },
  })
  .from(split.chars, {
    yPercent: 110,
    rotation: 5,
    opacity: 0,
    duration: 1,
    stagger: 0.12,
    ease: "power2.out",
  })
  .from(
    logos,
    {
      y: 30,
      opacity: 0,
      duration: 1,
      stagger: 0.12,
      ease: "power2.out",
    },
    "-=0.4",
  );

  return () => window.removeEventListener("resize", paintLetters);
});

// ---------------- PAGE 3: CASE STUDIES ---------------- //

gsap.utils.toArray(".case-card").forEach((card, index) => {
  gsap.from(card, {
    y: 60,
    opacity: 0,
    duration: 0.85,
    delay: (index % 2) * 0.1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: card,
      start: "top 88%",
      once: true,
    },
  });
});

// ---------------- PAGE 4: 99% IMPACT ---------------- //

gsap.from(".page4-inner h1", {
  scale: 0.85,
  opacity: 0,
  duration: 1,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".page4",
    start: "top 75%",
    once: true,
  },
});

gsap.from(".page4-sub", {
  y: 24,
  opacity: 0,
  duration: 0.8,
  delay: 0.15,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".page4",
    start: "top 75%",
    once: true,
  },
});

// ---------------- PAGE 5: SERVICES ---------------- //

gsap.from(".page5-boxes > *", {
  y: 44,
  opacity: 0,
  duration: 0.75,
  stagger: 0.08,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".page5-boxes",
    start: "top 82%",
    once: true,
  },
});

// ---------------- PAGE 6: FOOTER ---------------- //

gsap.from(".page6-box1 h1, .page6-box1 p, .page6-box1 .btn-pill", {
  y: 40,
  opacity: 0,
  duration: 0.8,
  stagger: 0.12,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".page6",
    start: "top 80%",
    once: true,
  },
});

gsap.from(".page6-box2", {
  y: 30,
  opacity: 0,
  duration: 0.8,
  delay: 0.2,
  ease: "power3.out",
  scrollTrigger: {
    trigger: ".page6",
    start: "top 80%",
    once: true,
  },
});
