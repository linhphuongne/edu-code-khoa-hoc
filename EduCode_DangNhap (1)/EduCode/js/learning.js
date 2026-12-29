document.addEventListener("DOMContentLoaded", () => {
  const courses = window.EDUCODE_COURSES || [];
  const params = new URLSearchParams(location.search);
  const course = courses.find(item => item.id === (params.get("id") || params.get("course"))) || courses[0];
  if (!course) return;

  const allLessons = course.chapters.flatMap((chapter, ci) =>
    chapter.lessons.map((lesson, li) => ({
      ...lesson,
      chapterIndex: ci,
      lessonIndex: li,
      chapterTitle: chapter.title
    }))
  );
  const total = allLessons.length;

  const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
  const link = (id, href) => { const el = document.getElementById(id); if (el) el.href = href; };
  const fmtNum = n => Number(n || 0).toLocaleString("vi-VN");
  const fmtMoney = n => `${fmtNum(n)}đ`;
  const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const formatInline = text => String(text).split(/(`[^`]+`)/g).map(part => {
    if (part.startsWith("`") && part.endsWith("`")) return `<code>${escapeHTML(part.slice(1, -1))}</code>`;
    return escapeHTML(part)
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>");
  }).join("");
  const setInlineHTML = (id, value) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = formatInline(value || "");
  };
  const setRichText = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    const blocks = String(value || "").trim().split(/\n\s*\n/).filter(Boolean);
    el.innerHTML = blocks.map(block => {
      const lines = block.split("\n").map(line => line.trim()).filter(Boolean);
      const html = [];
      let listItems = [];
      let paraLines = [];
      const flushList = () => { if (listItems.length) { html.push(`<ul>${listItems.join("")}</ul>`); listItems = []; } };
      const flushPara = () => { if (paraLines.length) { html.push(`<p>${paraLines.join("<br>")}</p>`); paraLines = []; } };
      for (const line of lines) {
        if (line.startsWith("- ")) { flushPara(); listItems.push(`<li>${formatInline(line.slice(2))}</li>`); }
        else { flushList(); paraLines.push(formatInline(line)); }
      }
      flushPara(); flushList();
      return html.join("");
    }).join("");
  };

  // Clean outline SVG icons (CodeLearn style)
  const SVG = {
    clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>`,
    book: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    code: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
    cert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="5"/><path d="M8.5 12.5L7 22l5-3 5 3-1.5-9.5"/></svg>`,
    chat: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polyline points="8.5 12.5 11 15 16 9.5"/></svg>`,
    task: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="13" x2="14" y2="13"/></svg>`
  };

  const courseUrl = `course_detail.html?id=${encodeURIComponent(course.id)}`;
  const lessonUrl = item => `lesson_detail.html?course=${encodeURIComponent(course.id)}&lesson=${encodeURIComponent(item.id)}`;
  const account = window.EDUCODE_ACCOUNT;
  const owns = () => Boolean(account && account.ownsCourse(course.id));

  /* =========================================================
     1. COURSE DETAIL PAGE (CodeLearn-inspired layout)
  ========================================================= */
  const courseTitle = document.getElementById("course-title");
  if (courseTitle) {
    document.title = `${course.title} | EduCode`;
    const levelDisplay = course.levelLabel || course.level;
    const hasDiscount = course.originalPrice && course.originalPrice > course.price;
    const discount = hasDiscount ? (course.discountPercent || Math.round((1 - course.price / course.originalPrice) * 100)) : 0;
    const firstLesson = allLessons[0];

    setText("crumb-course", course.title);
    setText("course-category", `${course.category} · ${levelDisplay}`);
    setText("course-title", course.title);
    setText("course-description", course.description);

    const image = document.getElementById("course-illustration");
    if (image) {
      image.src = `../assets/images/${course.image}`;
      image.alt = `Minh họa ${course.title}`;
    }

    // Tags pills
    const tagsEl = document.getElementById("course-tags");
    if (tagsEl) {
      const heroTags = Array.isArray(course.tags) && course.tags.length
        ? course.tags
        : [course.id, course.level.toLowerCase()];
      tagsEl.innerHTML = heroTags.map(t => `<span class="cl-tag-pill">${escapeHTML(t)}</span>`).join("");
    }

    // Price & Discount row inside Hero
    const pricingEl = document.getElementById("course-hero-pricing");
    if (pricingEl) {
      pricingEl.innerHTML = hasDiscount
        ? `<strong class="cl-price-now">${fmtMoney(course.price)}</strong><span class="cl-price-old">${fmtMoney(course.originalPrice)}</span><span class="cl-price-discount">-${discount}%</span>`
        : `<strong class="cl-price-now">${fmtMoney(course.price)}</strong>`;
    }

    // Hero CTA buttons (compatible with auth_cart.js .course-purchase / .ec-buy-now / .ec-add-cart)
    const ctaEl = document.getElementById("course-hero-cta");
    if (ctaEl) {
      ctaEl.dataset.courseId = course.id;
      const previewHref = firstLesson ? lessonUrl(firstLesson) : "#sec-syllabus";
      ctaEl.innerHTML = `
        <a class="btn cl-btn-try" href="${previewHref}">Học thử</a>
        <button type="button" class="btn cl-btn-buy ec-buy-now" data-course-id="${course.id}">Mua ngay</button>
        <button type="button" class="btn cl-btn-cart ec-add-cart" data-course-id="${course.id}">Thêm vào giỏ</button>`;
    }

    // Hero Metadata Badges
    const badgesEl = document.getElementById("course-hero-badges");
    if (badgesEl) {
      const badges = [
        `${SVG.clock}<span>${course.hours} giờ</span>`,
        `${SVG.book}<span>${total} bài giảng</span>`,
        course.benefits?.practiceExercises ? `${SVG.code}<span>${course.benefits.practiceExercises} bài tập</span>` : "",
        course.students ? `${SVG.users}<span>${fmtNum(course.students)} học viên</span>` : "",
        `${SVG.cert}<span>Chứng chỉ</span>`
      ].filter(Boolean);
      badgesEl.innerHTML = badges.map(b => `<span class="cl-meta-badge">${b}</span>`).join("");
    }

    // Hero Author & Rating summary bar
    const authorBar = document.getElementById("course-hero-author");
    if (authorBar) {
      const gvName = course.instructor?.name || "Đội ngũ EduCode";
      authorBar.innerHTML = `
        <span>Giảng viên: <strong>${escapeHTML(gvName)}</strong></span>
        <span class="cl-dot">•</span>
        <span>Cập nhật: <strong>${escapeHTML(course.updatedAt || "12/2026")}</strong></span>
        <span class="cl-dot">•</span>
        <span class="cl-hero-stars">★★★★★ <strong>${escapeHTML(course.rating || "4.9")}</strong> <small>(${fmtNum(course.ratingCount || 200)} đánh giá)</small></span>`;
    }

    // Section 1: 4 Benefit Cards (#EDF2FE)
    const benefitsGrid = document.getElementById("course-benefits-grid");
    if (benefitsGrid) {
      const exCount = course.benefits?.practiceExercises || 25;
      const projCount = course.benefits?.miniProjects || 3;
      const benefitCards = [
        { icon: SVG.cert, text: "Nhận chứng chỉ khi hoàn thành từ 80% khóa học" },
        { icon: SVG.code, text: `${exCount} bài tập thực hành & ${projCount} mini-project ứng dụng` },
        { icon: SVG.clock, text: "Truy cập linh hoạt trọn đời, học mọi lúc mọi nơi" },
        { icon: SVG.chat, text: course.benefits?.qaSupport || "Hỗ trợ hỏi đáp cùng Mentor trong 24 giờ" }
      ];
      benefitsGrid.innerHTML = benefitCards.map(item => `
        <div class="cl-benefit-card">
          <div class="cl-benefit-card__icon">${item.icon}</div>
          <p>${escapeHTML(item.text)}</p>
        </div>`).join("");
    }

    // Editorial Intro Article
    const editorialEl = document.getElementById("course-editorial");
    if (editorialEl && course.introArticle) {
      const art = course.introArticle;
      const reasonsHTML = (art.reasons || []).map(r => `
        <div class="cl-editorial__reason">
          <h4>${escapeHTML(r.title)}</h4>
          <p>${escapeHTML(r.text)}</p>
          ${Array.isArray(r.bullets) && r.bullets.length ? `<ul>${r.bullets.map(b => `<li>${escapeHTML(b)}</li>`).join("")}</ul>` : ""}
        </div>`).join("");
      editorialEl.innerHTML = `
        <h3 class="cl-editorial__headline">${escapeHTML(art.headline)}</h3>
        <p class="cl-editorial__lead">${escapeHTML(art.lead)}</p>
        ${art.subHeading ? `<h3 class="cl-editorial__subhead">${escapeHTML(art.subHeading)}</h3>` : ""}
        ${reasonsHTML}`;
    }

    // Bạn sẽ học được gì
    const outcomes = document.getElementById("course-outcomes");
    if (outcomes) {
      outcomes.innerHTML = course.outcomes.map(x => `
        <li><span class="cl-check-icon">${SVG.check}</span><span>${formatInline(x)}</span></li>`).join("");
    }

    // Yêu cầu đầu vào
    const prereqEl = document.getElementById("course-prerequisites");
    if (prereqEl && Array.isArray(course.prerequisites) && course.prerequisites.length) {
      prereqEl.innerHTML = `<strong>Yêu cầu đầu vào (${escapeHTML(levelDisplay)}):</strong><ul>${course.prerequisites.map(p => `<li>${formatInline(p)}</li>`).join("")}</ul>`;
    }

    // Kĩ năng bạn sẽ học được
    const skillsEl = document.getElementById("course-skills");
    if (skillsEl) {
      const skills = Array.isArray(course.skills) && course.skills.length
        ? course.skills
        : [...new Set(allLessons.flatMap(l => l.tags))].slice(0, 6);
      skillsEl.innerHTML = skills.map(s => `<span class="cl-skill-pill">${escapeHTML(s)}</span>`).join("");
    }

    // Section 2: Giáo trình (CodeLearn 2-column Part Tabs + Chapter Browser)
    const totalMinutes = allLessons.reduce((sum, l) => sum + Number(l.minutes || 0), 0);
    setText("lesson-count", `${course.chapters.length} Phần • ${total} bài giảng • ${course.hours} giờ tổng thời lượng (${totalMinutes} phút học liệu)`);

    const partsNav = document.getElementById("syllabus-parts-nav");
    const partsContent = document.getElementById("syllabus-parts-content");
    const toggleAllBtn = document.getElementById("syllabus-toggle-all");
    let activePart = 0;
    let expandAllParts = false;

    const renderPartPanel = (chapter, ci) => {
      const chapMinutes = chapter.lessons.reduce((s, l) => s + Number(l.minutes || 0), 0);
      const userOwns = owns();
      const rows = chapter.lessons.map((lesson, li) => {
        const isFirstOfCourse = ci === 0 && li === 0;
        const canOpen = userOwns || isFirstOfCourse;
        const badgeLabel = userOwns ? "Vào học" : (isFirstOfCourse ? "Xem trước" : "");
        const rowInner = `
          <span class="cl-act-icon cl-act-icon--read">${SVG.book}</span>
          <span class="cl-lesson-info">
            <strong>${ci + 1}.${li + 1} ${escapeHTML(lesson.title)}</strong>
            <small>${lesson.minutes} phút · ${escapeHTML(lesson.tags.slice(0, 2).join(" · "))}</small>
          </span>
          ${badgeLabel ? `<span class="cl-preview-tag">${badgeLabel}</span>` : ""}`;
        return canOpen
          ? `<a class="cl-lesson-row is-preview" href="${lessonUrl(lesson)}">${rowInner}</a>`
          : `<a class="cl-lesson-row is-locked" href="${lessonUrl(lesson)}">${rowInner}</a>`;
      }).join("");

      return `
        <div class="cl-part-block">
          <div class="cl-part-header">
            <h3>Phần ${ci + 1}: ${escapeHTML(chapter.title)}</h3>
            <div class="cl-part-counts">
              <span><i class="cl-sq cl-sq--read">${SVG.book}</i> ${chapter.lessons.length} bài đọc</span>
              <span><i class="cl-sq cl-sq--code">${SVG.code}</i> ${chapter.lessons.length} ví dụ lập trình</span>
              <span><i class="cl-sq cl-sq--task">${SVG.task}</i> ${chapter.lessons.length} nhiệm vụ vận dụng</span>
            </div>
          </div>
          <details class="cl-chapter-acc" open>
            <summary>
              <span class="cl-acc-chevron" aria-hidden="true">⌄</span>
              <div>
                <strong>Chương ${ci + 1}: ${escapeHTML(chapter.title)}</strong>
                <small>${chapter.lessons.length} bài học lý thuyết &amp; thực hành • ${chapMinutes} phút</small>
              </div>
            </summary>
            <div class="cl-lesson-list">${rows}</div>
          </details>
        </div>`;
    };

    const renderSyllabus = () => {
      if (!partsNav || !partsContent) return;
      partsNav.innerHTML = course.chapters.map((ch, ci) => `
        <button type="button" class="cl-part-tab ${!expandAllParts && ci === activePart ? "is-active" : ""}" data-part="${ci}" role="tab" aria-selected="${!expandAllParts && ci === activePart}">
          Phần ${ci + 1}
        </button>`).join("");

      if (expandAllParts) {
        partsContent.innerHTML = course.chapters.map((ch, ci) => renderPartPanel(ch, ci)).join("");
      } else {
        partsContent.innerHTML = renderPartPanel(course.chapters[activePart], activePart);
      }
      if (toggleAllBtn) {
        toggleAllBtn.textContent = expandAllParts ? "Thu gọn theo từng phần" : "Mở rộng tất cả các phần";
      }
    };

    partsNav?.addEventListener("click", event => {
      const btn = event.target.closest("[data-part]");
      if (!btn) return;
      expandAllParts = false;
      activePart = Number(btn.dataset.part);
      renderSyllabus();
    });

    toggleAllBtn?.addEventListener("click", () => {
      expandAllParts = !expandAllParts;
      renderSyllabus();
    });

    renderSyllabus();

    // Section 3: Roadmap & Instructor
    const roadmapEl = document.getElementById("course-roadmap");
    if (roadmapEl && Array.isArray(course.roadmap) && course.roadmap.length) {
      roadmapEl.innerHTML = course.roadmap.map((step, idx) => `
        <div class="roadmap-step">
          <div class="roadmap-step__badge">${String(idx + 1).padStart(2, "0")}</div>
          <div class="roadmap-step__body">
            <div class="roadmap-step__head">
              <strong>${escapeHTML(step.stage)}: ${escapeHTML(step.title)}</strong>
              <span>${escapeHTML(step.duration)}</span>
            </div>
            <p>${formatInline(step.goal)}</p>
            <div class="roadmap-step__deliverable"><b>Kết quả đạt được:</b> ${formatInline(step.deliverable)}</div>
          </div>
        </div>`).join("");
    }

    const instructorEl = document.getElementById("course-instructor");
    if (instructorEl && course.instructor) {
      const gv = course.instructor;
      const accent = /^#[0-9a-fA-F]{3,8}$/.test(gv.accent || "") ? gv.accent : "#2563eb";
      instructorEl.innerHTML = `
        <div class="instructor-avatar" style="background:${accent}">${escapeHTML(gv.initials || "GV")}</div>
        <div class="instructor-info">
          <h3>${escapeHTML(gv.name)}</h3>
          <p class="instructor-role">${escapeHTML(gv.role)}</p>
          <div class="instructor-meta"><span>${escapeHTML(gv.experience)}</span><span>•</span><span>${escapeHTML(gv.organization)}</span></div>
          <p class="instructor-bio">${escapeHTML(gv.bio)}</p>
        </div>`;
    }

    // Section 4: Reviews
    const reviewsEl = document.getElementById("course-reviews");
    if (reviewsEl) {
      const list = Array.isArray(course.reviews) ? course.reviews : [];
      reviewsEl.innerHTML = `
        <div class="cl-review-score">
          <strong>${escapeHTML(course.rating || "4.9")}</strong>
          <div class="cl-review-stars">★★★★★</div>
          <span>${fmtNum(course.ratingCount || 200)} đánh giá</span>
        </div>
        <div class="cl-review-list">
          ${list.map(r => `
            <article class="cl-review-item">
              <div class="cl-review-head">
                <strong>${escapeHTML(r.author)}</strong>
                <span class="cl-review-stars-sm">${"★".repeat(r.rating || 5)}</span>
                <small>${escapeHTML(r.date)}</small>
              </div>
              <p>${escapeHTML(r.comment)}</p>
            </article>`).join("")}
        </div>`;
    }

    // Section 5: Certificate preview text
    setText("cert-course-name", course.title);
    setText("cert-instructor-name", course.instructor?.name || "Giảng viên EduCode");

    // Sticky Tab Bar navigation (?tab=introduce | syllabus | roadmap | reviews | certificate)
    const tabBar = document.getElementById("course-tabs");
    const tabMap = {
      introduce: "sec-introduce",
      syllabus: "sec-syllabus",
      roadmap: "sec-roadmap",
      reviews: "sec-reviews",
      certificate: "sec-certificate"
    };
    const activateTab = (tabKey, shouldScroll = true) => {
      if (!tabMap[tabKey]) return;
      tabBar?.querySelectorAll(".cl-tab").forEach(btn => btn.classList.toggle("is-active", btn.dataset.tab === tabKey));
      const target = document.getElementById(tabMap[tabKey]);
      if (shouldScroll && target) {
        const offset = 136;
        const y = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
      }
      const nextUrl = new URL(location.href);
      nextUrl.searchParams.set("id", course.id);
      nextUrl.searchParams.set("tab", tabKey);
      history.replaceState(null, "", nextUrl.toString());
    };

    tabBar?.addEventListener("click", event => {
      const btn = event.target.closest(".cl-tab");
      if (!btn) return;
      activateTab(btn.dataset.tab, true);
    });

    const initialTab = params.get("tab");
    if (initialTab && tabMap[initialTab]) {
      activateTab(initialTab, initialTab !== "introduce");
    }

    return;
  }

  /* =========================================================
     2. LESSON DETAIL PAGE (Hỗ trợ học thử miễn phí bài 01)
  ========================================================= */
  const lessonId = params.get("lesson");
  const rawIndex = allLessons.findIndex(x => x.id === lessonId);
  const lessonIndex = rawIndex >= 0 ? rawIndex : 0;
  const isFreePreview = lessonIndex === 0;
  const userOwnsCourse = owns();
  const hasAccess = userOwnsCourse || isFreePreview;

  if (!hasAccess) {
    const main = document.querySelector(".learning-page .container");
    if (main) {
      main.innerHTML = `
        <nav class="breadcrumb"><a href="index.html">Trang chủ</a><span>/</span><a href="courses.html">Khóa học</a><span>/</span><a href="course_detail.html?id=${encodeURIComponent(course.id)}">${escapeHTML(course.title)}</a><span>/</span><span>Bài học</span></nav>
        <section class="course-locked-card">
          <div class="course-locked-icon">🔒</div>
          <span class="eyebrow">NỘI DUNG ĐANG KHÓA</span>
          <h1>Bạn chưa sở hữu khóa học này</h1>
          <p>Bạn có thể xem trước miễn phí Bài 01 và toàn bộ mục lục khóa học. Để mở khóa đầy đủ ${total} bài học, ví dụ và bài tập vận dụng, hãy đăng ký khóa học này.</p>
          <div class="course-locked-actions">
            <a class="btn btn-outline" href="${lessonUrl(allLessons[0])}">Học thử Bài 01 miễn phí</a>
            <button type="button" class="btn btn-primary ec-buy-now" data-course-id="${course.id}">Mua khóa học – ${fmtMoney(course.price)}</button>
          </div>
          <p class="course-locked-note">Nếu bạn đã mua khóa học bằng tài khoản khác, hãy đăng nhập đúng tài khoản đã mua.</p>
        </section>`;
    }
    return;
  }

  const current = allLessons[lessonIndex];
  document.title = `${current.title} | EduCode`;

  const previewBanner = document.getElementById("lesson-preview-banner");
  if (previewBanner && isFreePreview && !userOwnsCourse) {
    previewBanner.hidden = false;
    previewBanner.innerHTML = `
      <span>Bạn đang xem trước miễn phí <strong>Bài 01</strong> của khóa học <strong>${escapeHTML(course.title)}</strong>.</span>
      <button type="button" class="btn btn-primary ec-buy-now" data-course-id="${course.id}">Mua khóa học – ${fmtMoney(course.price)}</button>`;
  }

  setText("crumb-course", course.title);
  setText("lesson-course-link", course.title);
  link("lesson-course-link", courseUrl);
  setText("lesson-position", `${current.chapterTitle.toUpperCase()} · BÀI ${current.lessonIndex + 1}`);
  setText("lesson-title", current.title);
  setText("lesson-crumb", current.title);
  setInlineHTML("lesson-summary", current.summary);
  setText("lesson-meta", `${current.minutes} phút · ${course.levelLabel || course.level} · ${course.title}`);

  const visual = document.getElementById("lesson-visual-image");
  if (visual) {
    visual.src = `../assets/images/lesson_${course.id}_${current.chapterIndex + 1}.svg`;
    visual.alt = `Sơ đồ minh họa khóa học ${course.title}`;
  }

  const concept = document.getElementById("concept-illustration");
  if (concept && Array.isArray(current.steps) && current.steps.length) {
    concept.innerHTML = current.steps.map(step => `<div class="concept-node">${escapeHTML(step)}</div>`).join("<span>→</span>");
  }

  setRichText("lesson-theory", current.theory);
  setRichText("lesson-analysis", current.analysis || `Đọc ví dụ theo thứ tự thực thi: xác định dữ liệu được đưa vào, theo dõi các biến hoặc cấu trúc được sử dụng, sau đó đối chiếu kết quả với yêu cầu. Với nội dung này, trọng tâm là ${current.title.toLowerCase()}.`);
  setInlineHTML("lesson-takeaway", current.takeaway);
  setRichText("lesson-practice", current.practice);
  setText("lesson-code", current.code);
  setText("code-language", course.id === "web" ? "HTML / CSS" : course.id === "database" ? "SQL" : course.id === "ai" ? "Python / giả mã" : course.id === "javascript" ? "JavaScript" : course.id === "java" ? "Java" : course.id === "cpp" || course.id === "algorithm" ? "C++" : "Python");

  const tags = document.getElementById("lesson-tags");
  if (tags) tags.innerHTML = current.tags.map(t => `<span class="tag">${escapeHTML(t)}</span>`).join("");

  setText("sidebar-course-title", course.title);
  const outline = document.getElementById("lesson-outline");
  if (outline) {
    outline.innerHTML = course.chapters.map((chapter, ci) => `
      <div class="outline-chapter">
        <strong>Phần ${ci + 1}. ${escapeHTML(chapter.title)}</strong>
        ${chapter.lessons.map((lesson, li) => {
          const isPrev = ci === 0 && li === 0 && !userOwnsCourse;
          return `<a class="${lesson.id === current.id ? "is-current" : ""}" href="${lessonUrl(lesson)}">${escapeHTML(lesson.title)}${isPrev ? ' <small class="outline-free">(Học thử)</small>' : ""}</a>`;
        }).join("")}
      </div>`).join("");
  }

  link("back-course", courseUrl);
  if (lessonIndex > 0) link("previous-lesson", lessonUrl(allLessons[lessonIndex - 1]));
  else {
    const prev = document.getElementById("previous-lesson");
    if (prev) { prev.href = courseUrl; prev.textContent = "← Mục lục"; }
  }
  if (lessonIndex < allLessons.length - 1) link("next-lesson", lessonUrl(allLessons[lessonIndex + 1]));
  else {
    const next = document.getElementById("next-lesson");
    if (next) { next.href = courseUrl; next.textContent = "Hoàn thành khóa học ✓"; }
  }

  const copy = document.getElementById("copy-code");
  if (copy) copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      copy.textContent = "Đã sao chép ✓";
      setTimeout(() => { copy.textContent = "Sao chép mã"; }, 2000);
    } catch {
      copy.textContent = "Không thể sao chép";
    }
  });
});
