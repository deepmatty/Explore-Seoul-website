var script = document.createElement("script");
script.type = "text/javascript";
const API_KEY = CONFIG.KAKAO_API_KEY;
script.src =
  "https://dapi.kakao.com/v2/maps/sdk.js?appkey=" + API_KEY + "&autoload=false";

// Load the Kakao Map and initialize the map
script.onload = function () {
  kakao.maps.load(function () {
    var userlat = 37.5665; // Default latitude (Seoul)
    var userlng = 126.978; // Default longitude (Seoul)
    var container = document.getElementById("mapContainer");
    var options = {
      center: new kakao.maps.LatLng(userlat, userlng),
      level: 3,
    };

    var map = new kakao.maps.Map(container, options);
    window.eventMap = map;
    // Set custom marker image for the user's location
    var imageSrc = "images/marker.png",
      imageSize = new kakao.maps.Size(32, 32),
      imageOption = { offset: new kakao.maps.Point(0, 0) };
    var markerImage = new kakao.maps.MarkerImage(
        imageSrc,
        imageSize,
        imageOption,
      ),
      markerPosition = new kakao.maps.LatLng(userlat, userlng);
    var userMarker = new kakao.maps.Marker({
      position: markerPosition,
      image: markerImage,
    });
    userMarker.setMap(window.eventMap);
    // Try to get the user's current location and update the map center and user marker position
    navigator.geolocation.getCurrentPosition(
      function (position) {
        userlat = position.coords.latitude;
        userlng = position.coords.longitude;

        var userPosition = new kakao.maps.LatLng(userlat, userlng);
        userMarker.setPosition(userPosition);
        window.eventMap.setCenter(userPosition);
        userMarker.setMap(window.eventMap);
      },
      function (error) {
        console.warn("Could not get the user's location:", error);
      },
    );
    // Initialize global variables for markers and info windows
    window.eventMarkers = [];
    window.eventMarkerData = [];
    var eventInfoWindow = new kakao.maps.CustomOverlay({
      zIndex: 10,
      yAnchor: 1.2,
    });
    window.eventInfoWindow = eventInfoWindow;

    kakao.maps.event.addListener(window.eventMap, "click", function () {
      window.eventInfoWindow.setMap(null);
    });
    // Function to display events on the map with markers and info windows
    window.displayEventsOnMap = function (events) {
      window.eventItems = events;
      window.eventMarkers.forEach(function (marker) {
        marker.setMap(null);
      });
      window.eventMarkers = [];
      window.eventMarkerData = [];
      window.eventInfoWindow.setMap(null);

      var bounds = new kakao.maps.LatLngBounds();
      var markerCount = 0;

      events.forEach(function (event) {
        var longitude = Number(event.mapx);
        var latitude = Number(event.mapy);

        if (
          !Number.isFinite(longitude) ||
          !Number.isFinite(latitude) ||
          longitude === 0 ||
          latitude === 0
        ) {
          delete event._markerIndex;
          return;
        }

        var position = new kakao.maps.LatLng(latitude, longitude);
        var marker = new kakao.maps.Marker({
          position: position,
        });

        marker.setMap(window.eventMap);
        event._markerIndex = markerCount;
        window.eventMarkers.push(marker);
        window.eventMarkerData.push({ marker: marker, event: event });

        kakao.maps.event.addListener(marker, "click", function () {
          window.focusEvent(event);
        });

        bounds.extend(position);
        markerCount += 1;
      });

      if (markerCount > 0) {
        if (markerCount === 1) {
          window.eventMap.setLevel(3);
          window.eventMap.setCenter(bounds.getNorthEast());
        } else {
          window.eventMap.setBounds(bounds);
        }
      }

      var cards = document.querySelectorAll(".event-card");
      events.forEach(function (event, eventIndex) {
        if (typeof event._markerIndex === "number" && cards[eventIndex]) {
          cards[eventIndex].dataset.markerIndex = String(event._markerIndex);
        }
      });

      window.pendingEvents = null;
    };

    // Function to focus on a specific event
    window.focusEvent = function (event) {
      var markerData = window.eventMarkerData.find(function (item) {
        return item.event === event;
      });

      if (!markerData) {
        return;
      }

      window.focusItem(markerData.event._markerIndex);
    };
    // Function to focus on a specific marker by its index
    window.focusItem = function (markerIndex) {
      var markerData = window.eventMarkerData.find(function (item) {
        return item.event._markerIndex === markerIndex;
      });
      if (!markerData) {
        return;
      }

      var marker = markerData.marker;
      var event = markerData.event;

      var position = marker.getPosition();
      window.eventMap.setLevel(3);
      window.eventMap.panTo(position);

      var infoContent = document.createElement("div");
      infoContent.className = "overlaybox";

      var title = document.createElement("strong");
      title.className = "boxtitle";
      var mainTitle = event.title;
      var koreanTitle = "";
      const match = mainTitle?.match(/^([^(]+?)\s*\(([^)]+)\)$/);
      if (match) {
        mainTitle = match[1].trim();
        koreanTitle = match[2].trim();
      }
      title.textContent = event ? mainTitle : "Event";

      var details = document.createElement("ul");
      var detailRow = document.createElement("li");
      var address = document.createElement("span");
      address.className = "address";
      address.textContent = event && event.addr1 ? event.addr1 : "";

      infoContent.appendChild(title);
      detailRow.appendChild(address);
      details.appendChild(detailRow);
      infoContent.appendChild(details);
      window.eventInfoWindow.setContent(infoContent);
      window.eventInfoWindow.setPosition(position);
      window.eventInfoWindow.setMap(window.eventMap);

      window.displayInfoOverlay(event);
    };
    // Function to display the event details overlay when an event card  or marker is clicked
    window.displayInfoOverlay = function (event) {
      var eventList = document.getElementById("eventList");
      if (eventList) {
        eventList.style.display = "none";
      }

      var existingOverlay = document.getElementById("selectedEventOverlay");
      if (existingOverlay) {
        existingOverlay.remove();
      }

      var overlay = document.createElement("div");
      overlay.id = "selectedEventOverlay";
      overlay.className = "info-overlay";

      var closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.className = "info-overlay_close-button";
      closeButton.setAttribute("aria-label", "Close event details");

      closeButton.addEventListener("click", function () {
        overlay.remove();
        if (eventList) {
          eventList.style.display = "";
        }
      });
      var mainTitle = event.title;
      var koreanTitle = "";
      const match = mainTitle?.match(/^([^(]+?)\s*\(([^)]+)\)$/);
      if (match) {
        mainTitle = match[1].trim();
        koreanTitle = match[2].trim();
      }
      var title = document.createElement("strong");
      title.className = "title";
      title.textContent = mainTitle || "Untitled Event";

      var details = document.createElement("ul");

      const koreanTitleElement = document.createElement("p");
      koreanTitleElement.className = "event-card__korean-title";
      koreanTitleElement.textContent = koreanTitle;
      details.appendChild(koreanTitleElement);

      // Display the event address if available
      if (event.addr1) {
        var addressRow = document.createElement("li");
        var address = document.createElement("span");
        address.className = "address";
        address.textContent = event.addr1;
        addressRow.appendChild(address);
        details.appendChild(addressRow);
      }

      // Display the event dates if available
      if (event.eventstartdate || event.eventenddate) {
        var dateRow = document.createElement("li");
        var date = document.createElement("span");
        date.className = "details";
        // Format the date as YYYY.MM.DD - YYYY.MM.DD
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
        date.textContent =
          `${eventStartDateFormatted} - ${eventEndDateFormatted}`.trim();
        dateRow.appendChild(date);
        details.appendChild(dateRow);
      }

      // Make a button that redirects to kakao map with the event location
      if (event.mapx && event.mapy) {
        var mapButtonRow = document.createElement("li");
        var mapButton = document.createElement("button");
        mapButton.type = "button";
        mapButton.className = "map-button";
        mapButton.textContent = "Directions";
        mapButton.addEventListener("click", function () {
          var kakaoMapUrl = `https://map.kakao.com/link/map/${event.title},${event.mapy},${event.mapx}`;
          window.open(kakaoMapUrl, "_blank");
        });
        mapButtonRow.appendChild(mapButton);
        details.appendChild(mapButtonRow);
      }

      //add image if available
      if (event.firstimage || event.firstimage2) {
        var imageRow = document.createElement("li");
        var imageContainer = document.createElement("div");
        imageContainer.className = "img-container";
        var image = document.createElement("img");
        image.src = event.firstimage || event.firstimage2;
        image.alt = event.title || "Event Image";
        imageContainer.appendChild(image);
        imageRow.appendChild(imageContainer);
        details.appendChild(imageRow);
      }

      overlay.appendChild(closeButton);
      overlay.appendChild(title);
      overlay.appendChild(details);
      document.getElementById("infoContainer").appendChild(overlay);
    };

    if (window.pendingEvents) {
      window.displayEventsOnMap(window.pendingEvents);
    }
  });
};
document.head.appendChild(script);
