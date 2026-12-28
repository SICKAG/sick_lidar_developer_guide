(() => {
  // Looping animation videos (<video data-autoplay>): play while visible, show the poster for reduced motion,
  // and pause or resume on click, Enter or Space. Without JavaScript only the poster is shown.
  const videos = Array.from(document.querySelectorAll("video[data-autoplay]"));
  if (!videos.length) {
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const visible = new Set();

  const update = (video) => {
    if (visible.has(video) && !reducedMotion.matches && !video.dataset.userPaused) {
      video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  };

  const toggle = (video) => {
    if (video.paused) {
      delete video.dataset.userPaused;
      video.play().catch(() => {});
    } else {
      video.dataset.userPaused = "true";
      video.pause();
    }
  };

  for (const video of videos) {
    video.tabIndex = 0;
    video.addEventListener("click", () => toggle(video));
    video.addEventListener("keydown", (event) => {
      if (event.key === " " || event.key === "Enter") {
        event.preventDefault();
        toggle(video);
      }
    });
  }

  reducedMotion.addEventListener("change", () => videos.forEach(update));

  if (!("IntersectionObserver" in window)) {
    videos.forEach((video) => {
      visible.add(video);
      update(video);
    });
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          visible.add(entry.target);
        } else {
          visible.delete(entry.target);
        }
        update(entry.target);
      }
    },
    { threshold: 0.25 },
  );
  videos.forEach((video) => observer.observe(video));
})();
