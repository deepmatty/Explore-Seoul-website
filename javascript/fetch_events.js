const API_BASE_URL =
  "https://apis.data.go.kr/B551011/EngService2/searchFestival2";

const d = new Date();
const year = d.getFullYear();
const month = String(d.getMonth() + 1).padStart(2, "0");
const day = String(d.getDate()).padStart(2, "0");

const yyyymmdd = `${year}${month}${day}`;

async function fetchEvents() {
  const API_KEY = CONFIG.EVENT_API_KEY;

  try {
    const response = await fetch(
      `${API_BASE_URL}?serviceKey=${API_KEY}&MobileOS=ETC&MobileApp=AppTest&_type=json&eventStartDate=${yyyymmdd}&numOfRows=100&pageNo=1&lDongRegnCd=11`,
    );
    if (!response.ok) {
      throw new Error(`Could not fetch events, status: ${response.status}`);
    }
    const data = await response.json();
    const rawItems = data.response?.body?.items?.item;
    const events = Array.isArray(rawItems)
      ? rawItems
      : rawItems
        ? [rawItems]
        : [];
    displayEvents(events);
  } catch (error) {
    console.error("Error fetching events:", error);
  }
}

async function displayEvents(events) {
  const eventList = document.getElementById("eventList");
  eventList.innerHTML = "";

  if (!Array.isArray(events) || events.length === 0) {
    eventList.innerHTML = "<p>No events found.</p>";
    return;
  }

  if (typeof displayEventsOnMap === "function") {
    displayEventsOnMap(events);
  } else {
    window.pendingEvents = events;
  }

  events.forEach((event) => {
    const card = document.createElement("article");
    card.className = "event-card";
    if (typeof event._markerIndex === "number") {
      card.dataset.markerIndex = String(event._markerIndex);
    }

    const title = document.createElement("h3");
    title.className = "event-card__title";
    title.textContent = event.title || "Untitled Event";

    const address = document.createElement("p");
    address.className = "event-card__address";
    address.textContent = event.addr1 || "Address unavailable";

    card.appendChild(title);
    card.appendChild(address);

    if (event.eventstartdate || event.eventenddate) {
      const dateText = document.createElement("p");
      dateText.className = "event-card__date";
      dateText.textContent =
        `${event.eventstartdate ?? ""} ~ ${event.eventenddate ?? ""}`.trim();
      card.appendChild(dateText);
    }

    card.addEventListener("click", () => {
      if (
        typeof event._markerIndex === "number" &&
        typeof focusItem === "function"
      ) {
        focusItem(event._markerIndex);
      }
    });

    eventList.appendChild(card);
  });
}
