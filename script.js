const STORAGE_KEY = "eastcsoPortalEvents";

const startingEvents = [
  {id:"eastcso-election-2026", title:"EASTCSO Leadership Elections", date:"2026-05-08", venue:"EASTC Campus", description:"Annual election of EASTCSO student leaders."},
  {id:"african-statistics-day-2026", title:"African Statistics Day", date:"2026-11-18", venue:"EASTC Campus", description:"Student and institutional activities marking African Statistics Day."},
  {id:"student-council-2026", title:"Student Council Meeting", date:"2026-11-19", venue:"To be announced", description:"Student Council discussion and institutional engagement."},
  {id:"graduation-2026", title:"12th EASTC Graduation Ceremony", date:"2026-11-27", venue:"EASTC Campus", description:"Graduation ceremony for eligible students; date is tentative."}
];

const announcements = [
  {title:"Inauguration of new leaders", date:"To be announced", text:"The inauguration date, time and venue will be communicated through official channels."},
  {title:"Use official communication channels", date:"Ongoing", text:"Students are encouraged to follow verified EASTCSO and EASTC notices."},
  {title:"Student services and concerns", date:"Monday–Friday", text:"Submit academic, welfare, accommodation and communication concerns to the relevant office."}
];

function escapeHtml(value) {
  return String(value)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function loadEvents() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(startingEvents));
    return [...startingEvents];
  }
  try { return JSON.parse(saved); }
  catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(startingEvents));
    return [...startingEvents];
  }
}

function storeEvents(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

function formatDate(value) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-GB", {
    day:"2-digit", month:"short", year:"numeric"
  }).format(new Date(value + "T00:00:00"));
}

function renderEvents() {
  const publicBody = document.getElementById("publicEventBody");
  const adminBody = document.getElementById("adminEventBody");
  const events = loadEvents().sort((a,b)=>a.date.localeCompare(b.date));

  if (publicBody) {
    publicBody.innerHTML = events.length ? events.map(item => `
      <tr>
        <td>${escapeHtml(item.title)}</td>
        <td>${formatDate(item.date)}</td>
        <td>${escapeHtml(item.venue)}</td>
        <td>${escapeHtml(item.description)}</td>
      </tr>`).join("") : '<tr><td colspan="4" class="empty">No events are available.</td></tr>';
  }

  if (adminBody) {
    adminBody.innerHTML = events.length ? events.map(item => `
      <tr>
        <td>${escapeHtml(item.title)}</td>
        <td>${formatDate(item.date)}</td>
        <td>${escapeHtml(item.venue)}</td>
        <td>${escapeHtml(item.description)}</td>
        <td><div class="actions">
          <button class="edit-btn" type="button" onclick="editEvent('${item.id}')">Edit</button>
          <button class="delete-btn" type="button" onclick="deleteEvent('${item.id}')">Delete</button>
        </div></td>
      </tr>`).join("") : '<tr><td colspan="5" class="empty">No events have been added.</td></tr>';
  }
}

const eventForm = document.getElementById("eventForm");
if (eventForm) {
  const eventId = document.getElementById("eventId");
  const eventTitle = document.getElementById("eventTitle");
  const eventDate = document.getElementById("eventDate");
  const eventVenue = document.getElementById("eventVenue");
  const eventDescription = document.getElementById("eventDescription");
  const saveButton = document.getElementById("saveEventButton");
  const cancelButton = document.getElementById("cancelEditButton");

  eventForm.addEventListener("submit", function(e) {
    e.preventDefault();
    const record = {
      id: eventId.value || `event-${Date.now()}`,
      title: eventTitle.value.trim(),
      date: eventDate.value,
      venue: eventVenue.value.trim(),
      description: eventDescription.value.trim()
    };
    const events = loadEvents();
    const index = events.findIndex(item => item.id === record.id);
    if (index >= 0) events[index] = record;
    else events.push(record);
    storeEvents(events);
    resetForm();
    renderEvents();
  });

  window.editEvent = function(id) {
    const selected = loadEvents().find(item => item.id === id);
    if (!selected) return;
    eventId.value = selected.id;
    eventTitle.value = selected.title;
    eventDate.value = selected.date;
    eventVenue.value = selected.venue;
    eventDescription.value = selected.description;
    saveButton.textContent = "Update Event";
    cancelButton.hidden = false;
    window.scrollTo({top:0, behavior:"smooth"});
  };

  window.deleteEvent = function(id) {
    const selected = loadEvents().find(item => item.id === id);
    if (!confirm(`Delete "${selected ? selected.title : "this event"}"?`)) return;
    storeEvents(loadEvents().filter(item => item.id !== id));
    resetForm();
    renderEvents();
  };

  function resetForm() {
    eventForm.reset();
    eventId.value = "";
    saveButton.textContent = "Add Event";
    cancelButton.hidden = true;
  }

  cancelButton.addEventListener("click", resetForm);
}

const announcementContainer = document.getElementById("announcementContainer");
if (announcementContainer) {
  announcementContainer.innerHTML = announcements.map(item => `
    <article class="announcement">
      <h3>${escapeHtml(item.title)}</h3>
      <time>${escapeHtml(item.date)}</time>
      <p>${escapeHtml(item.text)}</p>
    </article>`).join("");
}

const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", function(e) {
    e.preventDefault();
    document.getElementById("formMessage").textContent =
      "Your message has been recorded. Connect this form to PHP or a form service for actual delivery.";
    contactForm.reset();
  });
}

const menuButton = document.getElementById("menuButton");
const mainNav = document.getElementById("mainNav");
if (menuButton && mainNav) {
  menuButton.addEventListener("click", function() {
    const open = mainNav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}

renderEvents();
