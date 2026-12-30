/* =========================================================
   EDUCODE AUTH + CART (prototype)
   - Front-end demonstration using localStorage.
   - One cart per username; no real payment/backend.
========================================================= */
(() => {
  "use strict";

  const USERS_KEY = "educode_users";
  const CURRENT_KEY = "educode_current_user";
  const courses = () => window.EDUCODE_COURSES || [];
  const money = value => Number(value || 0).toLocaleString("vi-VN") + "đ";
  const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const currentUser = () => read(CURRENT_KEY, null);
  const userKey = username => encodeURIComponent(String(username || "").trim().toLowerCase());
  const cartKey = username => `educode_cart_${userKey(username)}`;
  const ordersKey = username => `educode_orders_${userKey(username)}`;
  const enrolledKey = username => `educode_enrolled_${userKey(username)}`;
  let pendingCourseAction = null;

  function getCart(username = currentUser()?.username) {
    return username ? read(cartKey(username), []) : [];
  }
  function setCart(items, username = currentUser()?.username) {
    if (username) write(cartKey(username), items);
    updateHeader();
  }
  function findCourse(id) {
    return courses().find(course => course.id === id);
  }
  function addCourse(id) {
    const user = currentUser();
    if (!user) {
      pendingCourseAction = { id, action: "cart" };
      openAuth("login");
      return;
    }
    const course = findCourse(id);
    if (!course) return;
    const enrolled = read(enrolledKey(user.username), []);
    if (enrolled.includes(id)) {
      showToast("Bạn đã sở hữu khóa học này.");
      return;
    }
    const cart = getCart(user.username);
    if (cart.includes(id)) {
      showToast("Khóa học đã có trong giỏ hàng.");
      openCart();
      return;
    }
    cart.push(id);
    setCart(cart, user.username);
    showToast("Đã thêm khóa học vào giỏ hàng.");
  }

  function completePurchase(user, ids, clearFromCart = false) {
    const enrolled = read(enrolledKey(user.username), []);
    const newIds = ids.filter(id => findCourse(id) && !enrolled.includes(id));
    if (!newIds.length) {
      showToast("Bạn đã sở hữu khóa học này.");
      return false;
    }
    const total = newIds.reduce((sum, id) => sum + Number(findCourse(id)?.price || 0), 0);
    const names = newIds.map(id => findCourse(id)?.title).filter(Boolean);
    const confirmPurchase = window.confirm(`Xác nhận mua ${newIds.length} khóa học?\n${names.join("\n")}\nTổng cộng: ${money(total)}\n\nĐây là giao dịch mô phỏng, không phát sinh thanh toán thật.`);
    if (!confirmPurchase) return false;
    const orderList = read(ordersKey(user.username), []);
    orderList.push({
      id: `EC${Date.now()}`,
      date: new Date().toLocaleString("vi-VN"),
      courseIds: newIds,
      courseTitles: names,
      total
    });
    write(ordersKey(user.username), orderList);
    write(enrolledKey(user.username), [...new Set([...enrolled, ...newIds])]);
    if (clearFromCart) setCart(getCart(user.username).filter(id => !newIds.includes(id)), user.username);
    renderCart();
    refreshCoursePurchaseUI();
    showToast("Mua khóa học thành công! Bạn đã có thể xem toàn bộ bài học.");
    return true;
  }

  function purchaseCourse(id) {
    const user = currentUser();
    if (!user) {
      pendingCourseAction = { id, action: "purchase" };
      openAuth("login");
      return;
    }
    if (!findCourse(id)) return;
    if (read(enrolledKey(user.username), []).includes(id)) {
      showToast("Bạn đã sở hữu khóa học này. Hãy vào học ngay!");
      return;
    }
    const purchased = completePurchase(user, [id]);
    if (purchased && document.querySelector(".course-locked-card")) window.location.reload();
  }

  function ownsCourse(id) {
    const user = currentUser();
    return Boolean(user && read(enrolledKey(user.username), []).includes(id));
  }

  // Public API used by learning.js to enforce course access before rendering lesson content.
  window.EDUCODE_ACCOUNT = { currentUser, ownsCourse, purchaseCourse, addCourse };

  function mountHeader() {
    const header = document.querySelector(".header-inner");
    const codingHeader = document.querySelector(".coding-header-right");
    const host = header || codingHeader;
    if (!host || document.querySelector(".ec-header-tools")) return;

    const tools = document.createElement("div");
    tools.className = "ec-header-tools";
    tools.innerHTML = `
      <div class="ec-auth-actions">
        <button type="button" class="ec-header-button ec-auth-login">Đăng nhập</button>
        <button type="button" class="ec-header-button ec-auth-register">Đăng ký</button>
      </div>
      <div class="ec-cart-wrap">
        <button type="button" class="ec-header-button ec-cart-toggle" aria-expanded="false">
          <span aria-hidden="true">🛒</span><span>Giỏ hàng</span><b class="ec-cart-count">0</b>
        </button>
        <div class="ec-cart-popover" hidden>
          <div class="ec-popover-heading"><strong>Giỏ hàng</strong><button type="button" class="ec-icon-button ec-cart-close" aria-label="Đóng">×</button></div>
          <div class="ec-cart-items"></div>
          <div class="ec-cart-summary"><span>Tổng cộng</span><strong class="ec-cart-total">0đ</strong></div>
          <button type="button" class="btn btn-primary btn-block ec-checkout">Xác nhận mua khóa học</button>
          <p class="ec-cart-note">Thanh toán mô phỏng phục vụ đồ án.</p>
        </div>
      </div>
      <div class="ec-user-wrap">
        <button type="button" class="ec-header-button ec-user-toggle"><span aria-hidden="true">👤</span><span class="ec-user-label">Tài khoản</span><span>⌄</span></button>
        <div class="ec-user-menu" hidden>
          <div class="ec-user-menu__identity"></div>
          <button type="button" data-user-action="courses">Khóa học của tôi</button>
          <button type="button" data-user-action="orders">Lịch sử mua hàng</button>
          <button type="button" data-user-action="logout">Đăng xuất</button>
        </div>
      </div>`;
    host.appendChild(tools);
  }

  function mountDialogs() {
    if (document.getElementById("ec-auth-modal")) return;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div class="ec-modal-backdrop" id="ec-auth-modal" hidden>
        <section class="ec-modal" role="dialog" aria-modal="true" aria-labelledby="ec-auth-title">
          <button type="button" class="ec-modal-close" data-close-modal aria-label="Đóng">×</button>
          <div class="ec-modal-brand"><span class="brand-icon">E</span><span>EduCode</span></div>
          <h2 id="ec-auth-title">Chào mừng bạn trở lại!</h2>
          <p class="ec-modal-description">Đăng nhập để lưu giỏ hàng và quản lý khóa học đã mua.</p>
          <div class="ec-auth-tabs"><button type="button" data-auth-tab="login" class="is-active">Đăng nhập</button><button type="button" data-auth-tab="register">Đăng ký</button></div>
          <form id="ec-login-form" class="ec-auth-form">
            <label>Tên đăng nhập<input name="username" autocomplete="username" required maxlength="30" placeholder="Nhập tên đăng nhập"></label>
            <label>Mật khẩu<input name="password" type="password" autocomplete="current-password" required placeholder="Nhập mật khẩu"></label>
            <p class="ec-form-message" aria-live="polite"></p>
            <button class="btn btn-primary btn-block" type="submit">Đăng nhập</button>
          </form>
          <form id="ec-register-form" class="ec-auth-form" hidden>
            <label>Tên đăng nhập<input name="username" autocomplete="username" required minlength="3" maxlength="30" placeholder="Tạo tên đăng nhập"></label>
            <label>Mật khẩu<input name="password" type="password" autocomplete="new-password" required placeholder="Tạo mật khẩu"></label>
            <label>Nhập lại mật khẩu<input name="confirmPassword" type="password" autocomplete="new-password" required placeholder="Nhập lại mật khẩu"></label>
            <p class="ec-form-message" aria-live="polite"></p>
            <button class="btn btn-primary btn-block" type="submit">Tạo tài khoản</button>
          </form>
          <p class="ec-demo-notice">Tài khoản demo được lưu trên trình duyệt hiện tại; không dùng mật khẩu thật.</p>
        </section>
      </div>
      <div class="ec-modal-backdrop" id="ec-info-modal" hidden>
        <section class="ec-modal ec-info-modal" role="dialog" aria-modal="true" aria-labelledby="ec-info-title">
          <button type="button" class="ec-modal-close" data-close-modal aria-label="Đóng">×</button>
          <h2 id="ec-info-title"></h2><div class="ec-info-content"></div>
          <button type="button" class="btn btn-primary btn-block" data-close-modal>Đóng</button>
        </section>
      </div>
      <div class="ec-toast" role="status" aria-live="polite"></div>`;
    document.body.appendChild(wrapper);
  }

  function showToast(message) {
    const toast = document.querySelector(".ec-toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }
  function openAuth(tab = "login") {
    closePopovers();
    const modal = document.getElementById("ec-auth-modal");
    if (!modal) return;
    modal.hidden = false;
    switchAuthTab(tab);
    const field = modal.querySelector(tab === "login" ? '#ec-login-form [name="username"]' : '#ec-register-form [name="username"]');
    setTimeout(() => field?.focus(), 30);
  }
  function closeModal() {
    document.querySelectorAll(".ec-modal-backdrop").forEach(modal => modal.hidden = true);
  }
  function switchAuthTab(tab) {
    const modal = document.getElementById("ec-auth-modal");
    if (!modal) return;
    modal.querySelectorAll("[data-auth-tab]").forEach(button => button.classList.toggle("is-active", button.dataset.authTab === tab));
    modal.querySelector("#ec-login-form").hidden = tab !== "login";
    modal.querySelector("#ec-register-form").hidden = tab !== "register";
    modal.querySelector("#ec-auth-title").textContent = tab === "login" ? "Chào mừng bạn trở lại!" : "Tạo tài khoản EduCode";
    modal.querySelector(".ec-modal-description").textContent = tab === "login"
      ? "Đăng nhập để lưu giỏ hàng và quản lý khóa học đã mua."
      : "Chỉ cần tên đăng nhập và mật khẩu để bắt đầu.";
    modal.querySelectorAll(".ec-form-message").forEach(el => el.textContent = "");
  }
  function setFormMessage(form, message, success = false) {
    const el = form.querySelector(".ec-form-message");
    el.textContent = message;
    el.classList.toggle("is-success", success);
  }

  function updateHeader() {
    const user = currentUser();
    const count = getCart().length;
    document.querySelectorAll(".ec-cart-count").forEach(el => el.textContent = count);
    document.querySelectorAll(".ec-auth-actions").forEach(el => el.hidden = Boolean(user));
    document.querySelectorAll(".ec-cart-wrap,.ec-user-wrap").forEach(el => el.hidden = !user);
    document.querySelectorAll(".ec-user-label").forEach(el => el.textContent = user ? user.username : "");
    document.querySelectorAll(".ec-user-menu__identity").forEach(el => el.textContent = user ? `Xin chào, ${user.username}` : "");
    document.querySelectorAll(".ec-user-menu [data-user-action]").forEach(el => el.hidden = !user);
    document.querySelectorAll(".ec-user-toggle").forEach(el => el.setAttribute("aria-label", user ? `Tài khoản ${user.username}` : "Đăng nhập hoặc đăng ký"));
    refreshCoursePurchaseUI();
  }
  function closePopovers() {
    document.querySelectorAll(".ec-cart-popover,.ec-user-menu").forEach(el => el.hidden = true);
    document.querySelectorAll(".ec-cart-toggle,.ec-user-toggle").forEach(el => el.setAttribute("aria-expanded", "false"));
  }
  function openCart() {
    if (!currentUser()) { openAuth("login"); return; }
    closePopovers();
    const pop = document.querySelector(".ec-cart-popover");
    if (!pop) return;
    renderCart();
    pop.hidden = false;
    document.querySelector(".ec-cart-toggle")?.setAttribute("aria-expanded", "true");
  }
  function renderCart() {
    const user = currentUser();
    const container = document.querySelector(".ec-cart-items");
    if (!container) return;
    const items = getCart();
    if (!items.length) {
      container.innerHTML = `<div class="ec-cart-empty"><span>🛒</span><strong>Giỏ hàng đang trống</strong><p>Hãy khám phá các khóa học của EduCode.</p><a class="btn btn-outline btn-block" href="courses.html">Xem khóa học</a></div>`;
    } else {
      container.innerHTML = items.map(id => {
        const course = findCourse(id);
        if (!course) return "";
        return `<article class="ec-cart-item">
          <img src="../assets/images/${safe(course.image)}" alt="">
          <div class="ec-cart-item__info"><strong>${safe(course.title)}</strong><span>${money(course.price)}</span></div>
          <button type="button" class="ec-remove-item" data-remove-course="${safe(id)}" aria-label="Xóa ${safe(course.title)}">×</button>
        </article>`;
      }).join("");
    }
    const total = items.reduce((sum,id) => sum + Number(findCourse(id)?.price || 0), 0);
    const totalEl = document.querySelector(".ec-cart-total");
    if (totalEl) totalEl.textContent = money(total);
    const checkout = document.querySelector(".ec-checkout");
    if (checkout) checkout.disabled = !items.length;
    updateHeader();
  }

  function showInfo(title, html) {
    const modal = document.getElementById("ec-info-modal");
    if (!modal) return;
    modal.querySelector("#ec-info-title").textContent = title;
    modal.querySelector(".ec-info-content").innerHTML = html;
    modal.hidden = false;
  }
  function showAccountList(type) {
    const user = currentUser();
    if (!user) return;
    const ids = type === "courses" ? read(enrolledKey(user.username), []) : null;
    const orders = type === "orders" ? read(ordersKey(user.username), []) : null;
    let html = "";
    if (type === "courses") {
      html = ids.length ? `<div class="ec-account-list">${ids.map(id => {
        const course = findCourse(id);
        return course ? `<div class="ec-account-row"><strong>${safe(course.title)}</strong><a href="course_detail.html?id=${encodeURIComponent(id)}">Vào học</a></div>` : "";
      }).join("")}</div>` : `<p>Bạn chưa sở hữu khóa học nào.</p>`;
      showInfo("Khóa học của tôi", html);
    } else {
      html = orders.length ? `<div class="ec-account-list">${orders.slice().reverse().map(order => `<div class="ec-order-row"><strong>Đơn hàng #${safe(order.id)}</strong><span>${safe(order.date)}</span><b>${money(order.total)}</b><small>${order.courseTitles.map(safe).join(", ")}</small></div>`).join("")}</div>` : `<p>Bạn chưa có đơn hàng nào.</p>`;
      showInfo("Lịch sử mua hàng", html);
    }
  }
  function checkout() {
    const user = currentUser();
    if (!user) { openAuth("login"); return; }
    const ids = getCart(user.username);
    if (!ids.length) return;
    if (completePurchase(user, ids, true)) renderCart();
  }

  function onRegister(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const username = String(data.get("username") || "").trim();
    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirmPassword") || "");
    const users = read(USERS_KEY, []);
    if (username.length < 3) return setFormMessage(form, "Tên đăng nhập cần ít nhất 3 ký tự.");
    if (!password) return setFormMessage(form, "Vui lòng nhập mật khẩu.");
    if (password !== confirmPassword) return setFormMessage(form, "Mật khẩu nhập lại chưa trùng khớp.");
    if (users.some(item => item.username.toLowerCase() === username.toLowerCase())) return setFormMessage(form, "Tên đăng nhập đã tồn tại.");
    users.push({ username, password });
    write(USERS_KEY, users);
    write(CURRENT_KEY, { username });
    form.reset();
    closeModal();
    updateHeader();
    showToast(`Đăng ký thành công. Xin chào ${username}!`);
    if (pendingCourseAction) {
      const pending = pendingCourseAction;
      pendingCourseAction = null;
      if (pending.action === "purchase") purchaseCourse(pending.id);
      else addCourse(pending.id);
    }
  }
  function onLogin(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const username = String(data.get("username") || "").trim();
    const password = String(data.get("password") || "");
    const users = read(USERS_KEY, []);
    const found = users.find(item => item.username.toLowerCase() === username.toLowerCase() && item.password === password);
    if (!found) return setFormMessage(form, "Tên đăng nhập hoặc mật khẩu không chính xác.");
    write(CURRENT_KEY, { username: found.username });
    form.reset();
    closeModal();
    updateHeader();
    showToast(`Đăng nhập thành công. Xin chào ${found.username}!`);
    if (pendingCourseAction) {
      const pending = pendingCourseAction;
      pendingCourseAction = null;
      if (pending.action === "purchase") purchaseCourse(pending.id);
      else addCourse(pending.id);
    }
  }

  function refreshCoursePurchaseUI() {
    document.querySelectorAll(".course-card[data-course-id]").forEach(card => {
      const id = card.dataset.courseId;
      const owned = ownsCourse(id);
      const actions = card.querySelector(".ec-course-actions");
      if (!actions) return;
      actions.querySelectorAll(".ec-add-cart,.ec-buy-now").forEach(button => button.hidden = owned);
      let ownedButton = actions.querySelector(".ec-owned-course");
      if (owned && !ownedButton) {
        ownedButton = document.createElement("a");
        ownedButton.className = "btn ec-owned-course";
        ownedButton.href = `course_detail.html?id=${encodeURIComponent(id)}`;
        ownedButton.textContent = "Đã mua khóa học";
        actions.appendChild(ownedButton);
      } else if (!owned && ownedButton) ownedButton.remove();
    });

    document.querySelectorAll(".course-purchase").forEach(box => {
      const id = box.dataset.courseId;
      const owned = ownsCourse(id);
      box.querySelectorAll(".ec-add-cart,.ec-buy-now").forEach(button => button.hidden = owned);
      let ownedButton = box.querySelector(".ec-owned-course");
      if (owned && !ownedButton) {
        ownedButton = document.createElement("a");
        ownedButton.className = "btn ec-owned-course";
        ownedButton.href = "#curriculum";
        ownedButton.textContent = "Đã mua khóa học";
        box.appendChild(ownedButton);
      } else if (!owned && ownedButton) ownedButton.remove();
    });
  }

  function addButtonsToCourseCards() {
    document.querySelectorAll(".course-card[data-course-id]").forEach(card => {
      const id = card.dataset.courseId;
      const course = findCourse(id);
      if (!course) return;
      const body = card.querySelector(".course-card__body,.course-card-body") || card;
      const hasDiscount = course.originalPrice && course.originalPrice > course.price;
      const discount = hasDiscount ? (course.discountPercent || Math.round((1 - course.price / course.originalPrice) * 100)) : 0;
      const showcasePriceBox = body.querySelector(".course-card__price-box");
      if (showcasePriceBox) {
        showcasePriceBox.innerHTML = hasDiscount
          ? `<strong class="course-card__price-now">${money(course.price)}</strong><span class="course-card__price-old">${money(course.originalPrice)}</span>`
          : `<strong class="course-card__price-now">${money(course.price)}</strong>`;
        const badge = card.querySelector(".course-card__discount");
        if (badge && hasDiscount) badge.innerHTML = `<span>Giảm</span><strong>-${discount}%</strong>`;
      } else {
        let price = body.querySelector(".course-price,.ec-course-price");
        if (!price) {
          price = document.createElement("div");
          price.className = "ec-course-price";
          const heading = body.querySelector("h3,.course-card-title");
          if (heading) heading.insertAdjacentElement("afterend", price);
          else body.prepend(price);
        }
        price.innerHTML = hasDiscount
          ? `<span class="ec-price-row"><strong class="ec-price-now">${money(course.price)}</strong><span class="ec-price-old">${money(course.originalPrice)}</span><span class="ec-price-badge">🔥 -${discount}%</span></span>`
          : `<span class="ec-price-row"><strong class="ec-price-now">${money(course.price)}</strong></span>`;

        if (!body.querySelector(".ec-course-trust") && (course.rating || course.students || course.instructor?.name)) {
          const trust = document.createElement("div");
          trust.className = "ec-course-trust";
          const parts = [];
          if (course.rating) parts.push(`<span class="ec-trust-star">⭐ ${safe(course.rating)}/5</span>`);
          if (course.students) parts.push(`<span>👥 ${Number(course.students).toLocaleString("vi-VN")} HV</span>`);
          if (course.benefits?.practiceExercises) parts.push(`<span>📝 ${course.benefits.practiceExercises} bài tập</span>`);
          if (course.instructor?.name) parts.push(`<span>👨‍🏫 ${safe(course.instructor.name)}</span>`);
          trust.innerHTML = parts.join("");
          const meta = body.querySelector(".course-card__meta,.course-meta");
          if (meta) meta.insertAdjacentElement("beforebegin", trust);
          else price.insertAdjacentElement("afterend", trust);
        }
      }

      let actions = card.querySelector(".ec-course-actions");
      if (!actions) {
        actions = document.createElement("div");
        actions.className = "ec-course-actions";
        body.appendChild(actions);
      }
      // Reuse any pre-existing add-to-cart button, including featured cards on the home page.
      const existingAdd = card.querySelector(".ec-add-cart");
      if (existingAdd && existingAdd.parentElement !== actions) actions.appendChild(existingAdd);
      if (!actions.querySelector(".ec-add-cart")) {
        const cartButton = document.createElement("button");
        cartButton.type = "button";
        cartButton.className = "btn btn-outline ec-add-cart";
        cartButton.dataset.courseId = id;
        cartButton.textContent = "Thêm vào giỏ";
        actions.appendChild(cartButton);
      }
      if (!actions.querySelector(".ec-buy-now")) {
        const buyButton = document.createElement("button");
        buyButton.type = "button";
        buyButton.className = "btn btn-primary ec-buy-now";
        buyButton.dataset.courseId = id;
        buyButton.textContent = "Mua ngay";
        actions.insertBefore(buyButton, actions.firstChild);
      }
    });
    refreshCoursePurchaseUI();
  }

  function bindEvents() {
    document.addEventListener("click", event => {
      if (event.target.closest(".ec-auth-login")) { openAuth("login"); return; }
      if (event.target.closest(".ec-auth-register")) { openAuth("register"); return; }
      const buy = event.target.closest(".ec-buy-now");
      if (buy) { event.preventDefault(); purchaseCourse(buy.dataset.courseId); return; }
      const add = event.target.closest(".ec-add-cart");
      if (add) { event.preventDefault(); addCourse(add.dataset.courseId); return; }

      if (event.target.closest(".ec-cart-toggle")) {
        const pop = document.querySelector(".ec-cart-popover");
        if (pop?.hidden) openCart(); else closePopovers();
        return;
      }
      if (event.target.closest(".ec-cart-close")) { closePopovers(); return; }
      if (event.target.closest(".ec-user-toggle")) {
        if (!currentUser()) { openAuth("login"); return; }
        const menu = document.querySelector(".ec-user-menu");
        closePopovers();
        if (menu) menu.hidden = false;
        return;
      }
      const remove = event.target.closest("[data-remove-course]");
      if (remove) {
        const id = remove.dataset.removeCourse;
        setCart(getCart().filter(item => item !== id));
        renderCart();
        showToast("Đã xóa khóa học khỏi giỏ hàng.");
        return;
      }
      const userAction = event.target.closest("[data-user-action]");
      if (userAction) {
        const action = userAction.dataset.userAction;
        closePopovers();
        if (action === "logout") {
          localStorage.removeItem(CURRENT_KEY);
          updateHeader();
          showToast("Bạn đã đăng xuất.");
        } else showAccountList(action);
        return;
      }
      if (event.target.closest(".ec-checkout")) { checkout(); return; }
      const tab = event.target.closest("[data-auth-tab]");
      if (tab) { switchAuthTab(tab.dataset.authTab); return; }
      if (event.target.closest("[data-close-modal]")) { closeModal(); return; }
      if (event.target.classList.contains("ec-modal-backdrop")) { closeModal(); return; }
      if (!event.target.closest(".ec-cart-wrap,.ec-user-wrap")) closePopovers();
    });
    document.addEventListener("keydown", event => { if (event.key === "Escape") { closeModal(); closePopovers(); } });
    document.getElementById("ec-register-form")?.addEventListener("submit", onRegister);
    document.getElementById("ec-login-form")?.addEventListener("submit", onLogin);
  }

  document.addEventListener("DOMContentLoaded", () => {
    mountHeader();
    mountDialogs();
    addButtonsToCourseCards();
    bindEvents();
    updateHeader();
  });
})();
