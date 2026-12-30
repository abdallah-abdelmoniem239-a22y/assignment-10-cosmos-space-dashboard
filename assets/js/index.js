// 1. Navigation & Mobile Sidebar
var navLinks = document.querySelectorAll(".nav-link");
var sections = document.querySelectorAll(".app-section");
var sidebar = document.getElementById("sidebar");
var sidebarToggle = document.getElementById("sidebar-toggle");

function switchSection(sectionId) {
  for (var i = 0; i < sections.length; i++) {
    if (sections[i].id === sectionId) {
      sections[i].classList.remove("hidden");
    } else {
      sections[i].classList.add("hidden");
    }
  }

  for (var j = 0; j < navLinks.length; j++) {
    var linkSection = navLinks[j].getAttribute("data-section");
    if (linkSection === sectionId) {
      navLinks[j].classList.add("bg-blue-500/10", "text-blue-400");
      navLinks[j].classList.remove("text-slate-300", "hover:bg-slate-800");
    } else {
      navLinks[j].classList.remove("bg-blue-500/10", "text-blue-400");
      navLinks[j].classList.add("text-slate-300", "hover:bg-slate-800");
    }
  }

  if (sidebar) {
    sidebar.classList.remove("sidebar-open");
  }
}

for (var i = 0; i < navLinks.length; i++) {
  navLinks[i].addEventListener("click", function (e) {
    e.preventDefault();
    var targetSection = this.getAttribute("data-section");
    switchSection(targetSection);
  });
}

if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener("click", function () {
    sidebar.classList.toggle("sidebar-open");
  });
}

// 2. Today in Space (NASA APOD API)
var NASA_API_KEY = "PGmwqpMg6FJhCcmzcmkR9wcRwtQnLH9QhNbT8BPJ";
var apodDateText = document.getElementById("apod-date");
var apodDateInput = document.getElementById("apod-date-input");
var dateInputWrapper = document.querySelector(".date-input-wrapper");
var loadDateBtn = document.getElementById("load-date-btn");
var todayApodBtn = document.getElementById("today-apod-btn");
var apodLoading = document.getElementById("apod-loading");
var apodImage = document.getElementById("apod-image");
var apodImageContainer = document.getElementById("apod-image-container");
var apodTitle = document.getElementById("apod-title");
var apodDateDetail = document.getElementById("apod-date-detail");
var apodExplanation = document.getElementById("apod-explanation");
var apodCopyright = document.getElementById("apod-copyright");
var apodDateInfo = document.getElementById("apod-date-info");
var apodMediaType = document.getElementById("apod-media-type");

var currentHdUrl = "";

function formatDisplayDate(dateStr) {
  var dateObj = new Date(dateStr + "T00:00:00");
  return dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getTodayISO() {
  var now = new Date();
  var year = now.getFullYear();
  var month = String(now.getMonth() + 1).padStart(2, "0");
  var day = String(now.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

var todayISO = getTodayISO();
if (apodDateInput) {
  apodDateInput.max = todayISO;
  apodDateInput.value = todayISO;
  if (dateInputWrapper) {
    dateInputWrapper.setAttribute("data-date", formatDisplayDate(todayISO));
    var innerSpan = dateInputWrapper.querySelector("span");
    if (innerSpan) innerSpan.style.display = "none";
  }
}

async function fetchAPOD(date) {
  var url = "https://api.nasa.gov/planetary/apod?api_key=" + NASA_API_KEY;
  if (date) {
    url += "&date=" + date;
  }

  if (apodLoading) apodLoading.classList.remove("hidden");
  if (apodImage) apodImage.classList.add("hidden");
  var oldError = document.getElementById("apod-error-box");
  if (oldError) oldError.remove();

  if (apodDateText)
    apodDateText.textContent = "Astronomy Picture of the Day - Loading...";
  if (apodTitle) apodTitle.textContent = "Loading...";
  if (apodDateDetail) {
    apodDateDetail.innerHTML =
      '<i class="far fa-calendar mr-2"></i>Loading...';
  }
  if (apodExplanation) apodExplanation.textContent = "Loading description...";
  if (apodCopyright) apodCopyright.textContent = "";
  if (apodDateInfo) apodDateInfo.textContent = "Loading...";
  if (apodMediaType) apodMediaType.textContent = "Image";

  try {
    var response = await fetch(url);
    if (!response.ok) {
      throw new Error("Failed to fetch NASA APOD");
    }
    var data = await response.json();

    if (apodDateText) {
      apodDateText.textContent =
        "Astronomy Picture of the Day - " + formatDisplayDate(data.date);
    }
    if (apodTitle) apodTitle.textContent = data.title || "Untitled";
    if (apodDateDetail) {
      apodDateDetail.innerHTML =
        '<i class="far fa-calendar mr-2"></i>' + data.date;
    }
    if (apodExplanation) apodExplanation.textContent = data.explanation || "";
    if (apodCopyright) {
      apodCopyright.textContent = data.copyright
        ? "© " + data.copyright
        : "© NASA/JPL";
    }
    if (apodDateInfo) apodDateInfo.textContent = data.date;
    if (apodMediaType) {
      apodMediaType.textContent =
        data.media_type === "video" ? "Video" : "Image";
    }

    currentHdUrl = data.hdurl || data.url || "";
    if (apodImage) {
      apodImage.src = data.url || "./assets/images/placeholder.webp";
      apodImage.alt = data.title || "Astronomy Picture of the Day";
      apodImage.classList.remove("hidden");
    }
  } catch (error) {
    if (apodImage) apodImage.classList.add("hidden");
    var errorDiv = document.createElement("div");
    errorDiv.id = "apod-error-box";
    errorDiv.className = "text-center p-6";
    errorDiv.innerHTML =
      '<i class="fas fa-exclamation-triangle text-4xl text-red-400 mb-3"></i>' +
      '<p class="text-slate-200 font-semibold mb-1">Failed to load today\'s image</p>' +
      '<p class="text-slate-400 text-sm">Please try again later</p>';
    if (apodImageContainer) apodImageContainer.appendChild(errorDiv);
  } finally {
    if (apodLoading) apodLoading.classList.add("hidden");
  }
}

if (apodDateInput) {
  apodDateInput.addEventListener("change", function () {
    if (dateInputWrapper && this.value) {
      dateInputWrapper.setAttribute("data-date", formatDisplayDate(this.value));
    }
  });
}

if (loadDateBtn) {
  loadDateBtn.addEventListener("click", function () {
    var selectedDate = apodDateInput.value;
    if (selectedDate) {
      fetchAPOD(selectedDate);
    }
  });
}

if (todayApodBtn) {
  todayApodBtn.addEventListener("click", function () {
    apodDateInput.value = todayISO;
    if (dateInputWrapper) {
      dateInputWrapper.setAttribute("data-date", formatDisplayDate(todayISO));
    }
    fetchAPOD(todayISO);
  });
}

var fullResBtn = apodImageContainer
  ? apodImageContainer.querySelector("button")
  : null;
if (fullResBtn) {
  fullResBtn.addEventListener("click", function () {
    if (currentHdUrl) {
      window.open(currentHdUrl, "_blank");
    }
  });
}

// 3. Launches (SpaceDevs Launches API)
var featuredLaunchContainer = document.getElementById("featured-launch");
var launchesGrid = document.getElementById("launches-grid");
var launchesCount = document.getElementById("launches-count");
var launchesCountMobile = document.getElementById("launches-count-mobile");

var countryNames = {
  USA: "United States of America",
  CHN: "China",
  RUS: "Russia",
  IND: "India",
  JPN: "Japan",
  FRA: "France",
  GUF: "French Guiana",
  NZL: "New Zealand",
  KAZ: "Kazakhstan",
  KOR: "South Korea",
};

var fallbackLaunches = [
  {
    name: "Starship | Integrated Flight Test",
    net: "2027-01-15T12:00:00Z",
    status: { abbrev: "Go" },
    launch_service_provider: { name: "SpaceX" },
    rocket: { configuration: { name: "Starship" } },
    pad: {
      name: "Orbital Launch Mount A",
      location: { name: "Starbase, Texas", country_code: "USA" },
    },
    mission: {
      description:
        "Integrated flight test of the heavy-lift Starship and Super Heavy booster launch vehicle developed by SpaceX.",
    },
    image:
      "https://images.unsplash.com/photo-1517976487492-5750f3195933?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Falcon 9 Block 5 | Starlink Group 10-12",
    net: "2027-01-18T23:00:00Z",
    status: { abbrev: "Go" },
    launch_service_provider: { name: "SpaceX" },
    rocket: { configuration: { name: "Falcon 9" } },
    pad: {
      name: "LC-39A",
      location: { name: "Kennedy Space Center, FL", country_code: "USA" },
    },
    mission: {
      description: "A batch of satellites for the Starlink mega-constellation.",
    },
    image:
      "https://images.unsplash.com/photo-1541185933-ef5d8ed016c2?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Electron | Dedicated Earth Observation",
    net: "2027-01-22T09:15:00Z",
    status: { abbrev: "TBC" },
    launch_service_provider: { name: "Rocket Lab" },
    rocket: { configuration: { name: "Electron" } },
    pad: {
      name: "Launch Complex 1",
      location: { name: "Mahia Peninsula, New Zealand", country_code: "NZL" },
    },
    mission: {
      description: "Small satellite deployment mission to low Earth orbit.",
    },
    image:
      "https://images.unsplash.com/photo-1457364559154-aa2644600ebb?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Ariane 62 | Commercial Payload",
    net: "2027-02-05T14:30:00Z",
    status: { abbrev: "TBD" },
    launch_service_provider: { name: "Arianespace" },
    rocket: { configuration: { name: "Ariane 62" } },
    pad: {
      name: "ELA-4",
      location: { name: "Guiana Space Centre", country_code: "GUF" },
    },
    mission: {
      description: "European Space Agency heavy-lift commercial payload launch.",
    },
    image:
      "https://images.unsplash.com/photo-1516849841032-87cbac4d88f7?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Falcon 9 Block 5 | USSF-494",
    net: "2027-02-10T18:00:00Z",
    status: { abbrev: "Go" },
    launch_service_provider: { name: "SpaceX" },
    rocket: { configuration: { name: "Falcon 9" } },
    pad: {
      name: "SLC-40",
      location: { name: "Cape Canaveral SFS, FL", country_code: "USA" },
    },
    mission: {
      description: "Classified mission for the United States Space Force.",
    },
    image:
      "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Vulcan VC2 | National Security Mission",
    net: "2027-02-14T07:45:00Z",
    status: { abbrev: "TBC" },
    launch_service_provider: { name: "United Launch Alliance" },
    rocket: { configuration: { name: "Vulcan Centaur" } },
    pad: {
      name: "SLC-41",
      location: { name: "Cape Canaveral SFS, FL", country_code: "USA" },
    },
    mission: {
      description: "Heavy-lift launch carrying defense communications payload.",
    },
    image:
      "https://images.unsplash.com/photo-1518364538800-6bae3c2ea0f2?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Long March 5 | Lunar Relay Sat",
    net: "2027-02-20T03:20:00Z",
    status: { abbrev: "TBC" },
    launch_service_provider: { name: "CASC" },
    rocket: { configuration: { name: "Long March 5" } },
    pad: {
      name: "LC-101",
      location: { name: "Wenchang Space Launch Site", country_code: "CHN" },
    },
    mission: {
      description: "Lunar communications relay satellite deployment.",
    },
    image:
      "https://images.unsplash.com/photo-1517976384346-3136801d605d?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "Soyuz 2.1a | Progress MS Cargo",
    net: "2027-02-25T11:10:00Z",
    status: { abbrev: "Go" },
    launch_service_provider: { name: "Roscosmos" },
    rocket: { configuration: { name: "Soyuz 2.1a" } },
    pad: {
      name: "Site 31/6",
      location: { name: "Baikonur Cosmodrome", country_code: "KAZ" },
    },
    mission: {
      description: "Resupply cargo mission to the International Space Station.",
    },
    image:
      "https://images.unsplash.com/photo-1454789548928-9efd52dc4031?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "H3-24 | Earth Observation Sat",
    net: "2027-03-01T01:30:00Z",
    status: { abbrev: "TBD" },
    launch_service_provider: { name: "JAXA" },
    rocket: { configuration: { name: "H3" } },
    pad: {
      name: "LP-2",
      location: { name: "Tanegashima Space Center", country_code: "JPN" },
    },
    mission: {
      description: "Next-generation Japanese Earth observation satellite.",
    },
    image:
      "https://images.unsplash.com/photo-1444703686981-a3abbc4d4fe3?auto=format&fit=crop&w=1000&q=80",
  },
  {
    name: "PSLV-XL | NavIC Navigation Sat",
    net: "2027-03-06T05:00:00Z",
    status: { abbrev: "TBD" },
    launch_service_provider: { name: "ISRO" },
    rocket: { configuration: { name: "PSLV-XL" } },
    pad: {
      name: "FLP",
      location: { name: "Satish Dhawan Space Centre", country_code: "IND" },
    },
    mission: {
      description: "Regional navigation satellite constellation expansion.",
    },
    image:
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1000&q=80",
  },
];

function getStatusTextClass(abbrev) {
  if (abbrev === "Go") return "text-green-400";
  if (abbrev === "TBC") return "text-yellow-400";
  return "text-blue-400";
}

function getStatusBadgeClass(abbrev) {
  if (abbrev === "Go") return "bg-green-500/90 text-white";
  if (abbrev === "TBC") return "bg-yellow-500/90 text-white";
  return "bg-blue-500/90 text-white";
}

function renderFeaturedLaunch(launch) {
  if (!featuredLaunchContainer || !launch) return;

  var launchDate = new Date(launch.net);
  var formattedDate = launchDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  var formattedTime =
    launchDate.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
    }) + " UTC";

  var agencyName = launch.launch_service_provider
    ? launch.launch_service_provider.name
    : "Unknown Agency";
  var rocketName =
    launch.rocket && launch.rocket.configuration
      ? launch.rocket.configuration.name
      : "Unknown Rocket";
  var locationName =
    launch.pad && launch.pad.location ? launch.pad.location.name : "TBD";
  var countryCode =
    launch.pad && launch.pad.location
      ? launch.pad.location.country_code
      : "N/A";
  var fullCountry = countryNames[countryCode] || countryCode;
  var description = launch.mission
    ? launch.mission.description
    : "No mission description available.";
  var statusAbbrev = launch.status ? launch.status.abbrev : "TBD";
  var imageUrl = launch.image || "";

  featuredLaunchContainer.innerHTML =
    '<div class="relative bg-slate-800/30 border border-slate-700 rounded-3xl overflow-hidden group hover:border-blue-500/50 transition-all">' +
    '<div class="absolute inset-0 bg-linear-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 opacity-0 group-hover:opacity-100 transition-opacity"></div>' +
    '<div class="relative grid grid-cols-1 lg:grid-cols-2 gap-6 p-8">' +
    '<div class="flex flex-col justify-between">' +
    "<div>" +
    '<div class="flex items-center gap-4 mb-4">' +
    '<span class="px-4 py-1.5 bg-blue-500/20 text-blue-400 rounded-full text-sm font-semibold flex items-center gap-2">' +
    '<i class="fas fa-star"></i> Featured Launch</span>' +
    '<span class="text-sm font-semibold ' +
    getStatusTextClass(statusAbbrev) +
    '">' +
    statusAbbrev +
    "</span></div>" +
    '<h3 class="text-3xl font-bold mb-3 leading-tight">' +
    launch.name +
    "</h3>" +
    '<div class="flex flex-col xl:flex-row xl:items-center gap-4 mb-6 text-slate-400">' +
    '<div class="flex items-center gap-2"><i class="fas fa-building"></i><span>' +
    agencyName +
    "</span></div>" +
    '<div class="flex items-center gap-2"><i class="fas fa-rocket"></i><span>' +
    rocketName +
    "</span></div></div>" +
    '<div class="grid xl:grid-cols-2 gap-4 mb-6">' +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-calendar"></i> Launch Date</p><p class="font-semibold">' +
    formattedDate +
    "</p></div>" +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-clock"></i> Launch Time</p><p class="font-semibold">' +
    formattedTime +
    "</p></div>" +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-map-marker-alt"></i> Location</p><p class="font-semibold text-sm">' +
    locationName +
    "</p></div>" +
    '<div class="bg-slate-900/50 rounded-xl p-4"><p class="text-xs text-slate-400 mb-1 flex items-center gap-2"><i class="fas fa-globe"></i> Country</p><p class="font-semibold">' +
    fullCountry +
    "</p></div></div>" +
    '<p class="text-slate-300 leading-relaxed mb-6">' +
    description +
    "</p></div>" +
    '<div class="flex flex-col md:flex-row gap-3">' +
    '<button class="flex-1 px-6 py-3 bg-blue-500 rounded-xl hover:bg-blue-600 transition-colors font-semibold flex items-center justify-center gap-2">' +
    '<i class="fas fa-info-circle"></i> View Full Details</button>' +
    '<div class="flex gap-2">' +
    '<button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>' +
    '<button class="px-4 py-3 bg-slate-700 rounded-xl hover:bg-slate-600 transition-colors"><i class="fas fa-bell"></i></button>' +
    "</div></div></div>" +
    '<div class="relative"><div class="relative h-full min-h-[400px] rounded-2xl overflow-hidden bg-slate-900/50 flex items-center justify-center">' +
    (imageUrl
      ? '<img src="' +
        imageUrl +
        '" alt="' +
        launch.name +
        '" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />'
      : '<i class="fas fa-rocket text-9xl text-slate-700/50"></i>') +
    '<div class="absolute inset-0 bg-linear-to-t from-slate-900 via-transparent to-transparent"></div>' +
    "</div></div></div></div>";
}

function renderLaunchesGrid(launches) {
  if (!launchesGrid) return;
  var html = "";

  for (var i = 0; i < launches.length; i++) {
    var launch = launches[i];
    var launchDate = new Date(launch.net);
    var formattedDate = launchDate.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    var formattedTime =
      launchDate.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "UTC",
      }) + " UTC";

    var agencyName = launch.launch_service_provider
      ? launch.launch_service_provider.name
      : "Unknown Agency";
    var rocketName =
      launch.rocket && launch.rocket.configuration
        ? launch.rocket.configuration.name
        : "Unknown Rocket";
    var padName = launch.pad ? launch.pad.name : "TBD";
    var statusAbbrev = launch.status ? launch.status.abbrev : "TBD";
    var imageUrl = launch.image || "";

    html +=
      '<div class="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden hover:border-blue-500/30 transition-all group cursor-pointer">' +
      '<div class="relative h-48 bg-slate-900/50 flex items-center justify-center overflow-hidden">' +
      (imageUrl
        ? '<img src="' +
          imageUrl +
          '" alt="' +
          launch.name +
          '" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />'
        : '<i class="fas fa-rocket text-5xl text-slate-700"></i>') +
      '<div class="absolute top-3 right-3">' +
      '<span class="px-3 py-1 backdrop-blur-sm rounded-full text-xs font-semibold ' +
      getStatusBadgeClass(statusAbbrev) +
      '">' +
      statusAbbrev +
      "</span></div></div>" +
      '<div class="p-5">' +
      '<div class="mb-3">' +
      '<h4 class="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-400 transition-colors">' +
      launch.name +
      "</h4>" +
      '<p class="text-sm text-slate-400 flex items-center gap-2"><i class="fas fa-building text-xs"></i>' +
      agencyName +
      "</p></div>" +
      '<div class="space-y-2 mb-4">' +
      '<div class="flex items-center gap-2 text-sm"><i class="fas fa-calendar text-slate-500 w-4"></i><span class="text-slate-300">' +
      formattedDate +
      "</span></div>" +
      '<div class="flex items-center gap-2 text-sm"><i class="fas fa-clock text-slate-500 w-4"></i><span class="text-slate-300">' +
      formattedTime +
      "</span></div>" +
      '<div class="flex items-center gap-2 text-sm"><i class="fas fa-rocket text-slate-500 w-4"></i><span class="text-slate-300">' +
      rocketName +
      "</span></div>" +
      '<div class="flex items-center gap-2 text-sm"><i class="fas fa-map-marker-alt text-slate-500 w-4"></i><span class="text-slate-300 line-clamp-1">' +
      padName +
      "</span></div></div>" +
      '<div class="flex items-center gap-2 pt-4 border-t border-slate-700">' +
      '<button class="flex-1 px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors text-sm font-semibold">Details</button>' +
      '<button class="px-3 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"><i class="far fa-heart"></i></button>' +
      "</div></div></div>";
  }

  launchesGrid.innerHTML = html;
}

async function fetchLaunches() {
  var launches = [];
  var cacheKey = "cosmos_launches_cache";
  var cacheTimeKey = "cosmos_launches_time";
  var oneHour = 60 * 60 * 1000;

  try {
    var cachedData = localStorage.getItem(cacheKey);
    var cachedTime = localStorage.getItem(cacheTimeKey);

    if (cachedData && cachedTime && Date.now() - Number(cachedTime) < oneHour) {
      launches = JSON.parse(cachedData);
    } else {
      var response = await fetch(
        "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=10"
      );
      if (!response.ok) {
        throw new Error("Failed to fetch launches");
      }
      var data = await response.json();
      launches = data.results || [];
      if (launches.length > 0) {
        localStorage.setItem(cacheKey, JSON.stringify(launches));
        localStorage.setItem(cacheTimeKey, String(Date.now()));
      }
    }
  } catch (error) {
    launches = fallbackLaunches;
  }

  if (launchesCount) launchesCount.textContent = launches.length + " Launches";
  if (launchesCountMobile) launchesCountMobile.textContent = launches.length;

  if (launches.length > 0) {
    renderFeaturedLaunch(launches[0]);
    renderLaunchesGrid(launches.slice(1));
  }
}

// 4. Planets (Solar System OpenData API)
var allPlanets = [];
var planetOrder = [
  "uranus",
  "neptune",
  "jupiter",
  "mars",
  "mercury",
  "saturn",
  "earth",
  "venus",
];

var planetMeta = {
  uranus: {
    color: "#06b6d4",
    type: "Ice Giant",
    badgeStyle:
      "background-color: rgba(59, 130, 246, 0.2); color: #60a5fa; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "14.536",
    description:
      "Uranus is the seventh planet from the Sun. It has the third-largest planetary radius and fourth-largest planetary mass in the Solar System. Uranus is unique in that it rotates on its side.",
  },
  neptune: {
    color: "#2563eb",
    type: "Ice Giant",
    badgeStyle:
      "background-color: rgba(59, 130, 246, 0.2); color: #60a5fa; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "17.148",
    description:
      "Neptune is the eighth and farthest known planet from the Sun in the Solar System. It is the fourth-largest planet by diameter and the third-most-massive planet.",
  },
  jupiter: {
    color: "#fb923c",
    type: "Gas Giant",
    badgeStyle:
      "background-color: rgba(168, 85, 247, 0.2); color: #c084fc; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "317.829",
    description:
      "Jupiter is the fifth planet from the Sun and the largest in the Solar System. It is a gas giant with a mass one-thousandth that of the Sun, but two-and-a-half times that of all the other planets combined.",
  },
  mars: {
    color: "#ef4444",
    type: "Terrestrial",
    badgeStyle:
      "background-color: rgba(249, 115, 22, 0.2); color: #fb923c; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "0.107",
    description:
      "Mars is the fourth planet from the Sun and the second-smallest planet in the Solar System, being larger than only Mercury.",
  },
  mercury: {
    color: "#eab308",
    type: "Terrestrial",
    badgeStyle:
      "background-color: rgba(249, 115, 22, 0.2); color: #fb923c; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "0.055",
    description:
      "Mercury is the smallest planet in the Solar System and the closest to the Sun. Its orbit around the Sun takes 87.97 Earth days, the shortest of all the planets in the Solar System.",
  },
  saturn: {
    color: "#facc15",
    type: "Gas Giant",
    badgeStyle:
      "background-color: rgba(168, 85, 247, 0.2); color: #c084fc; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "95.161",
    description:
      "Saturn is the sixth planet from the Sun and the second-largest in the Solar System, after Jupiter. It is a gas giant with an average radius of about nine and a half times that of Earth.",
  },
  earth: {
    color: "#3b82f6",
    type: "Terrestrial",
    badgeStyle:
      "background-color: rgba(249, 115, 22, 0.2); color: #fb923c; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "1.000",
    description:
      "Earth is the third planet from the Sun and the only astronomical object known to harbor life. About 29% of Earth's surface is land consisting of continents and islands. The remaining 71% is covered with water.",
  },
  venus: {
    color: "#f97316",
    type: "Terrestrial",
    badgeStyle:
      "background-color: rgba(249, 115, 22, 0.2); color: #fb923c; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    earthMass: "0.815",
    description:
      "Venus is the second planet from the Sun. It is sometimes called Earth's sister planet because of their similar size, mass, proximity to the Sun, and bulk composition.",
  },
};

var fallbackPlanets = [
  {
    englishName: "Uranus",
    semimajorAxis: 2872460000,
    meanRadius: 25362,
    mass: { massValue: 8.681, massExponent: 25 },
    density: 1.27,
    sideralOrbit: 30688.5,
    sideralRotation: -17.24,
    moons: new Array(27),
    gravity: 8.69,
    discoveredBy: "William Herschel",
    discoveryDate: "13/03/1781",
    bodyType: "Planet",
    vol: { volValue: 6.833, volExponent: 13 },
    perihelion: 2741300000,
    aphelion: 3003620000,
    eccentricity: 0.0457,
    inclination: 0.772,
    axialTilt: 97.77,
    avgTemp: 76,
    escape: 21300,
  },
  {
    englishName: "Neptune",
    semimajorAxis: 4495060000,
    meanRadius: 24622,
    mass: { massValue: 1.024, massExponent: 26 },
    density: 1.638,
    sideralOrbit: 60182,
    sideralRotation: 16.11,
    moons: new Array(14),
    gravity: 11.15,
    discoveredBy: "Urbain Le Verrier",
    discoveryDate: "23/09/1846",
    bodyType: "Planet",
    vol: { volValue: 6.254, volExponent: 13 },
    perihelion: 4444450000,
    aphelion: 4545670000,
    eccentricity: 0.0113,
    inclination: 1.769,
    axialTilt: 28.32,
    avgTemp: 72,
    escape: 23500,
  },
  {
    englishName: "Jupiter",
    semimajorAxis: 778570000,
    meanRadius: 69911,
    mass: { massValue: 1.898, massExponent: 27 },
    density: 1.326,
    sideralOrbit: 4332.59,
    sideralRotation: 9.93,
    moons: new Array(95),
    gravity: 24.79,
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    vol: { volValue: 1.431, volExponent: 15 },
    perihelion: 740520000,
    aphelion: 816620000,
    eccentricity: 0.0489,
    inclination: 1.303,
    axialTilt: 3.13,
    avgTemp: 165,
    escape: 59500,
  },
  {
    englishName: "Mars",
    semimajorAxis: 227939200,
    meanRadius: 3389.5,
    mass: { massValue: 6.417, massExponent: 23 },
    density: 3.933,
    sideralOrbit: 686.98,
    sideralRotation: 24.62,
    moons: new Array(2),
    gravity: 3.721,
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    vol: { volValue: 1.632, volExponent: 11 },
    perihelion: 206650000,
    aphelion: 249261000,
    eccentricity: 0.0934,
    inclination: 1.85,
    axialTilt: 25.19,
    avgTemp: 210,
    escape: 5027,
  },
  {
    englishName: "Mercury",
    semimajorAxis: 57909050,
    meanRadius: 2439.7,
    mass: { massValue: 3.301, massExponent: 23 },
    density: 5.427,
    sideralOrbit: 87.97,
    sideralRotation: 1407.6,
    moons: [],
    gravity: 3.7,
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    vol: { volValue: 6.083, volExponent: 10 },
    perihelion: 46001200,
    aphelion: 69816900,
    eccentricity: 0.2056,
    inclination: 7.0,
    axialTilt: 0.03,
    avgTemp: 440,
    escape: 4250,
  },
  {
    englishName: "Saturn",
    semimajorAxis: 1433530000,
    meanRadius: 58232,
    mass: { massValue: 5.683, massExponent: 26 },
    density: 0.687,
    sideralOrbit: 10759.22,
    sideralRotation: 10.7,
    moons: new Array(146),
    gravity: 10.44,
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    vol: { volValue: 8.271, volExponent: 14 },
    perihelion: 1352550000,
    aphelion: 1514500000,
    eccentricity: 0.0565,
    inclination: 2.485,
    axialTilt: 26.73,
    avgTemp: 134,
    escape: 35500,
  },
  {
    englishName: "Earth",
    semimajorAxis: 149598023,
    meanRadius: 6371,
    mass: { massValue: 5.972, massExponent: 24 },
    density: 5.514,
    sideralOrbit: 365.256,
    sideralRotation: 23.93,
    moons: new Array(1),
    gravity: 9.807,
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    vol: { volValue: 1.083, volExponent: 12 },
    perihelion: 147095000,
    aphelion: 152100000,
    eccentricity: 0.0167,
    inclination: 0.0,
    axialTilt: 23.44,
    avgTemp: 288,
    escape: 11186,
  },
  {
    englishName: "Venus",
    semimajorAxis: 108208000,
    meanRadius: 6051.8,
    mass: { massValue: 4.867, massExponent: 24 },
    density: 5.243,
    sideralOrbit: 224.7,
    sideralRotation: -5832.5,
    moons: [],
    gravity: 8.87,
    discoveredBy: "Known since antiquity",
    discoveryDate: "Ancient",
    bodyType: "Planet",
    vol: { volValue: 9.284, volExponent: 11 },
    perihelion: 107477000,
    aphelion: 108939000,
    eccentricity: 0.0067,
    inclination: 3.395,
    axialTilt: 177.36,
    avgTemp: 737,
    escape: 10360,
  },
];

function highlightActivePlanet(planetId) {
  var cards = document.querySelectorAll(".planet-card");
  for (var i = 0; i < cards.length; i++) {
    var cardId = cards[i].getAttribute("data-planet-id");
    var meta = planetMeta[cardId] || { color: "#3b82f6" };
    if (cardId === planetId) {
      cards[i].style.borderColor = meta.color;
      cards[i].classList.add("bg-slate-800");
    } else {
      cards[i].style.borderColor = "#334155";
      cards[i].classList.remove("bg-slate-800");
    }
  }
}

function renderPlanetsGrid(planets) {
  var grid = document.getElementById("planets-grid");
  if (!grid) return;

  var html = "";
  for (var i = 0; i < planets.length; i++) {
    var p = planets[i];
    var id = (p.englishName || "").toLowerCase();
    var meta = planetMeta[id] || { color: "#3b82f6" };
    var au = p.semimajorAxis
      ? (p.semimajorAxis / 149597870.7).toFixed(2) + " AU"
      : "N/A";

    html +=
      '<div class="planet-card bg-slate-800/50 border border-slate-700 rounded-2xl p-4 transition-all cursor-pointer group" ' +
      'data-planet-id="' +
      id +
      '" style="--planet-color:' +
      meta.color +
      '">' +
      '<div class="relative mb-3 h-24 flex items-center justify-center">' +
      '<img class="w-20 h-20 object-contain group-hover:scale-110 transition-transform" src="./assets/images/' +
      id +
      '.png" alt="' +
      p.englishName +
      '" />' +
      "</div>" +
      '<h4 class="font-semibold text-center text-sm">' +
      p.englishName +
      "</h4>" +
      '<p class="text-xs text-slate-400 text-center">' +
      au +
      "</p></div>";
  }

  grid.innerHTML = html;

  var cards = grid.querySelectorAll(".planet-card");
  for (var j = 0; j < cards.length; j++) {
    cards[j].addEventListener("click", function () {
      var planetId = this.getAttribute("data-planet-id");
      highlightActivePlanet(planetId);
      for (var k = 0; k < allPlanets.length; k++) {
        if (
          allPlanets[k].englishName &&
          allPlanets[k].englishName.toLowerCase() === planetId
        ) {
          updatePlanetDetails(allPlanets[k]);
          break;
        }
      }
    });
  }
}

function updatePlanetDetails(planet) {
  if (!planet) return;

  var id = (planet.englishName || "").toLowerCase();
  var meta = planetMeta[id] || { description: "" };

  var img = document.getElementById("planet-detail-image");
  if (img) {
    img.src = "./assets/images/" + id + ".png";
    img.alt = planet.englishName;
  }

  var setText = function (elementId, value) {
    var el = document.getElementById(elementId);
    if (el) el.textContent = value;
  };

  var distanceM = planet.semimajorAxis
    ? (planet.semimajorAxis / 1000000).toFixed(1) + "M km"
    : "N/A";
  var radius = planet.meanRadius
    ? Math.round(planet.meanRadius).toLocaleString() + " km"
    : "N/A";
  var mass = planet.mass
    ? planet.mass.massValue + " × 10^" + planet.mass.massExponent + " kg"
    : "N/A";
  var density = planet.density ? planet.density + " g/cm³" : "N/A";
  var orbitalPeriod = planet.sideralOrbit
    ? planet.sideralOrbit.toFixed(2) + " days"
    : "N/A";
  var rotation = planet.sideralRotation
    ? planet.sideralRotation.toFixed(2) + " hours"
    : "N/A";
  var moonsCount = planet.moons ? planet.moons.length : 0;
  var gravity = planet.gravity ? planet.gravity + " m/s²" : "N/A";
  var volume = planet.vol
    ? planet.vol.volValue + " × 10^" + planet.vol.volExponent + " km³"
    : "N/A";
  var perihelion = planet.perihelion
    ? (planet.perihelion / 1000000).toFixed(1) + "M km"
    : "N/A";
  var aphelion = planet.aphelion
    ? (planet.aphelion / 1000000).toFixed(1) + "M km"
    : "N/A";
  var tempC =
    planet.avgTemp !== undefined ? planet.avgTemp - 273 + "°C" : "N/A";
  var escapeVel = planet.escape
    ? (planet.escape / 1000).toFixed(2) + " km/s"
    : "N/A";

  setText("planet-detail-name", planet.englishName);
  setText("planet-detail-description", meta.description);
  setText("planet-distance", distanceM);
  setText("planet-radius", radius);
  setText("planet-mass", mass);
  setText("planet-density", density);
  setText("planet-orbital-period", orbitalPeriod);
  setText("planet-rotation", rotation);
  setText("planet-moons", moonsCount);
  setText("planet-gravity", gravity);
  setText(
    "planet-discoverer",
    planet.discoveredBy || "Known since antiquity"
  );
  setText("planet-discovery-date", planet.discoveryDate || "Ancient");
  setText("planet-body-type", planet.bodyType || "Planet");
  setText("planet-volume", volume);
  setText("planet-perihelion", perihelion);
  setText("planet-aphelion", aphelion);
  setText("planet-eccentricity", planet.eccentricity || "N/A");
  setText(
    "planet-inclination",
    planet.inclination !== undefined ? planet.inclination + "°" : "N/A"
  );
  setText(
    "planet-axial-tilt",
    planet.axialTilt !== undefined ? planet.axialTilt + "°" : "N/A"
  );
  setText("planet-temp", tempC);
  setText("planet-escape", escapeVel);

  var factsEl = document.getElementById("planet-facts");
  if (factsEl) {
    factsEl.innerHTML =
      '<li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Mass: ' +
      mass +
      "</span></li>" +
      '<li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Surface gravity: ' +
      gravity +
      "</span></li>" +
      '<li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Density: ' +
      density +
      "</span></li>" +
      '<li class="flex items-start"><i class="fas fa-check text-green-400 mt-1 mr-2"></i><span class="text-slate-300">Axial tilt: ' +
      (planet.axialTilt !== undefined ? planet.axialTilt + "°" : "N/A") +
      "</span></li>";
  }
}

function renderPlanetsComparison(planets) {
  var tbody = document.getElementById("planet-comparison-tbody");
  if (!tbody) return;
  var html = "";

  for (var i = 0; i < planets.length; i++) {
    var p = planets[i];
    var id = (p.englishName || "").toLowerCase();
    var meta = planetMeta[id] || {
      color: "#3b82f6",
      type: "Planet",
      earthMass: "N/A",
      badgeStyle:
        "background-color: rgba(59, 130, 246, 0.2); color: #60a5fa; padding: 4px 10px; border-radius: 6px; display: inline-block;",
    };
    var au = p.semimajorAxis
      ? (p.semimajorAxis / 149597870.7).toFixed(2)
      : "N/A";
    var diameter = p.meanRadius
      ? Math.round(p.meanRadius * 2).toLocaleString()
      : "N/A";
    var orbital =
      p.sideralOrbit > 400
        ? (p.sideralOrbit / 365.25).toFixed(1) + " years"
        : Math.round(p.sideralOrbit) + " days";
    var moons = p.moons ? p.moons.length : 0;

    html +=
      '<tr class="hover:bg-slate-800/30 transition-colors">' +
      '<td class="px-4 md:px-6 py-3 md:py-4 sticky left-0 bg-slate-800 z-10">' +
      '<div class="flex items-center space-x-2 md:space-x-3">' +
      '<div class="w-6 h-6 md:w-8 md:h-8 rounded-full flex-shrink-0" style="background-color:' +
      meta.color +
      '"></div>' +
      '<span class="font-semibold text-sm md:text-base whitespace-nowrap">' +
      p.englishName +
      "</span></div></td>" +
      '<td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' +
      au +
      "</td>" +
      '<td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' +
      diameter +
      "</td>" +
      '<td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' +
      meta.earthMass +
      "</td>" +
      '<td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' +
      orbital +
      "</td>" +
      '<td class="px-4 md:px-6 py-3 md:py-4 text-slate-300 text-sm md:text-base whitespace-nowrap">' +
      moons +
      "</td>" +
      '<td class="px-4 md:px-6 py-3 md:py-4 whitespace-nowrap">' +
      '<span class="text-xs font-medium" style="' +
      meta.badgeStyle +
      '">' +
      meta.type +
      "</span></td></tr>";
  }

  tbody.innerHTML = html;
}

async function fetchPlanets() {
  try {
    var response = await fetch(
      "https://api.le-systeme-solaire.net/rest/bodies/"
    );
    if (!response.ok) {
      throw new Error("Failed to fetch planets");
    }
    var data = await response.json();
    var filtered = data.bodies.filter(function (body) {
      return body.isPlanet === true;
    });

    filtered.sort(function (a, b) {
      var indexA = planetOrder.indexOf((a.englishName || "").toLowerCase());
      var indexB = planetOrder.indexOf((b.englishName || "").toLowerCase());
      return indexA - indexB;
    });

    allPlanets = filtered;
  } catch (error) {
    allPlanets = fallbackPlanets;
  }

  renderPlanetsGrid(allPlanets);
  renderPlanetsComparison(allPlanets);

  if (allPlanets.length > 0) {
    updatePlanetDetails(allPlanets[0]);
    highlightActivePlanet((allPlanets[0].englishName || "").toLowerCase());
  }
}

// 5. Initialize App
fetchAPOD(todayISO);
fetchLaunches();
fetchPlanets();