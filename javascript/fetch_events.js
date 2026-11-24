const API_BASE_URL =
  "https://apis.data.go.kr/B551011/EngService2/searchFestival2";

const d = new Date();
const year = d.getFullYear();
const month = String(d.getMonth() + 1).padStart(2, "0");
const day = String(d.getDate()).padStart(2, "0");

const yyyymmdd = `${year}${month}${day}`;

// Function to fetch events from the API. Events are filtered by the current date and a specific region code (lDongRegnCd=11 for Seoul).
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

// Display events in the event list (left) and on the map (right)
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
    // Separate the main title and Korean title from the event title
    var mainTitle = event.title;
    var koreanTitle = "";
    const match = mainTitle?.match(/^([^(]+?)\s*\(([^)]+)\)$/);
    if (match) {
      mainTitle = match[1].trim();
      koreanTitle = match[2].trim();
    }
    card.className = "event-card";
    if (typeof event._markerIndex === "number") {
      card.dataset.markerIndex = String(event._markerIndex);
    }
    // Create and append the title, Korean title, and address elements to the card
    const title = document.createElement("h3");
    title.className = "event-card__title";
    title.textContent = mainTitle || "Untitled Event";

    const koreanTitleElement = document.createElement("p");
    koreanTitleElement.className = "event-card__korean-title";
    koreanTitleElement.textContent = koreanTitle;

    const address = document.createElement("p");
    address.className = "event-card__address";
    address.textContent = event.addr1 || "Address unavailable";

    card.appendChild(title);
    if (koreanTitle) {
      card.appendChild(koreanTitleElement);
    }
    card.appendChild(address);
    // Add event date if available, formatting it as YYYY.MM.DD - YYYY.MM.DD
    if (event.eventstartdate || event.eventenddate) {
      const dateText = document.createElement("p");
      var eventStartDate = event.eventstartdate;
      var startYear = eventStartDate ? eventStartDate.substring(0, 4) : "";
      var startMonth = eventStartDate ? eventStartDate.substring(4, 6) : "";
      var startDay = eventStartDate ? eventStartDate.substring(6, 8) : "";
      var eventStartDateFormatted = `${startYear}.${startMonth}.${startDay}`;
      var eventEndDate = event.eventenddate;
      var endYear = eventEndDate ? eventEndDate.substring(0, 4) : "";
      var endMonth = eventEndDate ? eventEndDate.substring(4, 6) : "";
      var endDay = eventEndDate ? eventEndDate.substring(6, 8) : "";
      var eventEndDateFormatted = `${endYear}.${endMonth}.${endDay}`;
      dateText.className = "event-card__date";
      dateText.textContent =
        `${eventStartDateFormatted} - ${eventEndDateFormatted}`.trim();
      card.appendChild(dateText);
    }

    // Add click event listener to the card to focus on the corresponding marker on the map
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
