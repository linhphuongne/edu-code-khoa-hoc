/* =========================================================
   EDUCODE CATALOG FILTERS
   - Dùng data-* trên card để tránh phụ thuộc cấu trúc DOM sâu.
   - Mỗi trang chỉ kích hoạt bộ lọc tương ứng với phần tử tồn tại.
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const normalize = value => (value || "").toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d");

  // COURSE CATALOG
  const courseList = document.querySelector("#course-list");
  if (courseList) {
    const search = document.querySelector("#course-search");
    const sort = document.querySelector("#course-sort");
    const cards = [...courseList.querySelectorAll(".course-card")];
    const chips = [...document.querySelectorAll(".category-chips [data-category]")];
    const count = document.querySelector("#course-result-count");
    const empty = document.querySelector("#course-empty");
    const reset = document.querySelector("#course-reset");
    let category = "all";

    const render = () => {
      const query = normalize(search.value.trim());
      const levels = [...document.querySelectorAll('input[name="level"]:checked')].map(x => x.value);
      const durations = [...document.querySelectorAll('input[name="duration"]:checked')].map(x => x.value);
      let visible = 0;
      cards.forEach(card => {
        const text = normalize(card.dataset.title + " " + card.textContent);
        const hours = Number(card.dataset.hours);
        const match = (!query || text.includes(query))
          && (category === "all" || card.dataset.category === category)
          && (!levels.length || levels.includes(card.dataset.level))
          && (!durations.length || durations.some(v => v === "short" ? hours < 15 : hours >= 15));
        card.hidden = !match;
        if (match) visible++;
      });
      if (sort.value === "name" || sort.value === "duration") {
        [...cards].sort((a,b) => sort.value === "name"
          ? a.dataset.title.localeCompare(b.dataset.title, "vi")
          : Number(a.dataset.hours) - Number(b.dataset.hours)).forEach(card => courseList.appendChild(card));
      } else cards.forEach(card => courseList.appendChild(card));
      count.textContent = `${visible} khóa học`;
      empty.hidden = visible !== 0;
    };
    search.addEventListener("input", render);
    sort.addEventListener("change", render);
    document.querySelectorAll('input[name="level"],input[name="duration"]').forEach(x => x.addEventListener("change", render));
    chips.forEach(chip => chip.addEventListener("click", () => {
      category = chip.dataset.category;
      chips.forEach(x => x.classList.toggle("is-active", x === chip));
      render();
    }));
    reset.addEventListener("click", () => {
      search.value = ""; category = "all";
      document.querySelectorAll('input[name="level"],input[name="duration"]').forEach(x => x.checked = false);
      chips.forEach(x => x.classList.toggle("is-active", x.dataset.category === "all"));
      sort.value = "featured"; render();
    });
    render();
  }

  // PRACTICE LIBRARY
  const exerciseList = document.querySelector("#exercise-list");
  if (exerciseList) {
    const search = document.querySelector("#exercise-search");
    const sort = document.querySelector("#exercise-sort");
    const cards = [...exerciseList.querySelectorAll(".exercise-card")];
    const count = document.querySelector("#exercise-result-count");
    const empty = document.querySelector("#exercise-empty");
    const reset = document.querySelector("#exercise-reset");
    const render = () => {
      const query = normalize(search.value.trim());
      const topics = [...document.querySelectorAll('input[name="topic"]:checked')].map(x => x.value);
      const difficulties = [...document.querySelectorAll('input[name="difficulty"]:checked')].map(x => x.value);
      const languages = [...document.querySelectorAll('input[name="language"]:checked')].map(x => x.value);
      let visible = 0;
      cards.forEach(card => {
        const text = normalize(card.dataset.title + " " + card.textContent);
        const match = (!query || text.includes(query))
          && (!topics.length || topics.includes(card.dataset.topic))
          && (!difficulties.length || difficulties.includes(card.dataset.difficulty))
          && (!languages.length || languages.includes(card.dataset.language));
        card.hidden = !match;
        if (match) visible++;
      });
      const ordered = [...cards];
      if (sort.value === "easy") {
        const rank = {"Dễ":1,"Trung bình":2,"Khó":3};
        ordered.sort((a,b) => rank[a.dataset.difficulty] - rank[b.dataset.difficulty]);
      } else if (sort.value === "points") ordered.sort((a,b) => Number(b.dataset.points) - Number(a.dataset.points));
      ordered.forEach(card => exerciseList.appendChild(card));
      count.textContent = `${visible} bài tập`;
      empty.hidden = visible !== 0;
    };
    search.addEventListener("input", render);
    sort.addEventListener("change", render);
    document.querySelectorAll('input[name="topic"],input[name="difficulty"],input[name="language"]').forEach(x => x.addEventListener("change", render));
    reset.addEventListener("click", () => {
      search.value = ""; sort.value = "default";
      document.querySelectorAll('input[name="topic"],input[name="difficulty"],input[name="language"]').forEach(x => x.checked = false);
      render();
    });
    render();
  }
});
