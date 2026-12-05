const STORAGE_KEY = "rede-de-oficinas:v1";
const SIGNUPS_KEY = "rede-de-oficinas:inscricoes:v1";
const workshopList = document.querySelector("#workshop-list");
const searchInput = document.querySelector("#search-input");
const categoryFilter = document.querySelector("#category-filter");
const workshopDialog = document.querySelector("#workshop-dialog");
const volunteerDialog = document.querySelector("#volunteer-dialog");
const workshopForm = document.querySelector("#workshop-form");
const volunteerForm = document.querySelector("#volunteer-form");
const toast = document.querySelector("#toast");
const dateFormatter = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });
const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" });

function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

const sampleWorkshops = [
  {
    id: "demo-curriculo",
    title: "Currículo e primeiro emprego",
    description: "Uma conversa prática para organizar experiências e se preparar para entrevistas.",
    category: "Educação",
    date: dateAfter(7),
    time: "14:00",
    duration: "2 horas",
    location: "Centro comunitário · Vila Nova",
    audience: "Jovens e adultos",
    volunteerRole: "Apoio com informática",
    contact: "associacao@exemplo.com",
    demo: true
  },
  {
    id: "demo-horta",
    title: "Horta em pequenos espaços",
    description: "Aprenda o básico para cultivar temperos em vasos e outros espaços compactos.",
    category: "Meio ambiente",
    date: dateAfter(12),
    time: "10:00",
    duration: "1h30",
    location: "Praça do Ipê · Jardim Esperança",
    audience: "Todas as idades",
    volunteerRole: "Experiência com cultivo",
    contact: "associacao@exemplo.com",
    demo: true
  },
  {
    id: "demo-celular",
    title: "Fotografia com celular",
    description: "Explore enquadramento, luz natural e maneiras criativas de contar histórias.",
    category: "Arte e cultura",
    date: dateAfter(16),
    time: "15:30",
    duration: "2 horas",
    location: "Biblioteca do bairro · Centro",
    audience: "A partir de 14 anos",
    volunteerRole: "Apoio na organização",
    contact: "associacao@exemplo.com",
    demo: true
  }
];

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

let workshops = readStored(STORAGE_KEY, null);
if (!Array.isArray(workshops)) workshops = sampleWorkshops;
let signups = readStored(SIGNUPS_KEY, []);

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workshops));
  localStorage.setItem(SIGNUPS_KEY, JSON.stringify(signups));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
}

function formatDate(value) {
  return dateFormatter.format(new Date(`${value}T12:00:00`));
}

function formatLongDate(value) {
  const formatted = dateTimeFormatter.format(new Date(`${value}T12:00:00`));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function workshopCard(workshop) {
  const safe = Object.fromEntries(Object.entries(workshop).map(([key, value]) => [key, escapeHtml(value)]));
  return `
    <article class="workshop-card">
      <div class="card-top"><span class="category-tag">${safe.category}</span><time class="date-tag" datetime="${safe.date}">${formatDate(workshop.date)}</time></div>
      <h3>${safe.title}</h3>
      <p class="card-description">${safe.description}</p>
      <div class="card-details">
        <span class="card-detail"><span class="detail-icon" aria-hidden="true">⌖</span>${safe.location}</span>
        <span class="card-detail"><span class="detail-icon" aria-hidden="true">◷</span>${safe.time} · ${safe.duration}</span>
        <span class="card-detail"><span class="detail-icon" aria-hidden="true">◎</span>${safe.audience}</span>
        <span class="card-detail"><span class="detail-icon" aria-hidden="true">♧</span>${safe.demo ? "Exemplo" : "Vagas abertas"}</span>
      </div>
      <p class="volunteer-need">Procura <strong>${safe.volunteerRole}</strong></p>
      <button class="card-button" type="button" data-volunteer="${safe.id}">Quero me voluntariar <span aria-hidden="true">↗</span></button>
    </article>`;
}

function renderWorkshops() {
  const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
  const category = categoryFilter.value;
  const visibleWorkshops = workshops
    .filter((workshop) => !workshop.demo)
    .concat(workshops.filter((workshop) => workshop.demo))
    .filter((workshop) => !category || workshop.category === category)
    .filter((workshop) => !query || [workshop.title, workshop.description, workshop.category, workshop.location, workshop.audience, workshop.volunteerRole].some((value) => value.toLocaleLowerCase("pt-BR").includes(query)))
    .sort((first, second) => first.date.localeCompare(second.date));

  workshopList.innerHTML = visibleWorkshops.map(workshopCard).join("");
  document.querySelector("#workshop-count").textContent = visibleWorkshops.length;
  document.querySelector("#empty-state").hidden = visibleWorkshops.length > 0;
}

let toastTimeout;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 4200);
}

function openDialog(dialog) {
  if (!dialog.open) dialog.showModal();
}

document.querySelectorAll("[data-open-workshop]").forEach((button) => button.addEventListener("click", () => openDialog(workshopDialog)));
document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
searchInput.addEventListener("input", renderWorkshops);
categoryFilter.addEventListener("change", renderWorkshops);

workshopList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-volunteer]");
  if (!button) return;
  const workshop = workshops.find((item) => item.id === button.dataset.volunteer);
  if (!workshop) return;
  volunteerForm.dataset.workshopId = workshop.id;
  document.querySelector("#volunteer-context").textContent = `Sua inscrição é para “${workshop.title}”, em ${formatLongDate(workshop.date)}, às ${workshop.time}.`;
  openDialog(volunteerDialog);
});

workshopForm.elements.date.min = dateAfter(0);
workshopForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!workshopForm.reportValidity()) return;
  const formData = new FormData(workshopForm);
  workshops.push({ id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()), ...Object.fromEntries(formData), demo: false });
  saveState();
  renderWorkshops();
  workshopForm.reset();
  workshopDialog.close();
  showToast("Oficina publicada neste navegador.");
});

volunteerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!volunteerForm.reportValidity()) return;
  const formData = new FormData(volunteerForm);
  signups.push({ workshopId: volunteerForm.dataset.workshopId, ...Object.fromEntries(formData), createdAt: new Date().toISOString() });
  saveState();
  volunteerForm.reset();
  volunteerDialog.close();
  showToast("Inscrição salva neste navegador. Combine os próximos passos pelo contato da associação.");
});

document.querySelectorAll("dialog").forEach((dialog) => dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
}));

renderWorkshops();
