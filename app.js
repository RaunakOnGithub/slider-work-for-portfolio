import slides from "./slides.js";

document.addEventListener("DOMContentLoaded", (e) => {
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const lenis = new Lenis();
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });

  gsap.ticker.lagSmoothing(0);

  const totalSlides = slides.length;
  let currentSlide = 1;

  let isAimating = false;
  let scrollAllowed = true;
  let lasScrollTime = 0;

  // Initial setup
  const initialSlide = document.querySelector(".slide");
  if (initialSlide) {
    initSplitText(initialSlide);
  }

  function createSlides(slideIndex) {
    const slideData = slides[slideIndex - 1];

    const slide = document.createElement("div");
    slide.className = "slide";

    const slideImg = document.createElement("div");
    slideImg.className = "slide-img";

    const img = document.createElement("img");
    img.src = slideData.slideImg;
    img.alt = "";
    slideImg.appendChild(img);

    const sliderHeader = document.createElement("div");
    sliderHeader.className = "slide-header";

    const slideTitle = document.createElement("div");
    slideTitle.className = "slide-title";
    const h1 = document.createElement("h1");
    h1.textContent = slideData.slideTitle;
    slideTitle.appendChild(h1);

    const sliderDescription = document.createElement("div");
    sliderDescription.className = "slide-description";
    const p = document.createElement("p");
    p.textContent = slideData.sliderDescription;
    sliderDescription.appendChild(p);

    const slideLink = document.createElement("div");
    slideLink.className = "slide-link";
    const a = document.createElement("a");
    a.href = slideData.slideUrl;
    a.textContent = "View Project";
    slideLink.appendChild(a);

    sliderHeader.appendChild(slideTitle);
    sliderHeader.appendChild(sliderDescription);
    sliderHeader.appendChild(slideLink);

    const slideInfo = document.createElement("div");
    slideInfo.className = "slide-info";

    const slideTags = document.createElement("div");
    slideTags.className = "slide-tags";
    const TagsLabel = document.createElement("p");
    TagsLabel.textContent = "Tags";
    slideTags.appendChild(TagsLabel);
    slideData.slideTags.forEach((tag) => {
      const tagP = document.createElement("p");
      tagP.textContent = tag;
      slideTags.appendChild(tagP);
    });

    const slideIndexWrapper = document.createElement("div");
    slideIndexWrapper.className = "slide-info-wrapper";
    const slideIndexCopy = document.createElement("p");
    slideIndexCopy.textContent = slideIndex.toString().padStart(2, "0");
    const slideIndexSperator = document.createElement("p");
    slideIndexSperator.textContent = "/";
    const slideTotalCount = document.createElement("p");
    slideTotalCount.textContent = totalSlides.toString().padStart(2, "0");

    slideIndexWrapper.appendChild(slideIndexCopy);
    slideIndexWrapper.appendChild(slideIndexSperator);
    slideIndexWrapper.appendChild(slideTotalCount);

    slideInfo.appendChild(slideTags);
    slideInfo.appendChild(slideIndexWrapper);

    slide.appendChild(slideImg);
    slide.appendChild(sliderHeader);
    slide.appendChild(slideInfo);

    return slide;
  }

  // --- Fixed SplitText Function ---
  function initSplitText(slide) {
    // 1. Title Split (Words)
    const slideHeader = slide.querySelector(".slide-title h1");
    if (slideHeader) {
      new SplitText(slideHeader, {
        type: "words",
        wordsClass: "word", // GSAP syntax is 'wordsClass', not 'wordClass'
      });
    }

    // 2. Content Split (Lines)
    const slideContent = slide.querySelectorAll("p, a");
    if (slideContent.length > 0) {
      const splitter = new SplitText(slideContent, {
        type: "lines",
        linesClass: "line",
      });

      // IMPORTANT: GSAP SplitText doesn't auto-wrap for "reveal" mask.
      // We manually add a wrapper div with overflow:hidden around each line.
      splitter.lines.forEach((line) => {
        const wrapper = document.createElement("div");
        wrapper.style.overflow = "hidden";
        wrapper.style.display = "block"; // or inline-block based on design
        line.parentNode.insertBefore(wrapper, line);
        wrapper.appendChild(line);
      });
    }
  }

  function animationSlide(direction) {
    if (isAimating || !scrollAllowed) return;
    
    isAimating = true;
    scrollAllowed = false;

    const slider = document.querySelector(".slider");
    const currentSlideElement = slider.querySelector(".slide");

    if (direction === "down") {
      currentSlide = currentSlide === totalSlides ? 1 : currentSlide + 1;
    } else {
      currentSlide = currentSlide === 1 ? totalSlides : currentSlide - 1;
    }

    const exitY = direction === "down" ? "-200vh" : "200vh";
    const enterY = direction === "down" ? "100vh" : "-100vh";

    const enteryClipPaths  = direction === "down" ?
    "polygon(20% 100%, 80% 100%, 80% 20%, 20% 20%)" : // Bottom se aate waqt
    "polygon(20% 0%, 80% 0%, 80% 80%, 20% 80%)";

    // Exit Animation
    gsap.to(currentSlideElement, {
      scale: 0.25,
      opacity: 0,
      rotation: 30,
      y: exitY,
      duration: 2,
      ease: "power4.inOut",
      force3d: true,
      onComplete: () => {
        currentSlideElement.remove();
      },
    });

    setTimeout(() => {
      // Fixed: createSlides call
      const newSlide = createSlides(currentSlide);

      gsap.set(newSlide, {
        y: enterY,
        clipPath: enteryClipPaths,
        force3d: true,
      });

      slider.appendChild(newSlide);

      // Call the fixed SplitText function
      initSplitText(newSlide);

      // Select newly split elements
      const words = newSlide.querySelectorAll(".word");
      const lines = newSlide.querySelectorAll(".line");

      // Initial State (Hidden Down)
      gsap.set([...words, ...lines], {
        y: "100%",
        force3d: true,
      });

      // Enter Animation
      gsap.to(newSlide, {
        y: 0,
        clipPath: "polygon(0% 0%,100% 0%,100% 100%,0% 100%)",
        duration: 1.5,
        ease: "power4.out",
        force3d: true,
        onStart: () => {
          const tl = gsap.timeline();

          const headerWords = newSlide.querySelectorAll(".slide-title .word");
          tl.to(
            headerWords,
            {
              y: "0%",
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
              force3d: true,
            },
            0.75
          );

          const tagsLines = newSlide.querySelectorAll(".slide-tags .line");
          const indexLines = newSlide.querySelectorAll(".slide-info-wrapper .line");
          const descrptionLines = newSlide.querySelectorAll(".slide-description .line");

          tl.to(
            tagsLines,
            {
              y: "0%",
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
            },
            "-=0.75"
          );

          tl.to(
            indexLines,
            {
              y: "0%",
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
            },
            "<"
          );

          tl.to(
            descrptionLines,
            {
              y: "0%",
              duration: 1,
              ease: "power4.out",
              stagger: 0.1,
            },
            "<"
          );

          const linkLines = newSlide.querySelectorAll(".slide-link .line");
          tl.to(
            linkLines,
            {
              y: "0%",
              duration: 1,
              ease: "power4.out",
            },
            "-=1"
          );
        },

        onComplete: () => {
          isAimating = false;
          setTimeout(() => {
            scrollAllowed = true;
            lasScrollTime = Date.now();
          }, 100);
        },
      });
    }, 750);
  }

  function handleScroll(direction) {
    const now = Date.now();
    if (isAimating || !scrollAllowed) return;
    if (now - lasScrollTime < 1000) return;
    lasScrollTime = now;
    animationSlide(direction);
  }

  window.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const direction = e.deltaY > 0 ? "down" : "up";
      handleScroll(direction);
    },
    { passive: false }
  );

  let touchStartY = 0;
  let isTouchActive = false;

  window.addEventListener("touchstart", (e) => {
    touchStartY = e.touches[0].clientY;
    isTouchActive = true;
  }, { passive: false });

  window.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (!isTouchActive || isAimating || !scrollAllowed) return;

    const touchcurrentY = e.touches[0].clientY;
    const difference = touchStartY - touchcurrentY;

    if (Math.abs(difference) > 50) {
      isTouchActive = false;
      const direction = difference > 0 ? "down" : "up";
      handleScroll(direction);
    }
  }, { passive: false }); // Fixed bracket syntax

  window.addEventListener("touchend", () => {
    isTouchActive = false;
  });
});