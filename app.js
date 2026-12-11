(() => {
  "use strict";
  const APK_PATH = "https://github.com/lara4535/traveltrace/releases/latest/download/traveltrace.apk";
  const assets = "/traveltrace/assets/";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const apkLinks = [...document.querySelectorAll("[data-apk]")];
  const releaseLabels = [...document.querySelectorAll("[data-release]")];
  apkLinks.forEach((link) => {
    link.href = APK_PATH;
    link.addEventListener("click", (event) => {
      if (link.getAttribute("aria-disabled") === "true") event.preventDefault();
    });
  });
  // Metadata never blocks first paint or replaces the fixed official Releases download URL.
  async function loadRelease() {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch("/traveltrace/release.json", {
        cache: "no-store",
        signal: controller.signal,
      });
      if (response.status === 404) {
        releaseLabels.forEach((label) => {
          label.textContent = "安卓安装包正在准备中";
        });
        apkLinks.forEach((link) => {
          link.removeAttribute("href");
          link.setAttribute("aria-disabled", "true");
          link.setAttribute("role", "link");
          link.setAttribute("tabindex", "0");
        });
        return;
      }
      if (!response.ok) throw new Error("Release metadata unavailable");
      const release = await response.json();
      const date =
        typeof release?.published_at === "string"
          ? new Date(release.published_at)
          : null;
      if (
        release?.filename !== "traveltrace.apk" ||
        !Number.isFinite(release?.size_bytes) ||
        release.size_bytes <= 0 ||
        !date ||
        !Number.isFinite(date.getTime())
      ) {
        throw new Error("Invalid release metadata");
      }
      const size = (release.size_bytes / 1024 / 1024).toFixed(1);
      const published = new Intl.DateTimeFormat("zh-CN", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(date);
      releaseLabels.forEach((label) => {
        label.textContent = `Android · ${size} MB · 发布于 ${published}`;
      });
    } catch (_) {
      // An information outage does not imply the APK is missing.
      releaseLabels.forEach((label) => {
        label.textContent = "Android · APK 直接下载 · 安装包信息暂不可用";
      });
    } finally {
      window.clearTimeout(timeout);
    }
  }
  loadRelease();

  const demos = {
    story: {
      file: "journey-story.webp",
      viewBox: "581 466 403 895",
      title: "让照片和文字一起留下来",
      description:
        "记录故事的日期与地点，选一张喜欢的封面，再写下只有你记得的细节。",
      label: "行迹故事详情界面，雪山照片与旅行文字",
      posterTitle: "行迹 故事手记",
    },
    photos: {
      file: "journey-photos.webp",
      viewBox: "572 319 432 960",
      title: "把舍不得删的瞬间都选进来",
      description:
        "批量选择旅途照片，按编号保留选择顺序；点开预览，再把喜欢的瞬间放进故事。",
      label: "行迹照片选择界面，照片网格与编号选择状态",
      posterTitle: "行迹 挑选照片",
    },
    editor: {
      file: "journey-editor.webp",
      viewBox: "65 397 426 946",
      title: "自己的故事自己来写",
      description:
        "照片、标题、日期、封面和正文集中编辑，给旅途中那一刻留下完整的上下文。",
      label: "行迹故事编辑界面，照片、封面、标题、日期与正文",
      posterTitle: "行迹 整理成篇",
    },
    expenses: {
      file: "journey-expenses.webp",
      viewBox: "574 400 423 935",
      title: "旅途的花费也有迹可循",
      description:
        "已记录的交通和美食费用自动汇总，按分类查看明细，还能回到对应的故事。",
      label: "行迹旅行费用界面，交通、美食分类及金额汇总",
      posterTitle: "行迹 旅行账本",
    },
  };
  let activeDemo = "story";
  const demoTabs = [...document.querySelectorAll("[data-demo]")];
  const demoImage = document.getElementById("demo-image");
  const demoPanel = document.getElementById("demo-detail");
  const posterDialog = document.getElementById("poster-dialog");
  const posterImage = document.getElementById("poster-image");
  const posterButton = document.getElementById("open-poster");
  document.querySelector(".demo-tabs").hidden = false;
  function selectDemo(key, focus = false) {
    activeDemo = key;
    const demo = demos[key];
    demoImage.setAttribute("viewBox", demo.viewBox);
    demoImage.setAttribute("aria-label", demo.label);
    demoImage.querySelector("image").setAttribute("href", assets + demo.file);
    document.getElementById("demo-title").textContent = demo.title;
    document.getElementById("demo-description").textContent = demo.description;
    demoPanel.setAttribute("aria-labelledby", "tab-" + key);
    demoTabs.forEach((tab) => {
      const selected = tab.dataset.demo === key;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    if (!reduceMotion.matches) {
      demoImage.classList.remove("motion-enter");
      void demoImage.getBoundingClientRect();
      demoImage.classList.add("motion-enter");
    }
  }
  demoTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectDemo(tab.dataset.demo));
    tab.addEventListener("keydown", (event) => {
      let next;
      if (event.key === "ArrowRight") next = (index + 1) % demoTabs.length;
      if (event.key === "ArrowLeft")
        next = (index - 1 + demoTabs.length) % demoTabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = demoTabs.length - 1;
      if (next !== undefined) {
        event.preventDefault();
        selectDemo(demoTabs[next].dataset.demo, true);
      }
    });
  });
  if (typeof posterDialog.showModal === "function") {
    posterButton.hidden = false;
    posterButton.addEventListener("click", () => {
      const demo = demos[activeDemo];
      posterImage.src = assets + demo.file;
      posterImage.alt = demo.posterTitle + "宣传图";
      document.getElementById("poster-title").textContent = demo.posterTitle;
      posterDialog.showModal();
      posterDialog.scrollTop = 0;
      document.body.classList.add("dialog-open");
      posterDialog.querySelector(".dialog-close").focus();
    });
    posterDialog
      .querySelector(".dialog-close")
      .addEventListener("click", () => posterDialog.close());
    posterDialog.addEventListener("click", (event) => {
      if (event.target !== posterDialog) return;
      const bounds = posterDialog.getBoundingClientRect();
      if (
        event.clientX < bounds.left ||
        event.clientX > bounds.right ||
        event.clientY < bounds.top ||
        event.clientY > bounds.bottom
      )
        posterDialog.close();
    });
    posterDialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");
      posterButton.focus({ preventScroll: true });
    });
  }

  const stops = {
    nanjing: {
      date: "11.07 · 南京",
      title: "从南京出发",
      copy: "把出发那天，也记进旅行。",
      file: "journey-photos.webp",
      viewBox: "681 1027 106 105",
      alt: "宣传素材中的飞机舷窗照片",
    },
    kunming: {
      date: "11.07 · 昆明",
      title: "在昆明住一晚",
      copy: "一碗小锅米线，是旅途的开场。",
      file: "journey-food.webp",
      viewBox: "601 701 374 252",
      alt: "昆明小锅米线照片",
    },
    shangrila: {
      date: "11.08 · 香格里拉",
      title: "到湖边走走",
      copy: "车窗外的风景，成了今天的故事。",
      file: "journey-photos.webp",
      viewBox: "573 814 105 104",
      alt: "宣传素材中的湖面照片",
    },
    deqin: {
      date: "11.10 · 德钦",
      title: "天先亮在山尖",
      copy: "从天青，到粉色，再到整座金山。",
      file: "journey-story.webp",
      viewBox: "0 160 550 650",
      alt: "日照金山照片",
    },
  };
  document.querySelectorAll("[data-stop]").forEach((button) =>
    button.addEventListener("click", () => {
      const stop = stops[button.dataset.stop];
      document
        .querySelectorAll("[data-stop]")
        .forEach((item) =>
          item.setAttribute("aria-pressed", String(item === button)),
        );
      document.getElementById("map-memory-date").textContent = stop.date;
      document.getElementById("map-memory-title").textContent = stop.title;
      document.getElementById("map-memory-copy").textContent = stop.copy;
      const photo = document.getElementById("map-photo");
      photo.setAttribute("viewBox", stop.viewBox);
      photo.setAttribute("aria-label", stop.alt);
      photo.querySelector("image").setAttribute("href", assets + stop.file);
    }),
  );
  const organizeButton = document.getElementById("organize-trigger");
  organizeButton.hidden = false;
  organizeButton.addEventListener("click", () => {
    const organized = document
      .getElementById("organize-demo")
      .classList.toggle("is-organized");
    organizeButton.setAttribute("aria-pressed", String(organized));
    organizeButton.textContent = organized ? "查看整理前" : "看看整理后的样子";
    document.getElementById("organize-state").textContent = organized
      ? "照片，成为两篇故事的开始"
      : "旅途里的零散瞬间";
  });
  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".reading-progress span");
  let scrollPending = false;
  function updateScroll() {
    const y = window.scrollY;
    header.classList.toggle("is-fixed", y > 180);
    if (y < 400) {
      document
        .querySelectorAll(".desktop-nav a[aria-current]")
        .forEach((link) => link.removeAttribute("aria-current"));
    }
    const range = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${range > 0 ? Math.max(0, Math.min(1, y / range)) : 0})`;
    scrollPending = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollPending) {
        scrollPending = true;
        window.requestAnimationFrame(updateScroll);
      }
    },
    { passive: true },
  );
  window.addEventListener("resize", updateScroll);
  updateScroll();
  // All content stays visible without animation, observers or JavaScript.
  if ("IntersectionObserver" in window) {
    const navLinks = [...document.querySelectorAll(".desktop-nav a")];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            if (link.hash === "#" + entry.target.id)
              link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-15% 0px -55% 0px", threshold: 0 },
    );
    navLinks.forEach((link) => {
      const target = document.querySelector(link.hash);
      if (target) observer.observe(target);
    });
  }
})();
