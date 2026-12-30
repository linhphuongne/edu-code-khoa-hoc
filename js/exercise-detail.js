/* =========================================================
   EXERCISE DETAIL
   Chọn đề bài qua query string ?id=...; nội dung chi tiết,
   ví dụ, code minh họa và test case được khai báo tập trung tại đây.

   Lưu ý: practice.html vẫn giữ các card HTML tĩnh để trang danh sách
   hiển thị được ngay và catalog.js lọc trực tiếp qua data-*. Vì vậy,
   một số metadata ngắn (tên, độ khó, điểm, ngôn ngữ) được nhắc lại
   trong dữ liệu chi tiết để coding.html có thể mở độc lập theo ?id=.
========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  const tasks = {
    sum: {
      number:"01", title:"Tính tổng hai số", level:"Dễ", points:10, attempts:"1.250",
      topic:["Biến","Phép toán","Nhập xuất dữ liệu"], language:"Python",
      description:"Cho hai số nguyên a và b. Hãy tính tổng của hai số và in kết quả ra màn hình.",
      input:"Một dòng chứa hai số nguyên a và b (−10⁹ ≤ a, b ≤ 10⁹).",
      output:"In ra một số nguyên duy nhất là tổng của a và b.",
      exampleIn:"5 7", exampleOut:"12", explanation:"Với a = 5 và b = 7, tổng là 5 + 7 = 12.",
      tests:[["01","Trường hợp cơ bản","3 5","8"],["02","Có số âm","-4 9","5"],["03","Hai số đối nhau","12 -12","0"]],
      code:"a, b = map(int, input().split())\\nprint(a + b)"
    },
    even: {
      number:"02", title:"Kiểm tra số chẵn lẻ", level:"Dễ", points:10, attempts:"980",
      topic:["Điều kiện","Toán tử chia dư"], language:"Python",
      description:"Cho số nguyên n. Xác định n là số chẵn hay số lẻ.",
      input:"Một số nguyên n (−10⁹ ≤ n ≤ 10⁹).",
      output:'In "CHAN" nếu n là số chẵn, ngược lại in "LE".',
      exampleIn:"7", exampleOut:"LE", explanation:"7 chia 2 dư 1 nên là số lẻ.",
      tests:[["01","Số chẵn dương","8","CHAN"],["02","Số lẻ dương","7","LE"],["03","Số âm chẵn","-4","CHAN"]],
      code:'n = int(input())\\nprint("CHAN" if n % 2 == 0 else "LE")'
    },
    max3: {
      number:"03", title:"Tìm số lớn nhất trong ba số", level:"Dễ", points:15, attempts:"860",
      topic:["Điều kiện","So sánh"], language:"Python",
      description:"Cho ba số nguyên a, b, c. Hãy tìm và in ra giá trị lớn nhất.",
      input:"Một dòng chứa ba số nguyên a, b, c.",
      output:"In ra số lớn nhất trong ba số.",
      exampleIn:"4 9 2", exampleOut:"9", explanation:"Trong ba giá trị 4, 9 và 2, số lớn nhất là 9.",
      tests:[["01","Số lớn nhất ở giữa","4 9 2","9"],["02","Có hai số bằng nhau","8 8 3","8"],["03","Toàn số âm","-5 -2 -9","-2"]],
      code:"a, b, c = map(int, input().split())\\nprint(max(a, b, c))"
    },
    sum_n: {
      number:"04", title:"Tính tổng từ 1 đến N", level:"Dễ", points:15, attempts:"1.120",
      topic:["Vòng lặp","Toán học"], language:"Python",
      description:"Cho số nguyên dương N. Tính tổng các số nguyên từ 1 đến N.",
      input:"Một số nguyên dương N (1 ≤ N ≤ 10⁶).",
      output:"In ra tổng 1 + 2 + ... + N.",
      exampleIn:"5", exampleOut:"15", explanation:"1 + 2 + 3 + 4 + 5 = 15.",
      tests:[["01","N nhỏ","5","15"],["02","N bằng 1","1","1"],["03","N lớn hơn","10","55"]],
      code:"n = int(input())\\ntong = n * (n + 1) // 2\\nprint(tong)"
    },
    digit_count: {
      number:"05", title:"Đếm số chữ số", level:"Trung bình", points:20, attempts:"720",
      topic:["Vòng lặp","Chia nguyên"], language:"Python",
      description:"Cho số nguyên không âm N. Hãy đếm số lượng chữ số của N.",
      input:"Một số nguyên không âm N (0 ≤ N ≤ 10¹⁸).",
      output:"In ra số lượng chữ số của N.",
      exampleIn:"5082", exampleOut:"4", explanation:"Số 5082 gồm bốn chữ số: 5, 0, 8 và 2.",
      tests:[["01","Số có nhiều chữ số","5082","4"],["02","Số một chữ số","7","1"],["03","Trường hợp N bằng 0","0","1"]],
      code:"n = input().strip()\\nprint(len(n))"
    },
    array_max: {
      number:"06", title:"Tìm phần tử lớn nhất trong mảng", level:"Trung bình", points:25, attempts:"640",
      topic:["Mảng","Duyệt phần tử"], language:"Python",
      description:"Cho mảng gồm N số nguyên. Hãy tìm và in ra phần tử lớn nhất trong mảng.",
      input:"Dòng 1 chứa N. Dòng 2 chứa N số nguyên của mảng.",
      output:"In ra giá trị lớn nhất trong mảng.",
      exampleIn:"5\\n2 9 1 7 4", exampleOut:"9", explanation:"Giá trị lớn nhất trong dãy là 9.",
      tests:[["01","Mảng có số dương","5\\n2 9 1 7 4","9"],["02","Toàn số âm","4\\n-8 -3 -10 -5","-3"],["03","Các phần tử bằng nhau","3\\n6 6 6","6"]],
      code:"n = int(input())\\na = list(map(int, input().split()))\\nprint(max(a))"
    },
    prime: {
      number:"07", title:"Kiểm tra số nguyên tố", level:"Trung bình", points:25, attempts:"590",
      topic:["Thuật toán","Vòng lặp"], language:"Python",
      description:"Cho số nguyên N. Kiểm tra N có phải là số nguyên tố hay không.",
      input:"Một số nguyên N (0 ≤ N ≤ 10⁹).",
      output:'In "YES" nếu N là số nguyên tố, ngược lại in "NO".',
      exampleIn:"17", exampleOut:"YES", explanation:"17 chỉ có hai ước dương là 1 và 17 nên là số nguyên tố.",
      tests:[["01","Số nguyên tố","17","YES"],["02","Hợp số","21","NO"],["03","Giá trị nhỏ hơn 2","1","NO"]],
      code:"n = int(input())\\nla_nguyen_to = n >= 2\\nfor i in range(2, int(n ** 0.5) + 1):\\n    if n % i == 0:\\n        la_nguyen_to = False\\n        break\\nprint('YES' if la_nguyen_to else 'NO')"
    },
    sort: {
      number:"08", title:"Sắp xếp dãy số tăng dần", level:"Khó", points:30, attempts:"510",
      topic:["Thuật toán","Mảng","Sắp xếp"], language:"Python",
      description:"Cho dãy gồm N số nguyên. Hãy sắp xếp các phần tử theo thứ tự tăng dần.",
      input:"Dòng 1 chứa N. Dòng 2 chứa N số nguyên.",
      output:"In ra dãy số sau khi sắp xếp tăng dần, các số cách nhau bởi một dấu cách.",
      exampleIn:"5\\n4 1 7 2 3", exampleOut:"1 2 3 4 7", explanation:"Các phần tử được sắp xếp từ nhỏ đến lớn.",
      tests:[["01","Dãy chưa có thứ tự","5\\n4 1 7 2 3","1 2 3 4 7"],["02","Dãy đã tăng dần","4\\n1 2 3 4","1 2 3 4"],["03","Có số âm và trùng","5\\n3 -1 3 0 -2","-2 -1 0 3 3"]],
      code:"n = int(input())\\na = list(map(int, input().split()))\\na.sort()\\nprint(*a)"
    }
  };

  const hints = {
    sum: "Đọc hai số bằng một lần nhập, chuyển chúng sang kiểu số nguyên, sau đó dùng phép cộng và in kết quả.",
    even: "Một số nguyên chẵn khi chia cho 2 có số dư bằng 0. Hãy dùng toán tử % để kiểm tra.",
    max3: "Có thể dùng max(a, b, c) hoặc lần lượt so sánh để giữ lại giá trị lớn nhất.",
    sum_n: "Có thể dùng công thức N × (N + 1) / 2; chú ý phép chia nguyên trong Python là //.",
    digit_count: "Với số không âm, chuyển thành chuỗi rồi lấy độ dài; cần nhớ số 0 có một chữ số.",
    array_max: "Khởi tạo giá trị lớn nhất bằng phần tử đầu tiên, sau đó duyệt các phần tử còn lại.",
    prime: "Nếu N nhỏ hơn 2 thì không phải số nguyên tố. Chỉ cần thử ước đến căn bậc hai của N.",
    sort: "Sắp xếp danh sách theo thứ tự tăng dần rồi in các phần tử cách nhau bởi dấu cách."
  };
  const params = new URLSearchParams(window.location.search);
  const task = tasks[params.get("id")] || tasks.sum;
  const setText = (selector, value) => {
    const node = document.querySelector(selector);
    if (node) node.textContent = value;
  };
  const createNode = (tag, className = "", text = "") => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = text;
    return node;
  };
  setText("#coding-problem-number", `BÀI TẬP ${task.number}`);
  setText("#coding-header-title", task.title);
  setText("#problem-title", `${Number(task.number)}. ${task.title}`);
  const difficulty = document.querySelector("#problem-difficulty");
  if (difficulty) {
    difficulty.textContent = task.level;
    difficulty.className = `difficulty-badge ${task.level === "Dễ" ? "easy" : task.level === "Khó" ? "hard" : "medium"}`;
  }
  const info = document.querySelector("#problem-information");
  if (info) {
    info.replaceChildren(
      createNode("span", "", `★ ${task.points} điểm`),
      createNode("span", "", `◉ ${task.attempts} lượt làm`),
      createNode("span", "", `⌨ ${task.language}`)
    );
  }
  const sections = ["#problem-description","#problem-input","#problem-output","#problem-example","#problem-explanation"];
  const description = document.querySelector(sections[0]);
  if (description) {
    const p = description.querySelectorAll("p");
    if (p[0]) p[0].textContent = task.description;
    if (p[1]) p[1].textContent = "Đọc kỹ dữ liệu vào, dữ liệu ra và các ví dụ trước khi xây dựng lời giải.";
  }
  const input = document.querySelector(`${sections[1]} p`);
  const output = document.querySelector(`${sections[2]} p`);
  if (input) input.textContent = task.input;
  if (output) output.textContent = task.output;
  const example = document.querySelector(sections[3]);
  if (example) {
    const pre = example.querySelectorAll("pre");
    if (pre[0]) pre[0].textContent = task.exampleIn;
    if (pre[1]) pre[1].textContent = task.exampleOut;
  }
  const explanation = document.querySelector(sections[4]);
  if (explanation) {
    const p = explanation.querySelectorAll("p");
    if (p[0]) p[0].textContent = "Phân tích ví dụ:";
    if (p[1]) p[1].textContent = task.explanation;
    const formula = explanation.querySelector(".problem-formula");
    if (formula) formula.textContent = `${task.exampleIn.replace(/\n/g," ; ")}  →  ${task.exampleOut}`;
  }
  const topics = document.querySelector("#problem-topics");
  if (topics) {
    topics.replaceChildren(...task.topic.map(topic => createNode("span", "", topic)));
  }
  const editor = document.querySelector(".code-editor");
  const starterCode = task.code.replace(/\\n/g,"\n");
  if (editor) editor.value = starterCode;
  const hintBox = document.querySelector(".problem-hint > div");
  if (hintBox) hintBox.replaceChildren(createNode("p", "", hints[params.get("id")] || hints.sum));

  const languageSelect = document.querySelector("#editor-language");
  if (languageSelect) {
    const primaryLanguage = task.language.split(",")[0].trim();
    const option = [...languageSelect.options].find(x => x.value.toLowerCase() === primaryLanguage.toLowerCase() || x.textContent.toLowerCase() === primaryLanguage.toLowerCase());
    if (option) languageSelect.value = option.value;
  }
  const lineCount = document.querySelector("#editor-line-numbers");
  const updateLineNumbers = () => {
    if (!lineCount || !editor) return;
    const totalLines = editor.value.split("\n").length;
    lineCount.replaceChildren(...Array.from({length: totalLines}, (_, i) => createNode("span", "", String(i + 1))));
  };
  updateLineNumbers();
  if (editor) editor.addEventListener("input", updateLineNumbers);
  const status = document.querySelector("#editor-status");
  const setStatus = message => { if (status) status.lastChild.textContent = ` ${message}`; };
  const resetButton = document.querySelector("#editor-reset");
  if (resetButton && editor) resetButton.addEventListener("click", () => { editor.value = starterCode; updateLineNumbers(); setStatus("Đã khôi phục mã mẫu"); });
  const fullscreenButton = document.querySelector("#editor-fullscreen");
  const editorPanel = document.querySelector(".editor-panel");
  if (fullscreenButton && editorPanel) fullscreenButton.addEventListener("click", async () => {
    try { if (!document.fullscreenElement) await editorPanel.requestFullscreen(); else await document.exitFullscreen(); }
    catch { setStatus("Trình duyệt không cho phép toàn màn hình"); }
  });
  const testButton = document.querySelector("#editor-check");
  if (testButton) testButton.addEventListener("click", () => { document.querySelector('[data-output="tests"]')?.click(); setStatus("Đang hiển thị test case mẫu (chưa chạy mã)"); });
  const outputMessage = document.querySelector("#output-message");
  const outputContent = document.querySelector("#output-content");
  document.querySelectorAll(".output-tab").forEach(tab => tab.addEventListener("click", () => {
    document.querySelectorAll(".output-tab").forEach(item => item.classList.toggle("active", item === tab));
    const view = tab.dataset.output;
    if (outputContent) outputContent.hidden = view !== "tests";
    if (outputMessage) {
      outputMessage.hidden = view === "tests";
      outputMessage.textContent = view === "result" ? "Chưa có kết quả thực thi. EduCode hiện cung cấp mã mẫu và test case tham khảo, chưa tích hợp trình biên dịch." : "Chưa có lịch sử nộp bài vì phiên bản này chưa có tài khoản và hệ thống lưu bài.";
    }
  }));

  const tests = document.querySelector("#sample-test-cases");
  if (tests) {
    const heading = createNode("div", "sample-tests__heading");
    const headingText = createNode("div");
    headingText.append(
      createNode("h3", "", "Test case mẫu"),
      createNode("p", "", "Các bộ dữ liệu tham khảo cho bài tập này.")
    );
    heading.append(
      headingText,
      createNode("span", "sample-tests__count", `${task.tests.length} trường hợp`)
    );

    const testCards = task.tests.map(([number, label, inputValue, outputValue]) => {
      const card = createNode("div", "sample-test");
      const labelRow = createNode("div", "sample-test__label");
      labelRow.append(
        createNode("strong", "", `Test ${number}`),
        createNode("span", "", label)
      );

      const columns = createNode("div", "sample-test__columns");
      const inputColumn = createNode("div");
      inputColumn.append(createNode("small", "", "INPUT"), createNode("pre", "", inputValue));
      const outputColumn = createNode("div");
      outputColumn.append(createNode("small", "", "OUTPUT"), createNode("pre", "", outputValue));
      columns.append(inputColumn, outputColumn);
      card.append(labelRow, columns);
      return card;
    });

    tests.replaceChildren(
      heading,
      ...testCards,
      createNode("p", "sample-tests__note", "Test case tĩnh để minh họa dữ liệu vào/ra; chưa kết nối bộ biên dịch hoặc hệ thống chấm tự động.")
    );
  }
  document.title = `${task.title} - EduCode`;
});
