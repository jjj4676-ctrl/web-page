// ══════════════════════════════════════════════════════════
// 3단계~5단계 최종본 — main.js
// ⚠️ 아래 GITHUB_USERNAME 한 곳만 본인 GitHub 아이디로 교체 후 저장!
// ══════════════════════════════════════════════════════════

// ── 공용 상태 저장소 (State 객체): 앱의 모든 상태를 한 곳에 모은다 ──
// 공용 객체이므로 모든 블록이 참조하기 전에 — 파일 맨 위에 선언한다.
// "상태가 바뀌면 → 세터가 렌더 함수를 부른다"의 단일 통로.
const appState = {
  projects: "loading",   // "loading" | "success" | "error" | "empty"
  projectsData: [],      // 성공 시 렌더링에 쓸 저장소 목록
  theme: "light",        // "light" | "dark"
};

// ════════ 1. 햄버거 메뉴 ════════
const hamburger = document.querySelector("#hamburger");
const navMenu = document.querySelector(".nav-menu");

const toggleMenu = () => {
  navMenu.classList.toggle("active");
};

hamburger.addEventListener("click", toggleMenu);

// ════════ 2. 네비 링크: 부드러운 스크롤 + 모바일 메뉴 닫기 ════════
const navLinks = document.querySelectorAll(".nav-link");

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();                      // 기본 동작(휙! 점프) 취소
    navMenu.classList.remove("active");          // 모바일 메뉴 닫기

    const targetSection = document.querySelector(link.getAttribute("href"));
    targetSection.scrollIntoView({ behavior: "smooth" });  // 부드럽게 이동
  });
});

// ════════ 3. 스크롤 이벤트: 스크롤탑 버튼(300px) + 헤더 스타일(60px) ════════
const scrollTopBtn = document.querySelector("#scroll-top");
const header = document.querySelector(".header");

window.addEventListener("scroll", () => {
  const y = window.scrollY;                      // 현재 스크롤 위치(px)

  scrollTopBtn.classList.toggle("visible", y >= 300);   // README에 300px 명시!
  header.classList.toggle("scrolled", y >= 60);         // README에 60px 명시!
});

scrollTopBtn.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });      // 맨 위로 부드럽게
});

// ════════ 4. 다크 모드 토글 + 로컬스토리지 저장 (중앙화된 상태 연동) ════════
const themeToggle = document.querySelector("#theme-toggle");

// 테마 상태 변경 + 렌더 트리거: 화면을 바꾸려면 반드시 이 함수를 거친다
const setTheme = (theme) => {
  appState.theme = theme;                                        // 1) 상태 변경
  document.documentElement.setAttribute("data-theme", theme);    // 2) 화면 갱신
  localStorage.setItem("theme", theme);                          // 3) 영구 저장
};

const toggleTheme = () => {
  const next = appState.theme === "light" ? "dark" : "light";
  setTheme(next);
};

themeToggle.addEventListener("click", toggleTheme);

// 페이지가 열릴 때: 저장소에서 읽어 상태에 반영 (새로고침 후에도 유지되는 이유)
setTheme(localStorage.getItem("theme") ?? "light");

// ════════ 5. 스크롤 등장 애니메이션 (Intersection Observer) ════════
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");   // 등장 애니메이션 실행
        observer.unobserve(entry.target);        // 한 번만 하면 되니 관찰 해제
      }
    });
  },
  { threshold: 0.2 }                             // 20% 보이면 발동 (README에 명시!)
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ════════ 6. (보너스) Hero 타이핑 효과 ════════
const typingSpan = document.querySelector("#typing");
const phrases = ["개발자 입니다.", "기록하는 사람 입니다.", "배우는 것을 좋아합니다."];
let phraseIndex = 0;
let charIndex = 0;

const type = () => {
  const phrase = phrases[phraseIndex];
  typingSpan.textContent = phrase.slice(0, charIndex + 1);  // 0~charIndex 글자만 표시
  charIndex++;

  if (charIndex < phrase.length) {
    setTimeout(type, 100);          // 다음 글자까지 0.1초
  } else {
    setTimeout(erase, 1500);        // 문장 완성 후 1.5초 뒤 지우기
  }
};

const erase = () => {
  const phrase = phrases[phraseIndex];
  typingSpan.textContent = phrase.slice(0, charIndex - 1);
  charIndex--;

  if (charIndex > 0) {
    setTimeout(erase, 50);
  } else {
    phraseIndex = (phraseIndex + 1) % phrases.length;  // 다음 문장 (끝이면 처음으로)
    setTimeout(type, 300);
  }
};

if (typingSpan) type();   // 요소가 존재할 때만 시작 (안전장치)

// ════════ 7. 폼 유효성 검사 (4단계) ════════
const form = document.querySelector("#contact-form");

// 이메일 형식 검사용 정규표현식: "공백 아닌 문자@도메인.확장자"
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// ── 헬퍼 1: 필드에 에러 표시 (상태 → 화면) ──
const setError = (input, message) => {
  const errorEl = document.querySelector(`#error-${input.id}`); // error-name, error-email, error-message
  errorEl.textContent = message;        // 에러 문구 표시
  input.classList.add("invalid");       // 테두리 빨강 (CSS 스위치)
};

// ── 헬퍼 2: 필드의 에러 제거 ──
const clearError = (input) => {
  const errorEl = document.querySelector(`#error-${input.id}`);
  errorEl.textContent = "";             // 문구 지우기
  input.classList.remove("invalid");    // 테두리 원복
};

// ── 폼 제출 이벤트 ──
form.addEventListener("submit", (event) => {
  event.preventDefault();               // 기본 동작(페이지 새로고침) 차단

  const { name, email, message } = form.elements;   // 구조분해 할당
  let isValid = true;                               // 폼 전체의 유효성 상태

  // 이름 검사
  if (name.value.trim() === "") {
    setError(name, "이름을 입력해주세요.");
    isValid = false;
  } else {
    clearError(name);
  }

  // 이메일 검사: 빈 값과 형식 오류를 구분해서 안내
  if (email.value.trim() === "") {
    setError(email, "이메일을 입력해주세요.");
    isValid = false;
  } else if (!isValidEmail(email.value)) {
    setError(email, "올바른 이메일 형식이 아닙니다. (예: name@email.com)");
    isValid = false;
  } else {
    clearError(email);
  }

  // 메시지 검사
  if (message.value.trim() === "") {
    setError(message, "메시지를 입력해주세요.");
    isValid = false;
  } else {
    clearError(message);
  }

  // 최종 상태에 따라 다른 화면
  if (isValid) {
    // 5단계(실제 전송 연동) 전까지의 임시 성공 처리
    console.log("전송 데이터:", {
      이름: name.value,
      이메일: email.value,
      메시지: message.value,
    });
    alert("문의가 접수되었습니다. 감사합니다!");
    form.reset();                                  // 입력값 전부 비우기
  }
});

// ── 입력 중이면 에러 실시간 제거 (input 이벤트) ──
const { name: nameInput, email: emailInput, message: messageInput } = form.elements;

[nameInput, emailInput, messageInput].forEach((input) => {
  input.addEventListener("input", () => {
    clearError(input);
  });
});

// ════════ 8. GitHub API 연동 (5단계) ════════
// ⚠️⚠️⚠️ 반드시 본인 GitHub 아이디로 교체! (예: "octocat")
// 교체 전이면 API가 404를 반환 → 에러 상태 UI가 뜨는 것이 "정상 동작"이다.
const GITHUB_USERNAME = "본인아이디";

// ── 상태 변경 + 렌더 트리거 (세터): 화면을 바꾸려면 반드시 이 함수를 거친다 ──
const setProjectsState = (state, data = [], message = "") => {
  appState.projects = state;      // 1) 상태 변경
  appState.projectsData = data;
  appState.errorMessage = message;
  renderProjects();               // 2) 상태에 맞춰 재렌더링 (상태 → 렌더링의 단일 연결)
};

// ── 렌더 함수: appState.projects를 읽어 화면을 그린다 (인수로 상태를 받지 않는다) ──
const projectList = document.querySelector("#project-list");

const renderProjects = () => {
  const state = appState.projects;
  const repos = appState.projectsData;

  if (state === "loading") {
    projectList.innerHTML = `
      <div class="project-status" role="status">
        <div class="spinner"></div>
        <p>로딩 중...</p>
      </div>`;
    return;
  }

  if (state === "error") {
    projectList.innerHTML = `
      <div class="project-status">
        <p>프로젝트를 불러올 수 없습니다.</p>
        <p class="error-detail">${appState.errorMessage ?? ""}</p>
        <button id="retry-btn" class="btn btn-outline">다시 시도</button>
      </div>`;
    // 재시도 버튼이 새로 생겼으니 이벤트도 다시 연결
    document.querySelector("#retry-btn").addEventListener("click", loadProjects);
    return;
  }

  if (state === "empty") {
    projectList.innerHTML = `<p class="project-status">표시할 프로젝트가 없습니다.</p>`;
    return;
  }

  // state === "success": 배열 → HTML 카드 (map + 구조분해 + 템플릿 리터럴)
  projectList.innerHTML = repos
    .map(({ name, description, html_url, language, stargazers_count }) => `
      <article class="project-card reveal visible">
        <h3>${name}</h3>
        <p>${description ?? "설명이 없는 프로젝트입니다."}</p>
        <div class="project-meta">
          <span class="project-lang">${language ?? "—"}</span>
          <span>⭐ ${stargazers_count}</span>
        </div>
        <a href="${html_url}" target="_blank" rel="noopener" class="project-link">
          보러가기 →
        </a>
      </article>`)
    .join("");
};

// ── 데이터를 가져오는 비동기 함수 ──
const loadProjects = async () => {
  setProjectsState("loading");                  // 상태 변경 + 재렌더링이 한 번에

  try {
    const response = await fetch(
      `https://api.github.com/users/jjj4676-ctrl/repos`
    );

    // fetch는 403/404에서 에러를 던지지 않으므로 직접 검사!
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error(
          "사용자를 찾을 수 없습니다(404). main.js의 GITHUB_USERNAME이 본인 아이디인지 확인하세요."
        );
      }
      if (response.status === 403) {
        throw new Error(
          "API 사용량 초과(403). GitHub API는 시간당 60회 제한이라 1시간 뒤 다시 시도하세요."
        );
      }
      throw new Error(`API 응답 오류: ${response.status}`);
    }

    const repos = await response.json();
    const filtered = repos.filter((repo) => !repo.fork);   // fork 제외 (filter)

    if (filtered.length === 0) {
      setProjectsState("empty");
    } else {
      setProjectsState("success", filtered);
    }
  } catch (error) {
    console.error("프로젝트 로딩 실패:", error);
    setProjectsState("error", [], error.message);
  }
};

loadProjects();   // 페이지가 열리면 즉시 로딩 시작
