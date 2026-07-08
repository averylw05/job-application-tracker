const STORAGE_KEY = "averyJobApplications";

const sampleApplications = [
  {
    id: crypto.randomUUID(),
    company: "Microsoft",
    role: "Software Engineer Intern",
    status: "Applied",
    date: "2026-07-01",
    link: "https://careers.microsoft.com",
    notes: "Example application. Replace this with your real application."
  },
  {
    id: crypto.randomUUID(),
    company: "Garmin",
    role: "Web Developer Intern",
    status: "Interviewing",
    date: "2026-07-03",
    link: "https://careers.garmin.com",
    notes: "Example interview status to show the tracker features."
  },
  {
    id: crypto.randomUUID(),
    company: "State Farm",
    role: "Technology Intern",
    status: "Applied",
    date: "2026-07-05",
    link: "https://www.statefarm.com/careers",
    notes: "Example local/large-company application."
  }
];

let applications = loadApplications();

const applicationForm = document.getElementById("applicationForm");
const applicationId = document.getElementById("applicationId");
const companyInput = document.getElementById("companyInput");
const roleInput = document.getElementById("roleInput");
const statusInput = document.getElementById("statusInput");
const dateInput = document.getElementById("dateInput");
const linkInput = document.getElementById("linkInput");
const notesInput = document.getElementById("notesInput");

const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");

const searchInput = document.getElementById("searchInput");
const filterInput = document.getElementById("filterInput");
const clearButton = document.getElementById("clearButton");

const applicationList = document.getElementById("applicationList");
const emptyState = document.getElementById("emptyState");

const totalApplications = document.getElementById("totalApplications");
const appliedCount = document.getElementById("appliedCount");
const interviewCount = document.getElementById("interviewCount");
const offerCount = document.getElementById("offerCount");
const rejectedCount = document.getElementById("rejectedCount");

applicationForm.addEventListener("submit", handleFormSubmit);
searchInput.addEventListener("input", renderApplications);
filterInput.addEventListener("change", renderApplications);
cancelEditButton.addEventListener("click", resetForm);
clearButton.addEventListener("click", clearAllApplications);

renderApplications();

function loadApplications() {
  const savedApplications = localStorage.getItem(STORAGE_KEY);

  if (savedApplications) {
    return JSON.parse(savedApplications);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(sampleApplications));
  return sampleApplications;
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function handleFormSubmit(event) {
  event.preventDefault();

  const newApplication = {
    id: applicationId.value || crypto.randomUUID(),
    company: companyInput.value.trim(),
    role: roleInput.value.trim(),
    status: statusInput.value,
    date: dateInput.value,
    link: linkInput.value.trim(),
    notes: notesInput.value.trim()
  };

  if (applicationId.value) {
    applications = applications.map((application) => {
      if (application.id === applicationId.value) {
        return newApplication;
      }

      return application;
    });
  } else {
    applications.unshift(newApplication);
  }

  saveApplications();
  renderApplications();
  resetForm();
}

function renderApplications() {
  const searchTerm = searchInput.value.toLowerCase();
  const selectedStatus = filterInput.value;

  const filteredApplications = applications.filter((application) => {
    const matchesSearch =
      application.company.toLowerCase().includes(searchTerm) ||
      application.role.toLowerCase().includes(searchTerm);

    const matchesStatus =
      selectedStatus === "All" || application.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  applicationList.innerHTML = "";

  if (filteredApplications.length === 0) {
    emptyState.classList.remove("hidden");
  } else {
    emptyState.classList.add("hidden");
  }

  filteredApplications.forEach((application) => {
    const card = document.createElement("article");
    card.className = "application-card";

    card.innerHTML = `
      <div class="card-top">
        <div>
          <h3 class="company-name">${escapeHTML(application.company)}</h3>
          <p class="role-title">${escapeHTML(application.role)}</p>
        </div>
        <span class="badge ${application.status}">${application.status}</span>
      </div>

      <div class="meta">
        <span>Applied: ${formatDate(application.date)}</span>
      </div>

      <p class="notes">${application.notes ? escapeHTML(application.notes) : "No notes added yet."}</p>

      <div class="card-actions">
        ${application.link ? `<a href="${escapeAttribute(application.link)}" target="_blank" rel="noopener">Open Job Link</a>` : ""}
        <button type="button" onclick="editApplication('${application.id}')">Edit</button>
        <button type="button" class="delete-button" onclick="deleteApplication('${application.id}')">Delete</button>
      </div>
    `;

    applicationList.appendChild(card);
  });

  updateStats();
}

function updateStats() {
  totalApplications.textContent = applications.length;
  appliedCount.textContent = countByStatus("Applied");
  interviewCount.textContent = countByStatus("Interviewing");
  offerCount.textContent = countByStatus("Offer");
  rejectedCount.textContent = countByStatus("Rejected");
}

function countByStatus(status) {
  return applications.filter((application) => application.status === status).length;
}

function editApplication(id) {
  const application = applications.find((item) => item.id === id);

  if (!application) {
    return;
  }

  applicationId.value = application.id;
  companyInput.value = application.company;
  roleInput.value = application.role;
  statusInput.value = application.status;
  dateInput.value = application.date;
  linkInput.value = application.link;
  notesInput.value = application.notes;

  formTitle.textContent = "Edit Application";
  submitButton.textContent = "Save Changes";
  cancelEditButton.classList.remove("hidden");

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

function deleteApplication(id) {
  const confirmed = confirm("Delete this application?");

  if (!confirmed) {
    return;
  }

  applications = applications.filter((application) => application.id !== id);
  saveApplications();
  renderApplications();
}

function clearAllApplications() {
  const confirmed = confirm("Clear every application? This cannot be undone.");

  if (!confirmed) {
    return;
  }

  applications = [];
  saveApplications();
  renderApplications();
  resetForm();
}

function resetForm() {
  applicationForm.reset();
  applicationId.value = "";
  formTitle.textContent = "Add Application";
  submitButton.textContent = "Add Application";
  cancelEditButton.classList.add("hidden");
}

function formatDate(dateString) {
  if (!dateString) {
    return "No date";
  }

  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function escapeHTML(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeAttribute(value) {
  return value.replaceAll('"', "&quot;");
}
