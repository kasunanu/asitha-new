document.addEventListener("DOMContentLoaded", () => {
  gsap.registerPlugin(ScrollTrigger, ScrollSmoother, TextPlugin);

  // --- PRELOADER LOGIC ---
  const preloader = document.getElementById("preloader");
  const preloaderContent = document.querySelector(".preloader-content");

  if (preloader) {
    let preloaderDismissed = false;

    const dismissPreloader = () => {
      if (preloaderDismissed) return;
      preloaderDismissed = true;

      const tl = gsap.timeline();

      tl.to(preloaderContent || ".preloader-content", {
        opacity: 0,
        y: -20,
        duration: 0.5,
        ease: "power2.in"
      })
      .to(preloader, {
        yPercent: -100,
        duration: 0.9,
        ease: "power4.inOut"
      }, "-=0.15")
      .from("#smooth-wrapper", {
        opacity: 0,
        y: 30,
        duration: 0.8,
        ease: "power2.out"
      }, "-=0.5")
      .set(preloader, { display: "none" });
    };

    if (document.readyState === "complete") {
      setTimeout(dismissPreloader, 350);
    } else {
      window.addEventListener("load", () => {
        setTimeout(dismissPreloader, 350);
      });
      // Fallback timer (max 2.8s) so preloader never hangs if assets delay
      setTimeout(dismissPreloader, 2800);
    }
  }

  let smoother = null;
  const smootherMm = gsap.matchMedia();

  smootherMm.add("(min-width: 1200px)", () => {
    smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 2,
      smoothTouch: false,
      normalizeScroll: true,
      ignoreMobileResize: true,
      effects: true,
      preventDefault: true,
    });

    return () => {
      if (smoother) {
        smoother.kill();
        smoother = null;
      }
    };
  });

  // --- FIXED SOCIAL LINKS BACKGROUND COLOR ADAPTATION ---
  const fixedSocials = document.getElementById("siteFixedSocials");
  if (fixedSocials) {
    const handleSocialsColor = (scrollPos) => {
      // When at or near the top of the hero, remove all background and color overrides
      if (scrollPos <= 60) {
        fixedSocials.classList.remove("scrolled-dark", "scrolled-light");
        return;
      }

      // Check element or brightness underneath fixed socials
      const rect = fixedSocials.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      fixedSocials.style.pointerEvents = "none";
      const elemBelow = document.elementFromPoint(x, y);
      fixedSocials.style.pointerEvents = "auto";

      let isLight = false;
      if (elemBelow) {
        let curr = elemBelow;
        while (curr && curr !== document.body) {
          const bg = window.getComputedStyle(curr).backgroundColor;
          if (bg && bg !== "transparent" && bg !== "rgba(0, 0, 0, 0)") {
            const rgb = bg.match(/\d+/g);
            if (rgb && rgb.length >= 3) {
              const r = parseInt(rgb[0], 10);
              const g = parseInt(rgb[1], 10);
              const b = parseInt(rgb[2], 10);
              const a = rgb.length >= 4 ? parseFloat(rgb[3]) : 1;
              if (a > 0.3) {
                const brightness = (r * 299 + g * 587 + b * 114) / 1000;
                isLight = brightness > 150;
                break;
              }
            }
          }
          curr = curr.parentElement;
        }
      }

      if (isLight) {
        fixedSocials.classList.remove("scrolled-dark");
        fixedSocials.classList.add("scrolled-light");
      } else {
        fixedSocials.classList.add("scrolled-dark");
        fixedSocials.classList.remove("scrolled-light");
      }
    };

    // 1. ScrollTrigger onUpdate: perfectly synced with ScrollSmoother on every frame
    ScrollTrigger.create({
      start: "top top",
      end: "max",
      onUpdate: (self) => {
        handleSocialsColor(self.scroll());
      }
    });

    // 2. Window scroll event listener as fallback
    window.addEventListener("scroll", () => {
      const scrollPos = window.scrollY || document.documentElement.scrollTop || (smoother ? smoother.scrollTop() : 0);
      handleSocialsColor(scrollPos);
    }, { passive: true });

    // Initial check on load
    handleSocialsColor(0);
  }
  /* ðŸ”¹ Hero image zoom + fade */
  if (document.querySelector(".hero_section") && document.querySelector(".hero-bg")) {
    ScrollTrigger.create({
      trigger: ".hero_section",
      start: "top top",
      end: "bottom top",
      pin: ".hero-bg",
      pinSpacing: false
    });

    gsap.to(".hero-bg", {
      scale: 1.3,
      opacity: 0,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero_section",
        start: "top top",
        end: "bottom bottom",
        scrub: true
      }
    });
  }

  /* ðŸ”¹ Text color change */
  const textElements = document.querySelectorAll(".color_change");
  textElements.forEach((textElement) => {
    const text = textElement.innerHTML;
    textElement.innerHTML = text
      .replace(/\n/g, "<br>")
      .split(/(<br\s*\/?>)/g)
      .map((part) => {
        if (part.match(/<br\s*\/?>/i)) return part;
        return part.split(/( )/g).map((char) => {
          if (char === " ") return `<span class="space">&nbsp;</span>`;
          return `<span>${char}</span>`;
        }).join("");
      }).join("");

    const chars = textElement.querySelectorAll("span");
    if (chars.length > 0) {
      gsap.fromTo(chars, 
        { color: "#747474" }, 
        {
          color: "#ffffff",
          scrollTrigger: {
            trigger: textElement,
            start: "top 70%",
            end: "bottom 50%",
            scrub: true,
          },
          stagger: 0.05,
        }
      );
    }
  });

  /* ðŸ”¹ Image Reveal */
  gsap.utils.toArray(".square-box-content").forEach((box) => {
    gsap.fromTo(box, { opacity: 0, y: 50 }, {
      opacity: 1, y: 0, duration: 1.5, ease: "power2.out",
      scrollTrigger: { trigger: box, start: "top 80%", toggleActions: "play none none reverse" }
    });
  });

/* ðŸ”¹ Multiple Parallax Sections Logic */
gsap.utils.toArray(".clusterBurrowing").forEach((container) => {
  const innerElement = container.querySelector(".paralax_eff");

  if (innerElement) {
    const isNewsHeading = !!container.closest(".news_section");

    if (isNewsHeading) {
      const newsParallaxMm = gsap.matchMedia();
      newsParallaxMm.add("(min-width: 768px)", () => {
        gsap.set(innerElement, { yPercent: -50 });
        const tween = gsap.to(innerElement, {
          yPercent: 50,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top bottom",
            end: "bottom top",
            scrub: true
          }
        });
        return () => {
          tween.kill();
          gsap.set(innerElement, { clearProps: "yPercent,transform" });
        };
      });
    } else {
      gsap.set(innerElement, { yPercent: -50 });

      gsap.to(innerElement, {
        yPercent: 50,
        ease: "none",
        scrollTrigger: {
          trigger: container,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });
    }
  }
});
  /* 🔹 Horizontal Scroll for Services (Desktop) & Swiper Slider (<= 991px) */
  const servicesWrapper = document.querySelector(".services_wrapper");
  const servicesCon = document.querySelector(".services_con");
  const servicesRow = document.querySelector(".services_scroll_row");

  if (servicesWrapper && servicesCon && servicesRow) {
    const servicesMm = gsap.matchMedia();

    servicesMm.add("(min-width: 992px)", () => {
      function getScrollAmount() {
        let wrapperWidth = servicesRow.scrollWidth;
        return -(wrapperWidth - window.innerWidth);
      }

      const tween = gsap.to(servicesRow, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: servicesWrapper,
          start: "top top",
          pin: true,
          scrub: 1,
          end: () => `+=${servicesRow.scrollWidth - window.innerWidth}`,
          invalidateOnRefresh: true
        }
      });

      return () => {
        tween.kill();
        gsap.set(servicesRow, { clearProps: "x,transform" });
      };
    });

    servicesMm.add("(max-width: 991px)", () => {
      let servicesSwiper = null;
      const slides = Array.from(servicesRow.children);

      servicesCon.classList.add("swiper");
      servicesRow.classList.add("swiper-wrapper");
      servicesRow.classList.remove("row", "w-100");
      slides.forEach((slide) => {
        slide.classList.add("swiper-slide");
      });

      const prevBtn = servicesWrapper.querySelector(".services_swiper_prev");
      const nextBtn = servicesWrapper.querySelector(".services_swiper_next");

      if (typeof Swiper !== "undefined") {
        servicesSwiper = new Swiper(servicesCon, {
          slidesPerView: 1.1,
          spaceBetween: 16,
          grabCursor: true,
          navigation: {
            nextEl: nextBtn,
            prevEl: prevBtn
          },
          breakpoints: {
            576: {
              slidesPerView: 1.75,
              spaceBetween: 20
            },
            768: {
              slidesPerView: 2.2,
              spaceBetween: 22
            }
          }
        });
      }

      const handlePrevClick = () => { if (servicesSwiper) servicesSwiper.slidePrev(); };
      const handleNextClick = () => { if (servicesSwiper) servicesSwiper.slideNext(); };
      if (prevBtn) prevBtn.addEventListener("click", handlePrevClick);
      if (nextBtn) nextBtn.addEventListener("click", handleNextClick);

      return () => {
        if (prevBtn) prevBtn.removeEventListener("click", handlePrevClick);
        if (nextBtn) nextBtn.removeEventListener("click", handleNextClick);
        if (servicesSwiper) {
          servicesSwiper.destroy(true, true);
          servicesSwiper = null;
        }
        servicesCon.classList.remove("swiper");
        servicesRow.classList.remove("swiper-wrapper");
        servicesRow.classList.add("row", "w-100");
        slides.forEach((slide) => {
          slide.classList.remove("swiper-slide");
        });
      };
    });
  }

  /* 🔹 Services Accordion Click / Tap Toggle */
  const serviceCards = document.querySelectorAll(".services_div:not(.link_div)");
  serviceCards.forEach(card => {
    card.addEventListener("click", () => {
      const isAlreadyActive = card.classList.contains("active");
      serviceCards.forEach(c => c.classList.remove("active"));
      if (!isAlreadyActive) {
        card.classList.add("active");
      }
    });
  });

  /* 🔹 Circle Text Logic */
  const circleText = document.querySelector('.circle_text .text p');
  if (circleText) {
    // Get the text, trim whitespace, and replace multiple spaces/newlines with a single space
    const textStr = circleText.textContent.trim().replace(/\s+/g, ' ');
    circleText.innerHTML = textStr.split('').map(
      (char, i) => `<span style="transform:rotate(${i * (360 / textStr.length)}deg)">${char}</span>`
    ).join('');
  }

  // Register the TextPlugin for the typewriter effect
gsap.registerPlugin(TextPlugin);

const words = ["FLUTIST", "MUSICIAN", "COMPOSER", "ARTIST"];
let mainTimeline = gsap.timeline({ repeat: -1 });

words.forEach(word => {
  let textTimeline = gsap.timeline({
    repeat: 1, 
    yoyo: true, 
    repeatDelay: 4 // This holds the word for 4 seconds before it starts to disappear
  });
  
  textTimeline.to("#typewriter", {
    duration: 1, 
    text: word,
    ease: "none"
  });
  
  mainTimeline.add(textTimeline);
});

  /* ðŸ”¹ Marquee Logic */
  const marquee = document.querySelector('.marquee');
  if (marquee) {
    const marqueeContent = marquee.innerHTML;
    // Create a track and duplicate content for seamless looping
    marquee.innerHTML = `<div class="marquee-track">${marqueeContent}${marqueeContent}${marqueeContent}</div>`;
  }


// --- CUSTOM CURSOR TRACKING (SMOOTH VERSION) ---
const cursor = document.getElementById("custom-cursor");

// Set initial positions
let mouseX = 0;
let mouseY = 0;

// Update mouse coordinates on move
window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

// GSAP Ticker: This runs every frame (60fps+)
// '0.15' is the delay/inertia. Increase it for a "heavier" feel.
gsap.ticker.add(() => {
    if (!cursor || window.innerWidth <= 991) return;
    const dt = 1.0 - Math.pow(1.0 - 0.15, gsap.ticker.deltaRatio()); 
    
    gsap.set(cursor, {
        x: gsap.utils.interpolate(gsap.getProperty(cursor, "x"), mouseX, dt),
        y: gsap.utils.interpolate(gsap.getProperty(cursor, "y"), mouseY, dt)
    });
});

// Cursor hover effect for elements with .cursor-scale class
const cursorScaleElements = document.querySelectorAll('.cursor-scale');
cursorScaleElements.forEach(el => {
    el.addEventListener('mouseenter', () => cursor.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => cursor.classList.remove('cursor-hover'));
});

// Cursor text invert effect for elements with .cursor-invert class
const cursorInvertElements = document.querySelectorAll('.cursor-invert');
cursorInvertElements.forEach(el => {
    el.addEventListener('mousemove', (e) => {
        // Calculate mouse position relative to the element
        const rect = el.getBoundingClientRect();
        el.style.setProperty('--x', (e.clientX - rect.left) + 'px');
        el.style.setProperty('--y', (e.clientY - rect.top) + 'px');
    });

    el.addEventListener('mouseenter', () => {
        // Hide the real custom cursor
        cursor.style.opacity = '0';
        
        // Simple logic to detect if text is light or dark
        const color = window.getComputedStyle(el).color;
        const rgb = color.match(/\d+/g);
        if (rgb) {
            const brightness = (parseInt(rgb[0]) * 299 + parseInt(rgb[1]) * 587 + parseInt(rgb[2]) * 114) / 1000;
            if (brightness > 125) {
                // Light text -> Dark cursor
                el.style.setProperty('--cursor-bg', '#000000');
            } else {
                // Dark text -> Light cursor
                el.style.setProperty('--cursor-bg', '#ffffff');
            }
        }
    });
    
    el.addEventListener('mouseleave', () => {
        // Show the real custom cursor again
        cursor.style.opacity = '';
    });
});

  /* 🔹 Played Tracks Hover & Interactive Switcher */
  const trackItems = document.querySelectorAll(".played_tracks_section .track_item");
  const posterLayers = document.querySelectorAll(".tracks_showcase_card .tracks_poster_layer");
  const posterTitle = document.getElementById("posterTitle");
  const posterBadge = document.getElementById("posterBadge");
  const posterDesc = document.getElementById("posterDesc");
  const posterCaptionWrap = document.querySelector(".poster_caption_content");

  if (trackItems.length > 0 && posterLayers.length > 0) {
    let currentActiveIndex = 0;

    function switchTrack(index, item) {
      if (currentActiveIndex === index) return;
      currentActiveIndex = index;

      // Update active track row
      trackItems.forEach(t => t.classList.remove("active"));
      item.classList.add("active");

      // Cross-fade image layers
      posterLayers.forEach(layer => {
        if (parseInt(layer.getAttribute("data-track-index"), 10) === index) {
          layer.classList.add("active");
        } else {
          layer.classList.remove("active");
        }
      });

      // Smooth text transition
      if (posterCaptionWrap && typeof gsap !== "undefined") {
        gsap.to(posterCaptionWrap, {
          opacity: 0,
          y: 8,
          duration: 0.18,
          ease: "power2.in",
          onComplete: () => {
            if (posterTitle) posterTitle.textContent = item.getAttribute("data-title") || "";
            if (posterDesc) posterDesc.textContent = item.getAttribute("data-desc") || "";
            
            gsap.to(posterCaptionWrap, {
              opacity: 1,
              y: 0,
              duration: 0.25,
              ease: "power2.out"
            });
          }
        });
      } else {
        if (posterTitle) posterTitle.textContent = item.getAttribute("data-title") || "";
        if (posterDesc) posterDesc.textContent = item.getAttribute("data-desc") || "";
      }
    }

    trackItems.forEach(item => {
      const idx = parseInt(item.getAttribute("data-index") || "0", 10);

      // Inject mobile accordion poster image synced with tracks_poster_layer
      const actionsEl = item.querySelector(".track_actions");
      const matchingPoster = document.querySelector(`.tracks_poster_layer[data-track-index="${idx}"]`);
      if (actionsEl && matchingPoster && !actionsEl.querySelector(".track_mobile_img")) {
        const bgMatch = matchingPoster.style.backgroundImage.match(/url\(['"]?(.*?)['"]?\)/);
        if (bgMatch && bgMatch[1]) {
          const imgWrap = document.createElement("div");
          imgWrap.className = "track_mobile_img d-lg-none";
          const img = document.createElement("img");
          img.src = bgMatch[1];
          img.alt = item.querySelector(".track_name")?.textContent.trim() || "Track cover";
          img.loading = "lazy";
          imgWrap.appendChild(img);
          const ytLink = document.createElement("a");
          ytLink.href = item.getAttribute("data-yt") || "https://www.youtube.com";
          ytLink.target = "_blank";
          ytLink.rel = "noopener noreferrer";
          ytLink.className = "track_center_play_btn";
          ytLink.setAttribute("aria-label", "Watch on YouTube");
          ytLink.innerHTML = '<i class="fa-solid fa-play"></i><span class="track_play_pulse"></span>';
          imgWrap.appendChild(ytLink);
          actionsEl.prepend(imgWrap);
        }
      }
      
      item.addEventListener("mouseenter", () => {
        if (window.innerWidth > 991) {
          switchTrack(idx, item);
        }
      });

      item.addEventListener("click", (e) => {
        if (!e.target.closest(".track_link_btn") && !e.target.closest(".red_arrow_btn")) {
          switchTrack(idx, item);
          if (window.innerWidth <= 991 && actionsEl && typeof bootstrap !== "undefined" && bootstrap.Collapse) {
            const bsCollapse = bootstrap.Collapse.getOrCreateInstance(actionsEl, { toggle: false });
            if (actionsEl.classList.contains("show")) {
              bsCollapse.hide();
              item.classList.remove("active");
            } else {
              bsCollapse.show();
            }
          }
        }
      });
    });
  }

  /* 🔹 Red Arrow Button Hover & GSAP Text Roll Animation */
  const redArrowButtons = document.querySelectorAll(".red_arrow_btn");
  redArrowButtons.forEach((btn) => {
    if (btn.querySelector(".btn-text-roll")) return;

    // Extract text content from button (ignoring SVG icon)
    let text = "";
    const nodesToRemove = [];
    btn.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        text += node.textContent;
        nodesToRemove.push(node);
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "svg" && !node.classList.contains("button__icon-svg") && !node.classList.contains("arrow_icon")) {
        text += node.textContent;
        nodesToRemove.push(node);
      }
    });
    text = text.trim();
    if (!text) return;

    // Remove existing text/span nodes from button
    nodesToRemove.forEach((node) => node.remove());

    // Helper to wrap characters into animated spans
    const buildCharSpans = (str) => {
      return str
        .split("")
        .map((char) => {
          if (char === " ") {
            return `<span class="btn-char space">&nbsp;</span>`;
          }
          return `<span class="btn-char">${char}</span>`;
        })
        .join("");
    };

    // Container for the rolling text
    const rollWrapper = document.createElement("span");
    rollWrapper.className = "btn-text-roll";
    rollWrapper.setAttribute("aria-label", text);

    // Primary layer (white by default, rolls up out of view on hover)
    const primarySpan = document.createElement("span");
    primarySpan.className = "btn-text-primary";
    primarySpan.innerHTML = buildCharSpans(text);

    // Clone layer (red #ff3d00, rolls in from bottom on hover)
    const cloneSpan = document.createElement("span");
    cloneSpan.className = "btn-text-clone";
    cloneSpan.setAttribute("aria-hidden", "true");
    cloneSpan.innerHTML = buildCharSpans(text);

    rollWrapper.appendChild(primarySpan);
    rollWrapper.appendChild(cloneSpan);

    const svgIcon = btn.querySelector("svg, .button__icon-svg");
    if (svgIcon) {
      btn.insertBefore(rollWrapper, svgIcon);
    } else {
      btn.appendChild(rollWrapper);
    }

    const primaryChars = primarySpan.querySelectorAll(".btn-char");
    const cloneChars = cloneSpan.querySelectorAll(".btn-char");

    // Set initial character positions: primary visible (0), clone hidden below (100%)
    gsap.set(primaryChars, { yPercent: 0 });
    gsap.set(cloneChars, { yPercent: 100 });

    // GSAP timeline for the hover roll animation
    const rollTimeline = gsap.timeline({
      paused: true,
      defaults: { duration: 0.32, ease: "power2.inOut" }
    });

    rollTimeline
      .to(primaryChars, {
        yPercent: -100,
        stagger: 0.018
      }, 0)
      .to(cloneChars, {
        yPercent: 0,
        stagger: 0.018
      }, 0);

    const hoverTarget = btn.closest("a") || btn;

    hoverTarget.addEventListener("mouseenter", () => {
      rollTimeline.play();
      if (cursor) cursor.classList.add("cursor-hover");
    });

    hoverTarget.addEventListener("mouseleave", () => {
      rollTimeline.reverse();
      if (cursor) cursor.classList.remove("cursor-hover");
    });
  });

  // Services Showcase Nav Interaction
  const serviceNavItems = document.querySelectorAll(".services_nav_item");
  serviceNavItems.forEach((item) => {
    item.addEventListener("click", () => {
      serviceNavItems.forEach((el) => el.classList.remove("active"));
      item.classList.add("active");
    });
  });

  /* 🔹 GSAP Reveal Animation for Services Showcase Images */
  gsap.utils.toArray(".showcase_card").forEach((card) => {
    const img = card.querySelector(".showcase_img");
    if (img) {
      gsap.fromTo(img, 
        {
          scale: 1.25,
          opacity: 0,
          y: 40
        }, 
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 1.6,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none reverse"
          }
        }
      );
    }
  });

  /* 🔹 Testimonial Swiper Slider Initialization */
  if (document.querySelector(".testimonialSwiper")) {
    const testimonialSwiper = new Swiper(".testimonialSwiper", {
      slidesPerView: 1.1,
      spaceBetween: 24,
      grabCursor: true,
      speed: 700,
      loop: true,
      autoplay: {
        delay: 4500,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      navigation: {
        nextEl: ".testimonial_next_btn",
        prevEl: ".testimonial_prev_btn",
      },
      pagination: false,

      breakpoints: {
        576: {
          slidesPerView: 1.5,
          spaceBetween: 24,
        },
        768: {
          slidesPerView: 2.2,
          spaceBetween: 28,
        },
        1200: {
          slidesPerView: 3.4,
          spaceBetween: 30,
        },
        1600: {
          slidesPerView: 3.4,
          spaceBetween: 32,
        }
      }
    });
  }

  /* 🔹 YouTube Video Popup Modal */
  const videoCard = document.querySelector(".video_thumbnail_card");
  const videoModal = document.getElementById("videoModal");
  const videoModalIframe = document.getElementById("videoModalIframe");
  const videoModalClose = document.getElementById("videoModalClose");
  const videoModalBackdrop = document.getElementById("videoModalBackdrop");

  const openVideoModal = (customId) => {
    if (!videoModal || !videoModalIframe) return;
    const videoId = typeof customId === "string" ? customId : ((videoCard ? videoCard.getAttribute("data-video-id") : "rK6t5K0wOnQ") || "rK6t5K0wOnQ");
    videoModalIframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
    videoModal.classList.add("active");
    videoModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeVideoModal = () => {
    if (!videoModal || !videoModalIframe) return;
    videoModal.classList.remove("active");
    videoModal.setAttribute("aria-hidden", "true");
    videoModalIframe.src = "";
    document.body.style.overflow = "";
  };

  if (videoCard) {
    videoCard.addEventListener("click", () => openVideoModal());
    videoCard.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openVideoModal();
      }
    });
  }

  if (videoModalClose) {
    videoModalClose.addEventListener("click", closeVideoModal);
  }

  if (videoModalBackdrop) {
    videoModalBackdrop.addEventListener("click", closeVideoModal);
  }

  // News Video Openers
  document.querySelectorAll(".open_news_video").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const vid = btn.getAttribute("data-video-id") || "f_798K4L8cE";
      openVideoModal(vid);
    });
  });

  // Global ESC Key Listener for Modals
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeVideoModal();
    }
  });

  // --- News Stacking Cards (Pin with Top Gap - 80vh Height, No Fade) ---
  const newsCards = gsap.utils.toArray(".news_stack_card");
  const newsContainer = document.querySelector(".news_stacking_container");

  if (newsCards.length > 0 && newsContainer) {
    const getTopGap = () => (window.innerWidth <= 768 ? 40 : 70);

    newsCards.forEach((card, i) => {
      ScrollTrigger.create({
        trigger: card,
        start: () => `top ${getTopGap()}px`,
        endTrigger: newsContainer,
        end: () => `bottom top+=${card.offsetHeight + getTopGap()}`,
        pin: true,
        pinSpacing: false,
        anticipatePin: 1,
        invalidateOnRefresh: true
      });
    });
  }

  // --- Ambient Red Gradient Glows: Smooth Scroll Parallax (With Scroll) ---
  const contactSec = document.querySelector(".contact_footer_section");
  const glowRT = document.querySelector(".glow_right_top");
  const glowLM = document.querySelector(".glow_left_middle");
  const glowBR = document.querySelector(".glow_bottom_right");

  if (contactSec && (glowRT || glowLM || glowBR)) {
    if (glowRT) {
      gsap.to(glowRT, {
        y: 110,
        x: -45,
        scale: 1.18,
        ease: "none",
        scrollTrigger: {
          trigger: contactSec,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.5
        }
      });
    }

    if (glowLM) {
      gsap.to(glowLM, {
        y: -120,
        x: 60,
        scale: 1.25,
        ease: "none",
        scrollTrigger: {
          trigger: contactSec,
          start: "top bottom",
          end: "bottom top",
          scrub: 2
        }
      });
    }

    if (glowBR) {
      gsap.to(glowBR, {
        y: -95,
        x: -50,
        scale: 1.15,
        ease: "none",
        scrollTrigger: {
          trigger: contactSec,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.8
        }
      });
    }
  }

  // --- BOTTOM FOOTER CURSOR JELLY BACKGROUND CIRCLE ---
  const footerBlock = document.querySelector(".bottom_footer_block");
  const footerJelly = document.querySelector(".footer_cursor_jelly");

  if (footerBlock && footerJelly) {
    let isHovering = false;
    let clientX = -9999;
    let clientY = -9999;

    const updateJelly = () => {
      const rect = footerBlock.getBoundingClientRect();
      const inBounds = (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      );

      if (inBounds) {
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        if (!isHovering) {
          isHovering = true;
          gsap.to(footerJelly, {
            opacity: 0.8,
            duration: 1.0,
            ease: "power2.out",
            overwrite: "auto"
          });
        }

        // Much slower, fluid jelly cursor follow
        gsap.to(footerJelly, {
          x: x,
          y: y,
          duration: 2.0,
          ease: "power2.out",
          overwrite: "auto"
        });
      } else if (isHovering) {
        isHovering = false;
        // Slow, gradual fade out when cursor leaves footer
        gsap.to(footerJelly, {
          opacity: 0,
          duration: 1.6,
          ease: "power2.out",
          overwrite: "auto"
        });
      }
    };

    window.addEventListener("pointermove", (e) => {
      clientX = e.clientX;
      clientY = e.clientY;
      updateJelly();
    });

    window.addEventListener("scroll", () => {
      if (clientX !== -9999) {
        updateJelly();
      }
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
      if (isHovering) {
        isHovering = false;
        gsap.to(footerJelly, {
          opacity: 0,
          duration: 1.6,
          ease: "power2.out",
          overwrite: "auto"
        });
      }
    });
  }

  // About Page Stats Count-Up Animation (0 -> target)
  const aboutStatNums = document.querySelectorAll(".about_stat_num");
  if (aboutStatNums.length > 0) {
    aboutStatNums.forEach((el) => {
      const raw = el.textContent.trim();
      const target = parseInt(raw.replace(/\D/g, ""), 10) || 0;
      const suffix = raw.replace(/[0-9]/g, "");
      const counter = { val: 0 };
      el.textContent = "0" + suffix;

      gsap.to(counter, {
        val: target,
        duration: 1.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true
        },
        onUpdate: () => {
          el.textContent = Math.round(counter.val) + suffix;
        }
      });
    });
  }

  // Services Page Interactive List Hover / Click Image Switcher
  const serviceListRows = document.querySelectorAll(".service_list_row");
  const servicePreviewImg = document.getElementById("servicePreviewImg");

  if (serviceListRows.length > 0 && servicePreviewImg) {
    const activateServiceRow = (row) => {
      serviceListRows.forEach((r) => r.classList.remove("active"));
      row.classList.add("active");
      const newSrc = row.getAttribute("data-img");
      if (newSrc && servicePreviewImg.getAttribute("src") !== newSrc) {
        servicePreviewImg.setAttribute("src", newSrc);
        gsap.fromTo(
          servicePreviewImg,
          { y: 22, opacity: 0.35, scale: 1.05 },
          { y: 0, opacity: 1, scale: 1, duration: 0.55, ease: "power3.out", overwrite: "auto" }
        );
      }
    };

    serviceListRows.forEach((row) => {
      row.addEventListener("mouseenter", () => {
        if (window.innerWidth > 991) activateServiceRow(row);
      });
      row.addEventListener("mouseleave", () => {
        if (window.innerWidth > 991) row.classList.remove("active");
      });
      row.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        if (window.innerWidth <= 991) {
          const isAlreadyActive = row.classList.contains("active");
          serviceListRows.forEach((r) => r.classList.remove("active"));
          if (!isAlreadyActive) row.classList.add("active");
        } else {
          activateServiceRow(row);
        }
      });
    });

    // Pin Left Preview Column on Desktop (works with ScrollSmoother)
    const stickyCol = document.querySelector(".service_sticky_col");
    const interactiveList = document.querySelector(".services_interactive_list");
    if (stickyCol && interactiveList) {
      const servicePinMm = gsap.matchMedia();
      servicePinMm.add("(min-width: 992px)", () => {
        const st = ScrollTrigger.create({
          trigger: interactiveList,
          start: "top 30px",
          end: () => `+=${Math.max(0, interactiveList.offsetHeight - stickyCol.offsetHeight)}`,
          pin: stickyCol,
          pinSpacing: false,
          invalidateOnRefresh: true
        });
        return () => st.kill();
      });
    }
  }

  // Services Page Full-Width B&W Banner Inner Image Parallax
  const servicesBwImg = document.querySelector(".services_bw_img");
  if (servicesBwImg) {
    gsap.fromTo(
      servicesBwImg,
      { yPercent: -12 },
      {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: ".services_bw_banner",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  }

  // About Page Full-Width Banner Inner Image Parallax
  const aboutParallaxImg = document.querySelector(".about_parallax_img");
  if (aboutParallaxImg) {
    gsap.fromTo(
      aboutParallaxImg,
      { yPercent: -12 },
      {
        yPercent: 12,
        ease: "none",
        scrollTrigger: {
          trigger: ".about_parallax_banner",
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      }
    );
  }

  // Footer Book-Page Curtain Reveal Effect (Desktop/Tablet >= 768px only)
  if (footerBlock) {
    const footerCurtainMm = gsap.matchMedia();
    footerCurtainMm.add("(min-width: 768px)", () => {
      const tween = gsap.fromTo(
        footerBlock,
        { y: () => -footerBlock.offsetHeight },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: footerBlock,
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true
          }
        }
      );

      return () => {
        tween.kill();
        gsap.set(footerBlock, { clearProps: "y,transform" });
      };
    });
  }

  // About Page Draggable + Scroll-Scrubbed Marquee Slider
  const aboutGalleryEl = document.getElementById("aboutGallerySwiper");
  if (aboutGalleryEl && typeof Swiper !== "undefined") {
    const aboutSwiper = new Swiper(aboutGalleryEl, {
      slidesPerView: "auto",
      spaceBetween: 24,
      freeMode: true,
      grabCursor: true,
      autoplay: false
    });

    ScrollTrigger.create({
      trigger: ".about_intro_section",
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => {
        if (!aboutSwiper.destroyed) {
          const maxTranslate = aboutSwiper.maxTranslate();
          aboutSwiper.setTranslate(maxTranslate * self.progress);
        }
      }
    });
  }

  // About Page Journey Items Subtle Scroll Parallax
  gsap.utils.toArray(".about_journey_item").forEach((item) => {
    gsap.fromTo(
      item,
      { y: 30, opacity: 0.5 },
      {
        y: -15,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: item,
          start: "top 92%",
          end: "bottom 35%",
          scrub: true
        }
      }
    );
  });

  // Tracks Page Album Switcher & Built-in Audio Player
  const albumTracksList = document.getElementById("albumTracksList");
  const albumTabs = document.querySelectorAll(".album_tab_btn");
  const audioEl = document.getElementById("siteAudioPlayer");

  if (albumTracksList && albumTabs.length > 0 && audioEl) {
    const albumsData = {
      "mind-relaxing": {
        label: "Mind Relaxing Sessions",
        cover: "images/mandodari.jpg",
        tracks: [
          { num: "{ 01 }", title: "Mandodari (මන්දෝදරී)", meta: "BAMBOO BANSURI", src: "" },
          { num: "{ 02 }", title: "Niwenna (නිවෙන්න)", meta: "AMBIENT FLUTE", src: "" },
          { num: "{ 03 }", title: "Twilight Reverie", meta: "SOLO INSTRUMENTAL", src: "" },
          { num: "{ 04 }", title: "Monsoon Breeze", meta: "ACOUSTIC SESSION", src: "" },
          { num: "{ 05 }", title: "Sacred Stillness", meta: "MEDITATIVE RAGA", src: "" }
        ]
      },
      "green-session": {
        label: "Green Session",
        cover: "images/niwenna.jpg",
        tracks: [
          { num: "{ 01 }", title: "Nuba (නුඹ)", meta: "ACOUSTIC FUSION", src: "" },
          { num: "{ 02 }", title: "Ehema Dewal (එහෙම දේවල්)", meta: "CONCERT FLUTE", src: "" },
          { num: "{ 03 }", title: "Ceylon Echoes", meta: "FOLK WOODWINDS", src: "" },
          { num: "{ 04 }", title: "Emerald Valley", meta: "LIVE UNPLUGGED", src: "" },
          { num: "{ 05 }", title: "Dawn Over Kandy", meta: "BANSURI & PERCUSSION", src: "" }
        ]
      },
      "classical-ragas": {
        label: "Classical Ragas",
        cover: "images/ceylon.jpg",
        tracks: [
          { num: "{ 01 }", title: "Raag Desh Reimagined", meta: "CLASSICAL RAGA", src: "" },
          { num: "{ 02 }", title: "Raag Yaman Alap", meta: "EVENING RAGA", src: "" },
          { num: "{ 03 }", title: "Raag Bhairavi", meta: "MORNING RAGA", src: "" },
          { num: "{ 04 }", title: "Raag Yaman Kalyan", meta: "CONCERT RECITAL", src: "" },
          { num: "{ 05 }", title: "Kankariya Motif", meta: "TRADITIONAL FUSION", src: "" }
        ]
      }
    };

    const playerCover = document.getElementById("playerCoverImg");
    const playerAlbumLabel = document.getElementById("playerAlbumLabel");
    const playerTrackTitle = document.getElementById("playerTrackTitle");
    const playerPlayBtn = document.getElementById("playerPlayBtn");
    const playerPrevBtn = document.getElementById("playerPrevBtn");
    const playerNextBtn = document.getElementById("playerNextBtn");
    const playerSeekBar = document.getElementById("playerSeekBar");
    const playerCurrentTime = document.getElementById("playerCurrentTime");
    const playerDuration = document.getElementById("playerDuration");

    let currentAlbumKey = "mind-relaxing";
    let currentTrackIdx = 0;

    const formatTime = (sec) => {
      if (!isFinite(sec)) return "0:00";
      const m = Math.floor(sec / 60);
      const s = Math.floor(sec % 60);
      return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    const selectTrack = (idx, autoPlay = false) => {
      const album = albumsData[currentAlbumKey];
      if (!album || !album.tracks[idx]) return;
      currentTrackIdx = idx;
      const track = album.tracks[idx];

      if (playerCover) playerCover.src = album.cover;
      if (playerAlbumLabel) playerAlbumLabel.textContent = album.label;
      if (playerTrackTitle) playerTrackTitle.textContent = track.title;

      albumTracksList.querySelectorAll(".track_grid_card").forEach((el, i) => {
        el.classList.toggle("active", i === idx);
        const btn = el.querySelector(".track_grid_play_btn i");
        if (btn) btn.className = i === idx && autoPlay ? "fa-solid fa-pause" : "fa-solid fa-play";
      });

      if (track.src) {
        audioEl.src = track.src;
        if (autoPlay) audioEl.play().catch(() => {});
      } else {
        audioEl.removeAttribute("src");
        audioEl.load();
        if (playerPlayBtn) playerPlayBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
      }
    };

    const renderAlbum = (key) => {
      currentAlbumKey = key;
      const album = albumsData[key];
      if (!album) return;

      albumTracksList.innerHTML = album.tracks.map((t, i) => `
        <div class="col-lg-6 col-12">
          <div class="track_grid_card cursor-scale${i === 0 ? " active" : ""}" data-track-idx="${i}">
            <div class="d-flex align-items-center gap-3 min-w-0">
              <div class="track_grid_cover">
                <img src="${album.cover}" alt="${t.title}" loading="lazy">
                <button type="button" class="track_grid_play_btn" aria-label="Play track"><i class="fa-solid fa-play"></i></button>
              </div>
              <div class="min-w-0">
                <h5 class="text-light mb-1 text-truncate">${t.title}</h5>
                <span class="badge_pill mb-2">${t.meta}</span>
                <p class="gray_text mb-0" style="font-size: 12px;">${album.label}</p>
              </div>
            </div>
            <a href="https://www.youtube.com/results?search_query=Asitha+Senevirathne" target="_blank" rel="noopener noreferrer" class="track_grid_arrow" aria-label="Open on YouTube">
              <svg viewBox="0 0 14 15" fill="none" xmlns="http://www.w3.org/2000/svg" width="11"><path d="M13.376 11.552l-.264-10.44-10.44-.24.024 2.28 6.96-.048L.2 12.56l1.488 1.488 9.432-9.432-.048 6.912 2.304.024z" fill="currentColor"></path></svg>
            </a>
          </div>
        </div>
      `).join("");

      albumTracksList.querySelectorAll(".track_grid_card").forEach((el) => {
        el.addEventListener("click", (e) => {
          if (e.target.closest("a")) return;
          const idx = parseInt(el.getAttribute("data-track-idx"), 10);
          selectTrack(idx, true);
        });
      });

      selectTrack(0, false);
    };

    albumTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        albumTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        renderAlbum(tab.getAttribute("data-album"));
      });
    });

    if (playerPlayBtn) {
      playerPlayBtn.addEventListener("click", () => {
        if (!audioEl.src) return;
        if (audioEl.paused) {
          audioEl.play().catch(() => {});
        } else {
          audioEl.pause();
        }
      });
    }

    if (playerPrevBtn) {
      playerPrevBtn.addEventListener("click", () => {
        const len = albumsData[currentAlbumKey].tracks.length;
        selectTrack((currentTrackIdx - 1 + len) % len, true);
      });
    }

    if (playerNextBtn) {
      playerNextBtn.addEventListener("click", () => {
        const len = albumsData[currentAlbumKey].tracks.length;
        selectTrack((currentTrackIdx + 1) % len, true);
      });
    }

    audioEl.addEventListener("play", () => {
      if (playerPlayBtn) playerPlayBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
    });
    audioEl.addEventListener("pause", () => {
      if (playerPlayBtn) playerPlayBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
    });
    audioEl.addEventListener("timeupdate", () => {
      if (audioEl.duration && playerSeekBar) {
        playerSeekBar.value = (audioEl.currentTime / audioEl.duration) * 100;
      }
      if (playerCurrentTime) playerCurrentTime.textContent = formatTime(audioEl.currentTime);
      if (playerDuration) playerDuration.textContent = formatTime(audioEl.duration);
    });
    if (playerSeekBar) {
      playerSeekBar.addEventListener("input", () => {
        if (audioEl.duration) {
          audioEl.currentTime = (playerSeekBar.value / 100) * audioEl.duration;
        }
      });
    }

    renderAlbum("mind-relaxing");
  }

  // Floating Scroll-To-Top Progress Button Handler
  const floatingScrollTopBtn = document.getElementById("floatingScrollTop");
  const scrollProgressCircle = document.getElementById("scrollProgressCircle");

  if (floatingScrollTopBtn) {
    const circumference = 2 * Math.PI * 21; // r = 21 -> ~131.95

    const updateScrollTopBtn = (progressVal, scrollPos) => {
      const scrollTop = typeof scrollPos === "number"
        ? scrollPos
        : (window.scrollY || document.documentElement.scrollTop || (smoother ? smoother.scrollTop() : 0));
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = typeof progressVal === "number"
        ? Math.min(Math.max(progressVal, 0), 1)
        : (docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0);

      if (scrollProgressCircle) {
        scrollProgressCircle.style.strokeDashoffset = circumference * (1 - progress);
      }

      if (scrollTop > 200) {
        floatingScrollTopBtn.classList.add("visible");
      } else {
        floatingScrollTopBtn.classList.remove("visible");
      }
    };

    if (typeof ScrollTrigger !== "undefined") {
      ScrollTrigger.create({
        start: "top top",
        end: "max",
        onUpdate: (self) => {
          updateScrollTopBtn(self.progress, self.scroll());
        }
      });
    }

    window.addEventListener("scroll", () => updateScrollTopBtn(), { passive: true });
    updateScrollTopBtn();

    floatingScrollTopBtn.addEventListener("click", () => {
      if (typeof smoother !== "undefined" && smoother) {
        smoother.scrollTo(0, true);
      } else {
        window.scrollTo({
          top: 0,
          behavior: "smooth"
        });
      }
    });
  }

  // Close mobile fullscreen menu when a navigation link is clicked
  const navbarNav = document.getElementById("navbarNav");
  if (navbarNav) {
    const mobileMenuLinks = navbarNav.querySelectorAll(".nav-link, .mobile_menu_cta");
    mobileMenuLinks.forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth <= 991 && navbarNav.classList.contains("show")) {
          if (typeof bootstrap !== "undefined" && bootstrap.Collapse) {
            const bsCollapse = bootstrap.Collapse.getInstance(navbarNav) || new bootstrap.Collapse(navbarNav, { toggle: false });
            bsCollapse.hide();
          } else {
            navbarNav.classList.remove("show");
          }
        }
      });
    });
  }
});
