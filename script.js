// ---------- Sample data (fictional) ----------
const courses = [
  { code: "CS301", name: "Human-Computer Interaction", teacher: "Dr. Sara Ahmed", credits: 3 },
  { code: "CS302", name: "Database Systems", teacher: "Mr. Bilal Shah", credits: 4 },
  { code: "CS303", name: "Software Engineering", teacher: "Dr. Hina Raza", credits: 3 },
  { code: "CS304", name: "Computer Networks", teacher: "Mr. Usman Tariq", credits: 3 }
];

const assignments = [
  { title: "HCI: Usability Report", deadline: "2027-01-08", status: "In Progress" },
  { title: "Database: ER Diagram", deadline: "2027-01-12", status: "Not Started" },
  { title: "SE: Requirements Document", deadline: "2027-01-05", status: "Submitted" },
  { title: "Networks: Subnetting Exercise", deadline: "2027-01-15", status: "Not Started" }
];

const announcements = [
  { title: "Mid-term Schedule Released", date: "2026-12-24", text: "Check your department notice board for exam dates and rooms." },
  { title: "Library Hours Extended", date: "2026-12-20", text: "The library will stay open until 9 PM during exam weeks." },
  { title: "Fee Submission Reminder", date: "2026-12-15", text: "Please submit your semester fee before 10 January 2027." }
];

// ---------- Helper functions ----------

// Turns "2027-01-08" into "8 Jan 2027"
function formatDate(dateText) {
  const date = new Date(dateText + "T00:00:00");
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

// Creates a colored status label, e.g. "In Progress" gets the class "in-progress"
function statusBadge(status) {
  const className = status.toLowerCase().replace(" ", "-");
  return `<span class="badge ${className}">${status}</span>`;
}

// ---------- Display functions ----------
function showCourses() {
  document.getElementById("course-count").textContent = courses.length;

  // Dashboard shows the first two courses as large cards
  document.getElementById("dashboard-courses").innerHTML = courses
    .slice(0, 2)
    .map(course => `
      <div class="course-card">
        <h4>${course.name}</h4>
        <p>${course.code}</p>
        <button type="button" class="primary-button" data-open="courses">View</button>
      </div>`)
    .join("");

  // Circles with the instructor's initials, plus the surname underneath
  document.getElementById("instructors").innerHTML = courses
    .map(course => {
      const parts = course.teacher.split(" "); // e.g. ["Dr.", "Sara", "Ahmed"]
      return `
        <div title="${course.teacher}">
          <span class="avatar">${parts[1][0]}${parts[2][0]}</span>
          <p>${parts[2]}</p>
        </div>`;
    })
    .join("");

  document.getElementById("course-list").innerHTML = courses
    .map(course => `
      <div class="card">
        <h3>${course.name}</h3>
        <p>${course.code} · ${course.credits} credit hours</p>
        <p class="hint">Instructor: ${course.teacher}</p>
      </div>`)
    .join("");
}

function showAssignments() {
  // Table on the Assignments page
  document.getElementById("assignment-table").innerHTML = assignments
    .map(item => `
      <tr>
        <td>${item.title}</td>
        <td>${formatDate(item.deadline)}</td>
        <td>${statusBadge(item.status)}</td>
      </tr>`)
    .join("");

  // Dashboard shows only unfinished work, nearest deadline first
  const pending = assignments
    .filter(item => item.status !== "Submitted")
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  document.getElementById("pending-count").textContent = pending.length;

  const upcomingList = document.getElementById("upcoming-list");

  if (pending.length === 0) {
    upcomingList.innerHTML = "<li>All assignments are submitted. Well done!</li>";
  } else {
    upcomingList.innerHTML = pending
      .map(item => `<li><strong>${item.title}</strong><br>
        Due ${formatDate(item.deadline)} ${statusBadge(item.status)}</li>`)
      .join("");
  }
}

function showAnnouncements() {
  // Dashboard shows the two newest notices
  document.getElementById("news-list").innerHTML = announcements
    .slice(0, 2)
    .map(item => `<li><strong>${item.title}</strong><br>
      <span class="hint">${formatDate(item.date)}</span></li>`)
    .join("");

  document.getElementById("announcement-list").innerHTML = announcements
    .map(item => `
      <article class="card">
        <h3>${item.title}</h3>
        <p class="hint">${formatDate(item.date)}</p>
        <p>${item.text}</p>
      </article>`)
    .join("");
}

// Fills the assignment drop-down, so the user chooses instead of typing
function fillAssignmentSelect() {
  const select = document.getElementById("assignment-select");

  assignments.forEach((item, index) => {
    select.add(new Option(item.title, index));
  });
}

// ---------- Navigation ----------
const navButtons = document.querySelectorAll(".nav-button");

function openPage(pageId) {
  // Show only the chosen section
  document.querySelectorAll(".page").forEach(page => {
    page.classList.toggle("active", page.id === pageId);
  });

  // Highlight the matching sidebar button
  navButtons.forEach(button => {
    button.classList.toggle("active", button.dataset.section === pageId);
  });

  window.scrollTo(0, 0);
}

navButtons.forEach(button => {
  button.addEventListener("click", () => openPage(button.dataset.section));
});

// "See all", "Manage" and "View" buttons also open a page
document.querySelector("main").addEventListener("click", event => {
  if (event.target.dataset.open) {
    openPage(event.target.dataset.open);
  }
});

// ---------- Feedback message ----------
let messageTimer;

function showMessage(text) {
  const message = document.getElementById("message");
  message.textContent = text;
  message.classList.add("show");

  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => message.classList.remove("show"), 4000);
}

// ---------- Form validation and status change ----------
const form = document.getElementById("status-form");
const assignmentSelect = document.getElementById("assignment-select");
const statusSelect = document.getElementById("status-select");

function setError(select, errorId, text) {
  document.getElementById(errorId).textContent = text;
  select.classList.toggle("invalid", text !== "");
}

function clearErrors() {
  setError(assignmentSelect, "assignment-error", "");
  setError(statusSelect, "status-error", "");
}

form.addEventListener("submit", event => {
  event.preventDefault(); // stop the page from reloading
  clearErrors();

  const index = assignmentSelect.value;
  const newStatus = statusSelect.value;

  // Check that both fields are filled in
  if (index === "") {
    setError(assignmentSelect, "assignment-error", "Please select an assignment.");
  }
  if (newStatus === "") {
    setError(statusSelect, "status-error", "Please select a status.");
  }
  if (index === "" || newStatus === "") {
    return;
  }

  const assignment = assignments[index];

  // Check that something will actually change
  if (assignment.status === newStatus) {
    setError(statusSelect, "status-error", `This assignment is already "${newStatus}".`);
    return;
  }

  // Ask before undoing a submission (error prevention)
  if (assignment.status === "Submitted") {
    const confirmed = confirm(`"${assignment.title}" is marked as Submitted. Change it to "${newStatus}"?`);
    if (!confirmed) {
      return;
    }
  }

  assignment.status = newStatus;
  showAssignments(); // update the table and the dashboard
  form.reset();
  showMessage(`✓ "${assignment.title}" is now ${newStatus}.`);
});

// The "Clear" button also removes error messages
form.addEventListener("reset", clearErrors);

// ---------- Run when the page loads ----------
document.getElementById("today").textContent = new Date()
  .toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
showCourses();
showAssignments();
showAnnouncements();
fillAssignmentSelect();