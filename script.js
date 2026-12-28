
// 1. HTML 요소 가져오기
const titleInput = document.getElementById("title");
const categoryInput = document.getElementById("category");
const contentInput = document.getElementById("content");
const addBtn = document.getElementById("addBtn");
const searchInput = document.getElementById("search");
const promptList = document.getElementById("promptList");
const filterButtons = document.querySelectorAll(".filter-btn");

let selectedCategory = "all";

// 2. 저장된 데이터 불러오기
const STORAGE_KEY = "prompt-library-data";

function loadPrompts() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

let prompts = loadPrompts();

// 3. 데이터 저장하기
function savePrompts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

// 4. 프롬프트 추가하기
function addPrompt() {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();
  const category = categoryInput.value;

  if (!title || !content) {
    alert("제목과 내용을 입력해 주세요.");
    return;
  }

  const newPrompt = {
    id: crypto.randomUUID(),
    title,
    content,
    category,
    createdAt: new Date().toISOString()
  };

  prompts.push(newPrompt);

  savePrompts();
  renderPrompts();

  titleInput.value = "";
  contentInput.value = "";
  categoryInput.value = "study";

  alert("프롬프트가 저장되었습니다!");
}

// 5. 프롬프트 목록 표시하기

function renderPrompts() {
  promptList.replaceChildren();

  const keyword = searchInput.value.trim().toLowerCase();

  const filteredPrompts = prompts.filter(prompt => {
    const matchesKeyword =
      prompt.title.toLowerCase().includes(keyword) ||
      prompt.content.toLowerCase().includes(keyword);

    const matchesCategory =
      selectedCategory === "all" ||
      prompt.category === selectedCategory;

    return matchesKeyword && matchesCategory;
  });

  if (filteredPrompts.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "검색 결과가 없습니다.";
    promptList.appendChild(emptyMessage);
    return;
  }

  filteredPrompts.forEach(prompt => {
    const card = document.createElement("div");
    card.className = "prompt-card";

    const title = document.createElement("h3");
    title.textContent = prompt.title;

    const category = document.createElement("small");
    const categoryNames = {
      study: "학습",
      work: "업무",
      coding: "코딩",
      other: "기타"
    };
    category.textContent = categoryNames[prompt.category] || "기타";

    const content = document.createElement("p");
    content.textContent = prompt.content;

    const copyBtn = document.createElement("button");
    copyBtn.textContent = "복사";
    copyBtn.addEventListener("click", () => copyPrompt(prompt.content));

    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "삭제";
    deleteBtn.addEventListener("click", () => deletePrompt(prompt.id));

    card.append(title, category, content, copyBtn, deleteBtn);
    promptList.appendChild(card);
  });
}


// 6. 프롬프트 복사하기
async function copyPrompt(content) {
  try {
    await navigator.clipboard.writeText(content);
    alert("프롬프트가 복사되었습니다!");
  } catch (error) {
    alert("복사할 수 없습니다. 브라우저 권한을 확인해 주세요.");
  }
}

// 7. 프롬프트 삭제하기
function deletePrompt(id) {
  const confirmed = confirm("이 프롬프트를 삭제할까요?");

  if (!confirmed) return;

  prompts = prompts.filter(prompt => prompt.id !== id);

  savePrompts();
  renderPrompts();
}

// 8. 버튼 및 검색 이벤트 연결
addBtn.addEventListener("click", addPrompt);
searchInput.addEventListener("input", renderPrompts);

// 9. 페이지 처음 실행할 때 목록 표시
renderPrompts();

console.log("AI Prompt Library 기능이 실행되었습니다!");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;

    filterButtons.forEach(btn => {
      btn.classList.remove("active");
    });

    button.classList.add("active");

    renderPrompts();
  });
});