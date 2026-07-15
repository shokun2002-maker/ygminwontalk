// ==========================================
// GLOBALS & STATE MANAGEMENT
// ==========================================
let complaints = [];
let selectedComplaintId = null; // For tracking result view
let activeAdminCompId = null;  // For admin editor panel
let attachedImageBase64 = null; // Storing currently uploaded image

// Mock Coordinates for Yeonggwang regions (x, y on 300x300 canvas) for simulation
const regionPins = {
  "홍농읍": { x: 120, y: 45 },
  "법성면": { x: 85, y: 90 },
  "백수읍": { x: 50, y: 150 },
  "영광읍": { x: 145, y: 145 },
  "대마면": { x: 190, y: 60 },
  "묘량면": { x: 235, y: 150 },
  "불갑면": { x: 230, y: 215 },
  "군서면": { x: 100, y: 200 },
  "군남면": { x: 160, y: 210 },
  "염산면": { x: 80, y: 245 }
};

// Default Admin logs data structure in memory (persisted in LocalStorage)
let notificationLogs = [];

// ==========================================
// CORE INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initData();
  setupEventListeners();
  updateDashboard();
  renderRecentFeed();
  
  // Set default timestamp values in UI
  logConsole("시스템 초기화 완료. 로컬 데이터베이스 로드 성공.", "system");
});

// Setup Initial LocalStorage Data if empty
function initData() {
  const storedComplaints = localStorage.getItem("yg_complaints");
  const storedLogs = localStorage.getItem("yg_logs");

  if (storedComplaints) {
    complaints = JSON.parse(storedComplaints);
  } else {
    // Generate high quality realistic seed data
    complaints = [
      {
        id: "YG-2026-1001",
        title: "백수해안도로 난간 파손으로 안전사고 위험",
        content: "백수해안도로 제2전망대 데크 산책로의 나무 난간이 심하게 흔들리고 고정 핀이 빠져 있습니다. 주말에 많은 관광객이 방문하는 만큼 추락 위험이 크니 빠른 수리 요청드립니다.",
        category: "시설물 안전",
        township: "백수읍",
        addrDetail: "백수해안도로 제2전망대 데크 산책로 구간",
        status: "완료",
        createdAt: "2026-07-13 09:30",
        reporterName: "김영광",
        reporterPhone: "010-9999-1234",
        password: "1234",
        smsNotify: true,
        image: null,
        assignedDept: "영광군 안전재난과",
        officerName: "홍길동 팀장",
        adminAnswer: "민원인님 안녕하십니까. 안전재난과입니다. 신고해주신 백수해안도로 제2전망대 데크 난간 파손 부위에 대해 확인 직후 안전 펜스를 설치하였으며, 7월 14일 난간 기초대 보강 및 고정 볼트 교체 작업을 완료하였습니다. 군정에 관심을 가져주셔서 대단히 감사합니다.",
        answerDate: "2026-07-14 16:45",
        satisfactionRating: 5,
        satisfactionComment: "접수한 지 이틀 만에 신속하게 수리해 주셔서 안심하고 걸을 수 있겠네요. 최고입니다!"
      },
      {
        id: "YG-2026-1002",
        title: "법성포 굴비골목 입구 무단 쓰레기 방치 단속 요청",
        content: "굴비 상가 주차장 입구 건너편 모퉁이에 밤마다 누군가 불법으로 음식물 쓰레기와 스티로폼 상자를 대량 투기하여 주변 악취가 심각합니다. 단속 카메라 조치나 계도 표지판 설치를 건의합니다.",
        category: "쓰레기/환경",
        township: "법성면",
        addrDetail: "법성포 굴비골목 상가 주차장 입구 맞은편 모퉁이",
        status: "처리중",
        createdAt: "2026-07-15 08:15",
        reporterName: "이해안",
        reporterPhone: "010-8888-5678",
        password: "5678",
        smsNotify: true,
        image: null,
        assignedDept: "영광군 환경위생과",
        officerName: "최위생 주무관",
        adminAnswer: "안녕하십니까, 환경위생과입니다. 해당 구역의 고질적인 무단 투기 사안을 파악하였으며 현장 순찰을 강화하였습니다. 이번 주 중 무단투기 경고 입간판을 설치하고, 인근 카메라 배치를 재조정해 집중 단속할 계획입니다. 조속히 쾌적한 환경을 만들겠습니다.",
        answerDate: "2026-07-15 14:00",
        satisfactionRating: null,
        satisfactionComment: ""
      },
      {
        id: "YG-2026-1003",
        title: "영광읍 중앙로 농협 앞 가로등 오작동",
        content: "가로등이 어제 밤부터 미친 듯이 점멸을 반복하고 있습니다. 운전자들의 시야를 분산시키고 밤길이 매우 불안하오니 신속하게 전구를 교체해주거나 누전 상태 확인을 해주시길 바랍니다.",
        category: "가로등/조명",
        township: "영광읍",
        addrDetail: "영광농협 중앙지점 인도 앞 가로등",
        status: "접수",
        createdAt: "2026-07-15 19:40",
        reporterName: "박민원",
        reporterPhone: "010-7777-9012",
        password: "9012",
        smsNotify: true,
        image: null,
        assignedDept: "",
        officerName: "",
        adminAnswer: "",
        answerDate: "",
        satisfactionRating: null,
        satisfactionComment: ""
      }
    ];
    saveComplaints();
  }

  if (storedLogs) {
    notificationLogs = JSON.parse(storedLogs);
  } else {
    notificationLogs = [
      { time: "2026-07-14 16:45:10", phone: "010-9999-1234", type: "SMS", content: "[영광군 생활민원] 김영광님의 '난간 파손' 민원이 '해결 완료'되었습니다. 답변: 난간 보수 완료." },
      { time: "2026-07-15 14:00:25", phone: "010-8888-5678", type: "SMS", content: "[영광군 생활민원] 이해안님의 '쓰레기 방치' 민원이 '처리중' 단계로 변경되었습니다. 담당: 최위생 주무관" }
    ];
    saveLogs();
  }

  // Draw logs in console initially
  notificationLogs.forEach(log => {
    logConsole(`[${log.time}] [${log.type}] ${log.phone} ➔ ${log.content}`, "sms");
  });
}

function saveComplaints() {
  localStorage.setItem("yg_complaints", JSON.stringify(complaints));
}

function saveLogs() {
  localStorage.setItem("yg_logs", JSON.stringify(notificationLogs));
}

// Helper: Current Date Formatter (YYYY-MM-DD HH:MM)
function getFormattedDate(dateObj = new Date()) {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const min = String(dateObj.getMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

// ==========================================
// NAVIGATION & INTERACTION LOGIC
// ==========================================
function setupEventListeners() {
  // Navigation tabs
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const tabName = btn.getAttribute("data-tab");
      switchTab(tabName);
    });
  });

  // Map Region clicks
  document.querySelectorAll(".map-region").forEach(region => {
    region.addEventListener("click", (e) => {
      // Remove active classes
      document.querySelectorAll(".map-region").forEach(r => r.classList.remove("active"));
      
      // Set active
      region.classList.add("active");
      const name = region.getAttribute("data-name");
      
      // Update form input
      document.getElementById("comp-township").value = name;

      // Position Pin
      const pinCoords = regionPins[name];
      const pin = document.getElementById("map-pin");
      if (pinCoords) {
        pin.style.left = `${pinCoords.x}px`;
        pin.style.top = `${pinCoords.y}px`;
        pin.classList.remove("hidden");
      }
    });
  });

  // Drag and Drop Files
  const dropzone = document.getElementById("file-dropzone");
  const fileInput = document.getElementById("file-input");

  dropzone.addEventListener("click", () => fileInput.click());

  dropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });

  dropzone.addEventListener("dragleave", () => {
    dropzone.classList.remove("dragover");
  });

  dropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
    if (e.dataTransfer.files.length > 0) {
      handleAttachedFile(e.dataTransfer.files[0]);
    }
  });

  fileInput.addEventListener("change", (e) => {
    if (fileInput.files.length > 0) {
      handleAttachedFile(fileInput.files[0]);
    }
  });

  // Star Rating Interaction
  const starContainer = document.querySelector(".star-rating-box");
  if (starContainer) {
    const stars = starContainer.querySelectorAll(".star-btn");
    stars.forEach(star => {
      star.addEventListener("click", () => {
        const rating = parseInt(star.getAttribute("data-val"));
        starContainer.setAttribute("data-rating", rating);
        
        stars.forEach((s, idx) => {
          if (idx < rating) {
            s.classList.add("highlighted");
          } else {
            s.classList.remove("highlighted");
          }
        });
      });
    });
  }
}

// Tab Switching
function switchTab(tabId) {
  // Hide all sections
  document.querySelectorAll(".tab-pane").forEach(pane => {
    pane.classList.remove("active");
  });
  
  // Show target
  const targetPane = document.getElementById(`tab-${tabId}`);
  if (targetPane) {
    targetPane.classList.add("active");
  }

  // Update navbar links
  document.querySelectorAll(".nav-btn").forEach(btn => {
    if (btn.getAttribute("data-tab") === tabId) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Special triggers per tab
  if (tabId === 'dashboard') {
    updateDashboard();
    renderRecentFeed();
  } else if (tabId === 'admin') {
    // Check if already authenticated
    const authState = sessionStorage.getItem("yg_admin_auth");
    if (authState === "true") {
      document.getElementById("admin-auth-gate").classList.add("hidden");
      document.getElementById("admin-dashboard-panel").classList.remove("hidden");
      renderAdminComplaintsList();
    } else {
      document.getElementById("admin-auth-gate").classList.remove("hidden");
      document.getElementById("admin-dashboard-panel").classList.add("hidden");
    }
  }
}

// GPS Location Mocking
function simulateGPS(event) {
  event.preventDefault();
  
  // Pick random township and detail address
  const townships = Object.keys(regionPins);
  const randomTown = townships[Math.floor(Math.random() * townships.length)];
  
  const mockAddresses = {
    "홍농읍": "계마항 등대 낚시구역 진입로",
    "법성면": "법성포 단오제 전수교육관 부근 사거리",
    "백수읍": "백수해안도로 등대 전망대 데크 주차장",
    "영광읍": "영광군청 종합민원실 입구 보도블럭",
    "대마면": "대마 산단 3로 공장단지 삼거리",
    "묘량면": "묘량중앙교 인근 농로 진입 구역",
    "불갑면": "불갑사 관광지 상가 주차장 가로등",
    "군서면": "군서면사무소 체육공원 입구 야외 운동기구 앞",
    "군남면": "지석리 농기계 보관창고 뒷골목 쓰레기장",
    "염산면": "설도 젓갈타운 수산시장 뒤 방파제 계단"
  };

  document.getElementById("comp-township").value = randomTown;
  document.getElementById("comp-addr-detail").value = mockAddresses[randomTown];

  // Update Map Highlight
  document.querySelectorAll(".map-region").forEach(region => {
    if (region.getAttribute("data-name") === randomTown) {
      region.classList.add("active");
    } else {
      region.classList.remove("active");
    }
  });

  // Update Pin position
  const coords = regionPins[randomTown];
  const pin = document.getElementById("map-pin");
  if (coords) {
    pin.style.left = `${coords.x}px`;
    pin.style.top = `${coords.y}px`;
    pin.classList.remove("hidden");
  }

  showToast("📍 모의 GPS 위치 매핑 완료", `${randomTown} ${mockAddresses[randomTown]}`);
}

// File Attachment Handler
function handleAttachedFile(file) {
  if (!file.type.match("image.*")) {
    alert("이미지 파일만 첨부할 수 있습니다.");
    return;
  }
  
  if (file.size > 5 * 1024 * 1024) {
    alert("파일 크기는 최대 5MB를 초과할 수 없습니다.");
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    attachedImageBase64 = e.target.result;
    
    // UI Update
    document.getElementById("image-preview").src = attachedImageBase64;
    document.getElementById("image-preview-container").classList.remove("hidden");
    document.getElementById("upload-prompt-text").classList.add("hidden");
  };
  reader.readAsDataURL(file);
}

function removeAttachedFile(event) {
  event.stopPropagation();
  event.preventDefault();
  
  attachedImageBase64 = null;
  document.getElementById("file-input").value = "";
  document.getElementById("image-preview").src = "";
  document.getElementById("image-preview-container").classList.add("hidden");
  document.getElementById("upload-prompt-text").classList.remove("hidden");
}

// ==========================================
// FORM SUBMIT & LOGIC
// ==========================================
function handleFormSubmit(e) {
  e.preventDefault();

  const category = document.querySelector('input[name="category"]:checked').value;
  const title = document.getElementById("comp-title").value.trim();
  const content = document.getElementById("comp-content").value.trim();
  const township = document.getElementById("comp-township").value;
  const addrDetail = document.getElementById("comp-addr-detail").value.trim();
  
  const name = document.getElementById("user-name").value.trim();
  const phone = document.getElementById("user-phone").value.trim();
  const pw = document.getElementById("user-pw").value.trim();
  const smsNotify = document.getElementById("sms-notify").checked;

  if (!township) {
    alert("위치 선택 지도를 터치하여 불편 발생 읍/면을 지정해 주세요.");
    return;
  }

  // Create complaint ID
  const lastIdNum = complaints.reduce((max, c) => {
    const match = c.id.match(/YG-\d+-(\d+)/);
    if (match) {
      const num = parseInt(match[1]);
      return num > max ? num : max;
    }
    return max;
  }, 1003); // Starts from 1004

  const nextIdNum = lastIdNum + 1;
  const newId = `YG-2026-${nextIdNum}`;
  const now = getFormattedDate();

  const newComplaint = {
    id: newId,
    title,
    content,
    category,
    township,
    addrDetail,
    status: "접수",
    createdAt: now,
    reporterName: name,
    reporterPhone: phone,
    password: pw,
    smsNotify,
    image: attachedImageBase64,
    assignedDept: "",
    officerName: "",
    adminAnswer: "",
    answerDate: "",
    satisfactionRating: null,
    satisfactionComment: ""
  };

  // Add to state and save
  complaints.unshift(newComplaint); // Add to beginning of array
  saveComplaints();

  // Trigger notification if agreed
  if (smsNotify) {
    const smsContent = `[영광군 스마트알림] 민원(번호:${newId})이 정상 접수되었습니다. 처리부서 배정 후 단계별 상황을 문자로 통보해 드리겠습니다.`;
    triggerSMS(phone, smsContent);
  }

  // Show Toast
  showToast("📋 스마트 민원 접수 성공", `접수번호: ${newId}\n비밀번호로 실시간 조회가 가능합니다.`);

  // Reset form
  document.getElementById("complaint-form").reset();
  removeAttachedFile(e);
  
  // Clear map selection
  document.querySelectorAll(".map-region").forEach(r => r.classList.remove("active"));
  document.getElementById("map-pin").classList.add("hidden");

  // Redirect to tracking page and display immediately
  selectedComplaintId = newId;
  renderComplaintTrackingResult(newComplaint);
  switchTab("track");
  
  // Activate Track Form matching tab search tab view
  switchSearchMode('id');
  document.getElementById("search-comp-id").value = newId;
}

// ==========================================
// COMPLAINT TRACKING MODULE
// ==========================================
function switchSearchMode(mode) {
  document.querySelectorAll(".search-tab-btn").forEach(btn => {
    if ((mode === 'info' && btn.innerText.includes("성명")) || (mode === 'id' && btn.innerText.includes("번호"))) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  if (mode === 'info') {
    document.getElementById("search-info-form").classList.add("active");
    document.getElementById("search-id-form").classList.remove("active");
  } else {
    document.getElementById("search-info-form").classList.remove("active");
    document.getElementById("search-id-form").classList.add("active");
  }
}

// Search by Info: Name, Phone, PW
function handleInfoSearch(e) {
  e.preventDefault();
  
  const name = document.getElementById("search-name").value.trim();
  const phone = document.getElementById("search-phone").value.trim();
  const pw = document.getElementById("search-pw").value.trim();

  // Find matches
  const matches = complaints.filter(c => 
    c.reporterName === name && 
    c.reporterPhone.replace(/-/g, "") === phone.replace(/-/g, "") && 
    c.password === pw
  );

  document.getElementById("multi-comp-select-card").classList.add("hidden");
  document.getElementById("track-result-panel").classList.add("hidden");
  document.getElementById("no-result-panel").classList.add("hidden");

  if (matches.length === 0) {
    document.getElementById("no-result-panel").classList.remove("hidden");
    return;
  }

  if (matches.length === 1) {
    selectedComplaintId = matches[0].id;
    renderComplaintTrackingResult(matches[0]);
  } else {
    // Show select list
    const listContainer = document.getElementById("mini-comp-list");
    listContainer.innerHTML = "";
    
    matches.forEach(c => {
      const item = document.createElement("div");
      item.className = "comp-item-mini";
      item.innerHTML = `
        <div>
          <strong>${c.title}</strong>
          <span class="step-date" style="display:block; margin-top:2px;">접수일: ${c.createdAt} | 분류: ${c.category}</span>
        </div>
        <span class="status-badge ${c.status === '접수' ? 'received' : c.status === '처리중' ? 'processing' : 'resolved'}">${c.status === '접수' ? '접수완료' : c.status === '처리중' ? '처리중' : '해결완료'}</span>
      `;
      item.onclick = () => {
        document.querySelectorAll(".comp-item-mini").forEach(i => i.classList.remove("selected"));
        item.classList.add("selected");
        selectedComplaintId = c.id;
        renderComplaintTrackingResult(c);
      };
      listContainer.appendChild(item);
    });

    document.getElementById("multi-comp-select-card").classList.remove("hidden");
  }
}

// Search by Complaint ID
function handleIdSearch(e) {
  e.preventDefault();
  
  const idInput = document.getElementById("search-comp-id").value.trim().toUpperCase();
  const match = complaints.find(c => c.id === idInput);

  document.getElementById("multi-comp-select-card").classList.add("hidden");
  document.getElementById("track-result-panel").classList.add("hidden");
  document.getElementById("no-result-panel").classList.add("hidden");

  if (match) {
    selectedComplaintId = match.id;
    renderComplaintTrackingResult(match);
  } else {
    document.getElementById("no-result-panel").classList.remove("hidden");
  }
}

// Render Track details
function renderComplaintTrackingResult(comp) {
  document.getElementById("track-result-panel").classList.remove("hidden");

  // Basic info
  document.getElementById("res-title").innerText = comp.title;
  document.getElementById("res-id").innerText = comp.id;
  document.getElementById("res-category").innerText = comp.category;
  document.getElementById("res-location-township").innerText = comp.township;
  document.getElementById("res-location-detail").innerText = comp.addrDetail;
  document.getElementById("res-created-at").innerText = comp.createdAt;
  document.getElementById("res-content").innerText = comp.content;

  // Status Badge
  const badge = document.getElementById("res-badge");
  badge.className = "status-badge";
  if (comp.status === '접수') {
    badge.innerText = "접수 완료";
    badge.classList.add("received");
  } else if (comp.status === '처리중') {
    badge.innerText = "현장 처리중";
    badge.classList.add("processing");
  } else {
    badge.innerText = "해결 완료";
    badge.classList.add("resolved");
  }

  // Image block
  const photoBox = document.getElementById("res-photo-box");
  if (comp.image) {
    photoBox.innerHTML = `<img src="${comp.image}" alt="첨부 현장 사진" onclick="openImageModal('${comp.image}')">`;
  } else {
    photoBox.innerHTML = `<div class="no-photo">첨부된 현장 사진이 없습니다.</div>`;
  }

  // Set dates in stepper
  document.getElementById("res-date-received").innerText = comp.createdAt.split(" ")[0];
  document.getElementById("res-date-assigned").innerText = comp.assignedDept ? comp.createdAt.split(" ")[0] : "-";
  document.getElementById("res-date-processing").innerText = comp.assignedDept ? comp.createdAt.split(" ")[0] : "-";
  document.getElementById("res-date-resolved").innerText = comp.answerDate ? comp.answerDate.split(" ")[0] : "-";

  // Update Stepper graphic
  const sReceived = document.getElementById("step-received");
  const sAssigned = document.getElementById("step-assigned");
  const sProcessing = document.getElementById("step-processing");
  const sResolved = document.getElementById("step-resolved");
  const fill = document.getElementById("stepper-fill");

  // Reset
  [sReceived, sAssigned, sProcessing, sResolved].forEach(s => {
    s.className = "step-item";
  });

  if (comp.status === '접수') {
    sReceived.classList.add("active");
    fill.style.width = "0%";
  } else if (comp.status === '처리중') {
    sReceived.classList.add("completed");
    sAssigned.classList.add("completed");
    sProcessing.classList.add("active");
    fill.style.width = "66%";
    
    // If assigned department exists but status is pending, we simulate assigned step
    document.getElementById("res-date-assigned").innerText = comp.createdAt.split(" ")[0];
    document.getElementById("res-date-processing").innerText = comp.createdAt.split(" ")[0];
  } else if (comp.status === '완료') {
    sReceived.classList.add("completed");
    sAssigned.classList.add("completed");
    sProcessing.classList.add("completed");
    sResolved.classList.add("active");
    fill.style.width = "100%";
    
    document.getElementById("res-date-assigned").innerText = comp.createdAt.split(" ")[0];
    document.getElementById("res-date-processing").innerText = comp.createdAt.split(" ")[0];
  }

  // Answer Section
  const answerSec = document.getElementById("res-answer-section");
  if (comp.assignedDept && comp.adminAnswer) {
    answerSec.classList.remove("hidden");
    document.getElementById("res-answer-dept").innerText = comp.assignedDept;
    document.getElementById("res-answer-officer").innerText = comp.officerName;
    document.getElementById("res-answer-body").innerText = comp.adminAnswer;
    document.getElementById("res-answer-date").innerText = comp.answerDate;
  } else {
    answerSec.classList.add("hidden");
  }

  // Satisfaction Survey Block
  const surveySec = document.getElementById("res-satisfaction-section");
  const surveyThanks = document.getElementById("survey-thanks");
  const surveyInputs = document.querySelector(".survey-inputs");

  if (comp.status === '완료') {
    surveySec.classList.remove("hidden");
    if (comp.satisfactionRating) {
      // Already evaluated
      surveyThanks.classList.remove("hidden");
      surveyThanks.innerText = `🎉 만족도 평가 완료: ★${comp.satisfactionRating}점 ("${comp.satisfactionComment || '내용 없음'}")`;
      surveyInputs.classList.add("hidden");
    } else {
      // Not evaluated yet
      surveyThanks.classList.add("hidden");
      surveyInputs.classList.remove("hidden");
      
      // Reset stars
      document.querySelector(".star-rating-box").removeAttribute("data-rating");
      document.querySelectorAll(".star-btn").forEach(s => s.classList.remove("highlighted"));
      document.getElementById("survey-comment").value = "";
    }
  } else {
    surveySec.classList.add("hidden");
  }
}

// Star Rating Submission
function submitSatisfaction() {
  const ratingBox = document.querySelector(".star-rating-box");
  const ratingVal = ratingBox.getAttribute("data-rating");
  const comment = document.getElementById("survey-comment").value.trim();

  if (!ratingVal) {
    alert("평가 별점을 1개 이상 클릭해 주세요.");
    return;
  }

  // Save to db
  const compIndex = complaints.findIndex(c => c.id === selectedComplaintId);
  if (compIndex !== -1) {
    complaints[compIndex].satisfactionRating = parseInt(ratingVal);
    complaints[compIndex].satisfactionComment = comment;
    saveComplaints();
    
    showToast("💖 별점 평가 제출 완료", "군민 만족도 조사에 응해 주셔서 감사합니다.");
    renderComplaintTrackingResult(complaints[compIndex]);
  }
}

// Lightbox Image
function openImageModal(imgSrc) {
  const modal = document.createElement("div");
  modal.style.position = "fixed";
  modal.style.top = "0";
  modal.style.left = "0";
  modal.style.width = "100%";
  modal.style.height = "100%";
  modal.style.backgroundColor = "rgba(0,0,0,0.85)";
  modal.style.display = "flex";
  modal.style.alignItems = "center";
  modal.style.justifyContent = "center";
  modal.style.zIndex = "2000";
  modal.style.cursor = "zoom-out";
  modal.innerHTML = `<img src="${imgSrc}" style="max-width:90%; max-height:90%; border-radius:8px; border:2px solid white; box-shadow:0 0 30px rgba(0,0,0,0.5);">`;
  
  modal.onclick = () => document.body.removeChild(modal);
  document.body.appendChild(modal);
}

// ==========================================
// ADMIN CONTROL PANEL
// ==========================================
function handleAdminLogin(e) {
  e.preventDefault();
  const password = document.getElementById("admin-password").value;

  if (password === "0000") {
    sessionStorage.setItem("yg_admin_auth", "true");
    document.getElementById("admin-auth-gate").classList.add("hidden");
    document.getElementById("admin-dashboard-panel").classList.remove("hidden");
    document.getElementById("admin-password").value = "";
    
    renderAdminComplaintsList();
    logConsole("보안 세션 승인. 관리 통제 시스템 연결됨.", "system");
  } else {
    alert("비밀번호가 올바르지 않습니다.");
    logConsole("경고: 제어반 로그인 시도 실패 (잘못된 비밀번호)", "error");
  }
}

function renderAdminComplaintsList(filter = "all") {
  const container = document.getElementById("admin-list-container");
  container.innerHTML = "";

  const filtered = complaints.filter(c => {
    if (filter === "all") return true;
    return c.status === filter;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:2rem; color:var(--text-muted); font-size:0.85rem;">해당 민원 내역이 없습니다.</div>`;
    return;
  }

  filtered.forEach(c => {
    const item = document.createElement("div");
    item.className = `adm-comp-item ${activeAdminCompId === c.id ? 'active' : ''}`;
    
    const isNew = c.status === "접수" ? `<span class="pulse-dot" style="margin-left:0.25rem;"></span>` : "";

    item.innerHTML = `
      <div class="adm-comp-left">
        <span class="adm-comp-title">${c.title}</span>
        <span class="adm-comp-sub">${c.id} | ${c.reporterName} | ${c.township} ${isNew}</span>
      </div>
      <span class="status-badge ${c.status === '접수' ? 'received' : c.status === '처리중' ? 'processing' : 'resolved'}">
        ${c.status === '접수' ? '접수' : c.status === '처리중' ? '처리중' : '완료'}
      </span>
    `;

    item.onclick = () => {
      activeAdminCompId = c.id;
      // re-render active select state
      document.querySelectorAll(".adm-comp-item").forEach(i => i.classList.remove("active"));
      item.classList.add("active");
      
      loadAdminComplaintDetails(c);
    };

    container.appendChild(item);
  });
}

function filterAdminComplaints(status) {
  document.querySelectorAll(".filter-btn").forEach(btn => {
    if (btn.getAttribute("data-filter") === status) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });

  renderAdminComplaintsList(status);
}

// Load Active complaint to right-panel form
function loadAdminComplaintDetails(comp) {
  document.getElementById("admin-detail-card").classList.remove("disabled");
  document.getElementById("detail-card-empty-state").classList.add("hidden");
  document.getElementById("detail-card-active-state").classList.remove("hidden");

  // Meta
  document.getElementById("adm-id").innerText = comp.id;
  document.getElementById("adm-badge").innerText = comp.status === '접수' ? '접수 완료' : comp.status === '처리중' ? '현장 처리중' : '해결 완료';
  document.getElementById("adm-badge").className = `status-badge ${comp.status === '접수' ? 'received' : comp.status === '처리중' ? 'processing' : 'resolved'}`;
  document.getElementById("adm-title").innerText = comp.title;
  document.getElementById("adm-reporter").innerText = comp.reporterName;
  document.getElementById("adm-phone").innerText = comp.reporterPhone;
  document.getElementById("adm-location").innerText = `${comp.township} ${comp.addrDetail}`;
  document.getElementById("adm-created-at").innerText = comp.createdAt;
  document.getElementById("adm-content").innerText = comp.content;
  document.getElementById("adm-key-field").value = comp.id;

  // Attached Image preview
  const imgBox = document.getElementById("adm-photo-container");
  if (comp.image) {
    imgBox.innerHTML = `<img src="${comp.image}" alt="민원인 사진" onclick="openImageModal('${comp.image}')" style="cursor:zoom-in;">`;
    imgBox.style.display = "block";
  } else {
    imgBox.style.display = "none";
  }

  // Pre-fill form fields
  // Status check
  if (comp.status === "접수") document.getElementById("adm-st-received").checked = true;
  else if (comp.status === "처리중") document.getElementById("adm-st-processing").checked = true;
  else if (comp.status === "완료") document.getElementById("adm-st-resolved").checked = true;

  // Department
  document.getElementById("adm-input-dept").value = comp.assignedDept || getDefaultDept(comp.category);
  document.getElementById("adm-input-officer").value = comp.officerName || "홍길동 주무관";
  document.getElementById("adm-input-answer").value = comp.adminAnswer || getDefaultAnswer(comp);
}

// Helper: Guess Department based on Category
function getDefaultDept(cat) {
  if (cat === "도로/교통") return "영광군 건설도시과";
  if (cat === "쓰레기/환경") return "영광군 환경위생과";
  if (cat === "가로등/조명") return "영광군 건설도시과";
  if (cat === "시설물 안전") return "영광군 안전재난과";
  return "영광읍 행정복지센터";
}

// Helper: Generate Mock Default Template Answer
function getDefaultAnswer(comp) {
  if (comp.adminAnswer) return comp.adminAnswer;

  const defaultMsgs = {
    "접수": `민원인님 안녕하십니까. 건의해주신 생활 불편사항은 접수가 정식 완료되었으며, 해당 담당자 지정 후 현장 조사 절차를 밟을 예정입니다. 조치 예정일이 수립되는 대로 즉시 문자로 다시 보고드리겠습니다.`,
    "처리중": `안녕하십니까. 민원 사안 확인 결과 조속한 해결이 요구되어 현장 조사를 실시하고 있습니다. 현재 관련 자재를 발주 중이며, 3일 이내에 현장 보수 작업을 진행하여 완료 조치할 예정입니다. 불편을 드려 죄송합니다.`,
    "완료": `건의해주신 생활민원 해결 통보입니다. 현장 안전진단 조사를 마쳤으며 가용 요원을 즉시 투입하여 보수 조치 및 정비를 완전히 마쳤습니다. 앞으로도 군민 안전과 쾌적한 환경 조성을 위해 최선을 다하겠습니다.`
  };
  return defaultMsgs[comp.status] || "";
}

// Update form input handler based on status clicks to auto-fill answer template
document.querySelectorAll('input[name="admin-status"]').forEach(radio => {
  radio.addEventListener("change", (e) => {
    const status = e.target.value;
    const compId = document.getElementById("adm-key-field").value;
    const comp = complaints.find(c => c.id === compId);
    if (comp) {
      // Simulate state copy
      const tempComp = { ...comp, status: status };
      document.getElementById("adm-input-answer").value = getDefaultAnswer(tempComp);
    }
  });
});

// Submit admin updates
function handleAdminUpdate(e) {
  e.preventDefault();

  const compId = document.getElementById("adm-key-field").value;
  const compIndex = complaints.findIndex(c => c.id === compId);

  if (compIndex === -1) return;

  const newStatus = document.querySelector('input[name="admin-status"]:checked').value;
  const dept = document.getElementById("adm-input-dept").value;
  const officer = document.getElementById("adm-input-officer").value.trim();
  const answer = document.getElementById("adm-input-answer").value.trim();

  // Update object
  complaints[compIndex].status = newStatus;
  complaints[compIndex].assignedDept = dept;
  complaints[compIndex].officerName = officer;
  complaints[compIndex].adminAnswer = answer;
  complaints[compIndex].answerDate = getFormattedDate();

  saveComplaints();
  
  // Reload UI
  renderAdminComplaintsList();
  loadAdminComplaintDetails(complaints[compIndex]);
  showToast("✏️ 민원 처리 상태 동기화 성공", `${compId} ➔ 상태: ${newStatus}`);

  // Send Notification SMS simulation
  if (complaints[compIndex].smsNotify) {
    const messageContent = `[영광군 스마트생활민원] 고객님의 민원(${compId})이 '${newStatus === '접수' ? '접수완료' : newStatus === '처리중' ? '처리중' : '해결완료'}' 상태로 업데이트되었습니다.
- 담당부서: ${dept} (${officer})
- 안내사항: ${answer.substring(0, 45)}...`;
    
    triggerSMS(complaints[compIndex].reporterPhone, messageContent);
  }
}

// Simulator Trigger SMS
function triggerSMS(phone, content) {
  const now = new Date();
  const timeStr = now.toLocaleTimeString();
  
  // Save to simulation logs
  const logItem = {
    time: getFormattedDate(),
    phone: phone,
    type: "SMS",
    content: content.replace(/\n/g, " ")
  };

  notificationLogs.unshift(logItem);
  saveLogs();

  // Print to Admin Console immediately
  logConsole(`[${logItem.time}] [SMS 발송 통보] ➔ 수신자: ${phone} | 내용: ${logItem.content}`, "sms");

  // Show visual SMS popup to the user
  createMobileNotificationToast(phone, content);
}

// Log Console writer
function logConsole(text, type = "system") {
  const consoleContainer = document.getElementById("log-console-container");
  if (!consoleContainer) return;

  const line = document.createElement("div");
  line.className = `log-line ${type}`;
  line.innerText = `> ${text}`;
  
  consoleContainer.appendChild(line);
  consoleContainer.scrollTop = consoleContainer.scrollHeight;
}

function clearNotificationLogs() {
  notificationLogs = [];
  saveLogs();
  const consoleContainer = document.getElementById("log-console-container");
  if (consoleContainer) consoleContainer.innerHTML = "";
  logConsole("콘솔 로그가 초기화되었습니다.", "system");
}

// ==========================================
// TOAST NOTIFICATIONS (POPUP SMS SIMULATOR)
// ==========================================
function showToast(title, body) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.style.borderLeftColor = "var(--color-ocean-light)";
  
  toast.innerHTML = `
    <div class="toast-header">
      <span>${title}</span>
      <button class="toast-close" onclick="this.parentElement.parentElement.remove()">✕</button>
    </div>
    <div class="toast-body">${body}</div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add("removing");
    setTimeout(() => toast.remove(), 300);
  }, 5000);
}

// Special Visual Mobile SMS Mock popup
function createMobileNotificationToast(phone, text) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  
  toast.innerHTML = `
    <div class="toast-header">
      <span>📱 [SMS 전송 완료] 수신: ${phone}</span>
      <button class="toast-close" onclick="this.parentElement.parentElement.remove()">✕</button>
    </div>
    <div class="toast-body" style="font-family: monospace; background:#0f172a; padding: 0.5rem; border-radius:4px; margin-top:0.25rem; font-size:0.75rem; border:1px solid rgba(255,255,255,0.05);">
      ${text}
    </div>
    <div class="toast-footer">영광군 스마트 민원톡 알림 서비스</div>
  `;

  container.appendChild(toast);
  
  // Auto remove after 8 seconds
  setTimeout(() => {
    toast.classList.add("removing");
    setTimeout(() => toast.remove(), 300);
  }, 8000);
}

// ==========================================
// DASHBOARD STATS CALCULATION
// ==========================================
function updateDashboard() {
  const total = complaints.length;
  const pending = complaints.filter(c => c.status === '처리중').length;
  const solved = complaints.filter(c => c.status === '완료').length;
  const received = complaints.filter(c => c.status === '접수').length;

  // Basic counters
  document.getElementById("stat-total").innerText = total;
  document.getElementById("stat-pending").innerText = pending;
  document.getElementById("stat-solved").innerText = solved;

  // Resolve rate calculation
  const rate = total > 0 ? ((solved / total) * 100).toFixed(1) : "0.0";
  document.getElementById("resolve-percent").innerText = rate;

  // Today count simulation (Count complaints created on current date string)
  const todayDateStr = getFormattedDate().split(" ")[0];
  const todayCount = complaints.filter(c => c.createdAt.includes(todayDateStr)).length;
  document.getElementById("today-cnt").innerText = todayCount;
  document.getElementById("resolved-cnt").innerText = solved;

  // Update SVG Gauge
  const gaugeFill = document.getElementById("gauge-fill");
  const maxDashOffset = 126; // Stroke dasharray of gauge
  const rateVal = parseFloat(rate);
  const offset = maxDashOffset - (maxDashOffset * (rateVal / 100));
  gaugeFill.style.strokeDashoffset = offset;

  // Category counts and charts
  const categoryCounts = {
    "도로/교통": 0,
    "쓰레기/환경": 0,
    "가로등/조명": 0,
    "시설물 안전": 0,
    "기타 생활불편": 0
  };

  complaints.forEach(c => {
    if (categoryCounts[c.category] !== undefined) {
      categoryCounts[c.category]++;
    }
  });

  // Calculate percentages
  const pctRoad = total > 0 ? Math.round((categoryCounts["도로/교통"] / total) * 100) : 0;
  const pctWaste = total > 0 ? Math.round((categoryCounts["쓰레기/환경"] / total) * 100) : 0;
  const pctLight = total > 0 ? Math.round((categoryCounts["가로등/조명"] / total) * 100) : 0;
  const pctSafety = total > 0 ? Math.round((categoryCounts["시설물 안전"] / total) * 100) : 0;
  const pctMisc = total > 0 ? Math.round((categoryCounts["기타 생활불편"] / total) * 100) : 0;

  // Apply to legend
  document.getElementById("pct-road").innerText = pctRoad;
  document.getElementById("pct-waste").innerText = pctWaste;
  document.getElementById("pct-light").innerText = pctLight;
  document.getElementById("pct-safety").innerText = pctSafety;
  document.getElementById("pct-misc").innerText = pctMisc;

  // SVG Donut adjustment
  // Max circumference of our circle (r=15.915) is exactly 100
  // So dasharray pattern matches percentages exactly!
  const seg1 = document.getElementById("donut-segment-1");
  const seg2 = document.getElementById("donut-segment-2");
  const seg3 = document.getElementById("donut-segment-3");
  const seg4 = document.getElementById("donut-segment-4");
  const seg5 = document.getElementById("donut-segment-5");

  // Segment 1 (Roads)
  seg1.style.strokeDasharray = `${pctRoad} ${100 - pctRoad}`;
  seg1.style.strokeDashoffset = 100;

  // Segment 2 (Waste)
  seg2.style.strokeDasharray = `${pctWaste} ${100 - pctWaste}`;
  seg2.style.strokeDashoffset = 100 - pctRoad;

  // Segment 3 (Light)
  seg3.style.strokeDasharray = `${pctLight} ${100 - pctLight}`;
  seg3.style.strokeDashoffset = 100 - (pctRoad + pctWaste);

  // Segment 4 (Safety)
  seg4.style.strokeDasharray = `${pctSafety} ${100 - pctSafety}`;
  seg4.style.strokeDashoffset = 100 - (pctRoad + pctWaste + pctLight);

  // Segment 5 (Misc)
  seg5.style.strokeDasharray = `${pctMisc} ${100 - pctMisc}`;
  seg5.style.strokeDashoffset = 100 - (pctRoad + pctWaste + pctLight + pctSafety);

  // Set chart center text to the highest category
  const categoriesArr = [
    { name: "도로/교통", val: pctRoad },
    { name: "쓰레기/환경", val: pctWaste },
    { name: "가로등/조명", val: pctLight },
    { name: "시설물 안전", val: pctSafety },
    { name: "기타", val: pctMisc }
  ];
  categoriesArr.sort((a,b) => b.val - a.val);
  
  const centerText = document.querySelector(".donut-val");
  if (centerText && categoriesArr[0].val > 0) {
    centerText.innerText = categoriesArr[0].name;
  } else if (centerText) {
    centerText.innerText = "접수 없음";
  }
}

// Render Recent Complaint Feed on Dashboard
function renderRecentFeed() {
  const container = document.getElementById("recent-feed-container");
  if (!container) return;

  container.innerHTML = "";

  // Get top 4 complaints (latest first)
  const latest = complaints.slice(0, 4);

  if (latest.length === 0) {
    container.innerHTML = `<div style="color:var(--text-muted); text-align:center; padding: 2rem;">최근 접수된 민원이 없습니다.</div>`;
    return;
  }

  latest.forEach(c => {
    const item = document.createElement("div");
    item.className = "feed-item";

    let labelText = "접수완료";
    let badgeClass = "received";
    if (c.status === "처리중") {
      labelText = "현장조사";
      badgeClass = "processing";
    } else if (c.status === "완료") {
      labelText = "해결완료";
      badgeClass = "resolved";
    }

    item.innerHTML = `
      <div class="feed-left">
        <span class="feed-title">${c.title}</span>
        <span class="feed-meta">${c.township} ${c.addrDetail.substring(0, 15)}... | ${c.createdAt}</span>
      </div>
      <div class="feed-right">
        <span class="status-badge ${badgeClass}">${labelText}</span>
      </div>
    `;

    item.onclick = () => {
      // Go to track and show it
      selectedComplaintId = c.id;
      renderComplaintTrackingResult(c);
      switchTab("track");
    };

    container.appendChild(item);
  });
}
