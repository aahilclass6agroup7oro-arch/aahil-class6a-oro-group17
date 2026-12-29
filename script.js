/* ==========================================================================
   ROAD SAFETY HEROES — Shared Vanilla JavaScript (script.js)
   Handles navigation, Indian road-sign flip cards, search & filters,
   interactive safety drills, daily safety challenge, and 15-question quiz.
   Works directly from the filesystem (no frameworks, no external requests).
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Safe localStorage helpers (never fail when opened via file://)
     ------------------------------------------------------------------------ */
  function readStorage(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      /* Ignore storage restrictions in private or local file contexts */
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------------------
     Custom Inline SVG Generators for 18 Indian Road Signs (IRC Standards)
     ------------------------------------------------------------------------ */
  function getSignSvg(id) {
    var icons = {
      stop:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="36,8 84,8 112,36 112,84 84,112 36,112 8,84 8,36" fill="#ffffff" stroke="#1f2428" stroke-width="2"/>' +
        '<polygon points="38,14 82,14 106,38 106,82 82,106 38,106 14,82 14,38" fill="#c62828"/>' +
        '<text x="60" y="68" text-anchor="middle" fill="#ffffff" font-family="Avenir Next, Segoe UI, sans-serif" font-size="25" font-weight="800" letter-spacing="1.2">STOP</text>' +
        "</svg>",

      giveWay:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="10,18 110,18 60,106" fill="#c62828" stroke="#c62828" stroke-width="6" stroke-linejoin="round"/>' +
        '<polygon points="26,28 94,28 60,88" fill="#ffffff"/>' +
        '<text x="60" y="48" text-anchor="middle" fill="#1f2428" font-family="Avenir Next, Segoe UI, sans-serif" font-size="11" font-weight="800">GIVE</text>' +
        '<text x="60" y="61" text-anchor="middle" fill="#1f2428" font-family="Avenir Next, Segoe UI, sans-serif" font-size="11" font-weight="800">WAY</text>' +
        "</svg>",

      noEntry:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="50" fill="#c62828" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="24" y="50" width="72" height="20" rx="3" fill="#ffffff"/>' +
        "</svg>",

      speedLimit40:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="50" fill="#ffffff" stroke="#c62828" stroke-width="11"/>' +
        '<text x="60" y="73" text-anchor="middle" fill="#1f2428" font-family="Avenir Next, Segoe UI, sans-serif" font-size="40" font-weight="800">40</text>' +
        "</svg>",

      noHorn:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="50" fill="#ffffff" stroke="#c62828" stroke-width="11"/>' +
        '<path d="M30 62h16l22-14v28L46 62H30v8" fill="#1f2428"/>' +
        '<path d="M72 52c5 4 5 12 0 16M78 46c9 8 9 20 0 28" fill="none" stroke="#1f2428" stroke-width="3.5" stroke-linecap="round"/>' +
        '<line x1="28" y1="28" x2="92" y2="92" stroke="#c62828" stroke-width="9" stroke-linecap="round"/>' +
        "</svg>",

      keepLeft:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<circle cx="60" cy="60" r="50" fill="#1358a6" stroke="#ffffff" stroke-width="4"/>' +
        '<circle cx="60" cy="60" r="51" fill="none" stroke="#1f2428" stroke-width="1.5"/>' +
        '<path d="M78 36 L44 70" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>' +
        '<polyline points="40,46 40,74 68,74" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>' +
        "</svg>",

      schoolAhead:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="60,12 110,100 10,100" fill="#ffffff" stroke="#c62828" stroke-width="10" stroke-linejoin="round"/>' +
        '<circle cx="52" cy="54" r="5" fill="#1f2428"/>' +
        '<path d="M52 60l-6 14 7 6-3 12M52 62l9 7-4 13 6 10M46 66l-8-2M55 64l9-3" fill="none" stroke="#1f2428" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<circle cx="71" cy="58" r="4.2" fill="#1f2428"/>' +
        '<path d="M71 63l-4 12 6 5-2 11M71 65l7 5-3 10 5 11" fill="none" stroke="#1f2428" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
        "</svg>",

      pedestrianWarning:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="60,12 110,100 10,100" fill="#ffffff" stroke="#c62828" stroke-width="10" stroke-linejoin="round"/>' +
        '<circle cx="62" cy="48" r="5" fill="#1f2428"/>' +
        '<path d="M62 54l-4 15-8 14M58 69l10 6 4 9M60 58l-9 6M62 57l10 7" fill="none" stroke="#1f2428" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="33" y="88" width="10" height="5" fill="#1f2428"/>' +
        '<rect x="47" y="88" width="10" height="5" fill="#1f2428"/>' +
        '<rect x="61" y="88" width="10" height="5" fill="#1f2428"/>' +
        '<rect x="75" y="88" width="10" height="5" fill="#1f2428"/>' +
        "</svg>",

      speedBreaker:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="60,12 110,100 10,100" fill="#ffffff" stroke="#c62828" stroke-width="10" stroke-linejoin="round"/>' +
        '<path d="M28 84h64" stroke="#1f2428" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M35 84c4-18 14-26 25-26s21 8 25 26z" fill="#1f2428"/>' +
        "</svg>",

      narrowRoad:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="60,12 110,100 10,100" fill="#ffffff" stroke="#c62828" stroke-width="10" stroke-linejoin="round"/>' +
        '<path d="M44 90V72l8-14V44" fill="none" stroke="#1f2428" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M76 90V72l-8-14V44" fill="none" stroke="#1f2428" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>' +
        "</svg>",

      rightTurn:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="60,12 110,100 10,100" fill="#ffffff" stroke="#c62828" stroke-width="10" stroke-linejoin="round"/>' +
        '<path d="M52 88V58c0-5 4-9 9-9h14" fill="none" stroke="#1f2428" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<polygon points="73,39 87,49 73,59" fill="#1f2428"/>' +
        "</svg>",

      crossroads:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<polygon points="60,12 110,100 10,100" fill="#ffffff" stroke="#c62828" stroke-width="10" stroke-linejoin="round"/>' +
        '<rect x="54" y="42" width="12" height="48" rx="2" fill="#1f2428"/>' +
        '<rect x="36" y="60" width="48" height="12" rx="2" fill="#1f2428"/>' +
        "</svg>",

      pedestrianInfo:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<rect x="14" y="14" width="92" height="92" rx="10" fill="#1358a6" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="26" y="26" width="68" height="68" rx="5" fill="#ffffff"/>' +
        '<circle cx="61" cy="40" r="6" fill="#1f2428"/>' +
        '<path d="M61 47l-4 17-9 14M57 64l11 6 5 10M60 51l-10 7M62 50l10 8" fill="none" stroke="#1f2428" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<rect x="34" y="83" width="11" height="6" fill="#1f2428"/>' +
        '<rect x="49" y="83" width="11" height="6" fill="#1f2428"/>' +
        '<rect x="64" y="83" width="11" height="6" fill="#1f2428"/>' +
        '<rect x="79" y="83" width="7" height="6" fill="#1f2428"/>' +
        "</svg>",

      hospital:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<rect x="14" y="14" width="92" height="92" rx="10" fill="#1358a6" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="26" y="26" width="68" height="68" rx="5" fill="#ffffff"/>' +
        '<rect x="52" y="34" width="16" height="32" rx="2" fill="#c62828"/>' +
        '<rect x="44" y="42" width="32" height="16" rx="2" fill="#c62828"/>' +
        '<path d="M35 80h50v6H35zM37 71h28v9H37z" fill="#1f2428"/>' +
        '<circle cx="43" cy="68" r="3.5" fill="#1f2428"/>' +
        "</svg>",

      busStop:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<rect x="14" y="14" width="92" height="92" rx="10" fill="#1358a6" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="26" y="26" width="68" height="68" rx="5" fill="#ffffff"/>' +
        '<rect x="38" y="36" width="44" height="40" rx="6" fill="#1f2428"/>' +
        '<rect x="43" y="43" width="34" height="16" rx="2" fill="#ffffff"/>' +
        '<circle cx="47" cy="68" r="3.2" fill="#f4c660"/>' +
        '<circle cx="73" cy="68" r="3.2" fill="#f4c660"/>' +
        '<rect x="43" y="76" width="8" height="7" rx="2" fill="#1f2428"/>' +
        '<rect x="69" y="76" width="8" height="7" rx="2" fill="#1f2428"/>' +
        "</svg>",

      parking:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<rect x="14" y="14" width="92" height="92" rx="10" fill="#1358a6" stroke="#1f2428" stroke-width="2"/>' +
        '<text x="60" y="81" text-anchor="middle" fill="#ffffff" font-family="Avenir Next, Segoe UI, sans-serif" font-size="66" font-weight="800">P</text>' +
        "</svg>",

      firstAid:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<rect x="14" y="14" width="92" height="92" rx="10" fill="#1358a6" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="26" y="26" width="68" height="68" rx="5" fill="#ffffff"/>' +
        '<rect x="50" y="35" width="20" height="50" rx="2" fill="#c62828"/>' +
        '<rect x="35" y="50" width="50" height="20" rx="2" fill="#c62828"/>' +
        "</svg>",

      drinkingWater:
        '<svg viewBox="0 0 120 120" aria-hidden="true">' +
        '<rect x="14" y="14" width="92" height="92" rx="10" fill="#1358a6" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="26" y="26" width="68" height="68" rx="5" fill="#ffffff"/>' +
        '<path d="M40 42h40l-5 44H45L40 42z" fill="none" stroke="#1f2428" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<path d="M44 58h32l-3 25H47L44 58z" fill="#1358a6"/>' +
        "</svg>"
    };

    return icons[id] || "";
  }

  /* ------------------------------------------------------------------------
     Dataset: 18 Recognizable Indian Road Signs
     ------------------------------------------------------------------------ */
  var ROAD_SIGNS = [
    // 6 Mandatory Signs
    {
      id: "stop",
      name: "Stop",
      category: "Mandatory",
      meaning: "Every vehicle must come to a complete halt at the stop line before moving forward.",
      why: "Prevents collisions at busy junctions where cross traffic or pedestrians may not be visible early.",
      studentAction: "Check that vehicles have completely stopped before stepping onto the crossing.",
      example: "Seen at the exit of a school lane meeting a main road."
    },
    {
      id: "giveWay",
      name: "Give Way",
      category: "Mandatory",
      meaning: "Slow down and let traffic on the main road pass before entering or joining.",
      why: "Keeps merging traffic smooth and prevents sudden side-impact crashes.",
      studentAction: "Wait on the kerb until traffic slows down and drivers clearly see you.",
      example: "Placed where a quiet neighbourhood road meets a roundabout or highway."
    },
    {
      id: "noEntry",
      name: "No Entry",
      category: "Mandatory",
      meaning: "Vehicles are strictly forbidden from entering the road beyond this sign.",
      why: "Protects one-way lanes and pedestrian zones from head-on traffic.",
      studentAction: "Stay alert even on one-way streets—always look both ways before crossing.",
      example: "Common outside crowded market lanes and one-way school gates."
    },
    {
      id: "speedLimit40",
      name: "Speed Limit 40",
      category: "Mandatory",
      meaning: "Vehicles must not travel faster than 40 km/h along this stretch of road.",
      why: "Slower speeds give drivers more time to notice children and stop safely.",
      studentAction: "Remind adults driving you to obey posted speed limits near homes and schools.",
      example: "Displayed on busy city avenues and roads near residential colonies."
    },
    {
      id: "noHorn",
      name: "No Horn",
      category: "Mandatory",
      meaning: "Drivers must not honk in this quiet zone unless there is an urgent danger.",
      why: "Reduces noise pollution around hospitals, libraries, and school classrooms.",
      studentAction: "Do not depend only on horns to notice traffic—keep your eyes on the road.",
      example: "Mounted outside schools, examination centres, and hospitals."
    },
    {
      id: "keepLeft",
      name: "Compulsory Keep Left",
      category: "Mandatory",
      meaning: "Drivers and cyclists must stay on the left side of the road or divider.",
      why: "In India, traffic moves on the left so vehicles travel predictably without clashing.",
      studentAction: "When cycling, ride single file on the left edge of the road.",
      example: "Placed at traffic islands and divided roads near flyovers."
    },

    // 6 Cautionary Signs
    {
      id: "schoolAhead",
      name: "School Ahead",
      category: "Cautionary",
      meaning: "Warns drivers that a school is nearby and children may be crossing.",
      why: "Prepares drivers to slow down and watch carefully for students arriving or leaving.",
      studentAction: "Still cross only at the designated gate or zebra crossing—never run into traffic.",
      example: "Usually seen a short distance before a school's main entrance."
    },
    {
      id: "pedestrianWarning",
      name: "Pedestrian Crossing Ahead",
      category: "Cautionary",
      meaning: "Alerts drivers that a zebra crossing is coming up ahead.",
      why: "Gives drivers advance warning to reduce speed and yield to people on foot.",
      studentAction: "Pause at the edge of the zebra crossing and make eye contact with approaching drivers.",
      example: "Positioned ahead of painted zebra stripes near bus stops and markets."
    },
    {
      id: "speedBreaker",
      name: "Speed Breaker Ahead",
      category: "Cautionary",
      meaning: "Warns of a raised hump or rumble strip designed to slow vehicles down.",
      why: "Prevents jolts, loss of control, and sudden braking injuries.",
      studentAction: "Hold your seat belt or cycle handlebars firmly when approaching a hump.",
      example: "Installed near school zones, apartment gates, and narrow crossings."
    },
    {
      id: "narrowRoad",
      name: "Narrow Road Ahead",
      category: "Cautionary",
      meaning: "The road width shrinks ahead, leaving less room for passing vehicles.",
      why: "Cautions drivers not to overtake and to leave safe space for pedestrians.",
      studentAction: "Walk in a single line close to the inner edge of the footpath.",
      example: "Found before older bridges, culverts, and construction barricades."
    },
    {
      id: "rightTurn",
      name: "Right Turn Ahead",
      category: "Cautionary",
      meaning: "Signals that the road curves sharply to the right up ahead.",
      why: "Helps drivers slow down early and avoid drifting out of their lane.",
      studentAction: "Avoid crossing near a blind curve where drivers cannot see you in advance.",
      example: "Placed before sharp bends on hilly or tree-lined roads."
    },
    {
      id: "crossroads",
      name: "Crossroads Ahead",
      category: "Cautionary",
      meaning: "Another road intersects straight across the path ahead.",
      why: "Traffic can arrive from four directions, increasing the need for caution.",
      studentAction: "Never cut diagonally across a junction—use the pedestrian crossing on each side.",
      example: "Displayed before unmarked four-way intersections inside towns."
    },

    // 6 Informatory Signs
    {
      id: "pedestrianInfo",
      name: "Pedestrian Crossing",
      category: "Informatory",
      meaning: "Marks the exact spot where people on foot can safely cross the road.",
      why: "Guides both walkers and drivers to use one predictable crossing zone.",
      studentAction: "Always walk briskly—do not run or use phones—while crossing on zebra stripes.",
      example: "Placed right beside the painted white zebra stripes outside schools."
    },
    {
      id: "hospital",
      name: "Hospital Ahead",
      category: "Informatory",
      meaning: "Shows that a hospital is nearby so drivers stay quiet and cautious.",
      why: "Helps ambulances move easily and alerts everyone to keep the area calm.",
      studentAction: "Keep emergency entrances clear and avoid playing near hospital driveways.",
      example: "Mounted along main roads leading to government and private hospitals."
    },
    {
      id: "busStop",
      name: "Bus Stop",
      category: "Informatory",
      meaning: "Indicates a designated shelter where buses halt to pick up or drop off riders.",
      why: "Keeps boarding organised so students do not chase moving buses in traffic.",
      studentAction: "Form a neat queue behind the kerb and wait until the bus stops completely.",
      example: "Positioned at city bus bays and school bus pickup points."
    },
    {
      id: "parking",
      name: "Parking Zone",
      category: "Informatory",
      meaning: "Shows an approved place where vehicles can be parked safely.",
      why: "Prevents parked cars from blocking footpaths, gates, and crossing sightlines.",
      studentAction: "Look carefully around parked vehicles before stepping out onto the road.",
      example: "Seen outside railway stations, parks, and shopping centres."
    },
    {
      id: "firstAid",
      name: "First Aid Post",
      category: "Informatory",
      meaning: "Points to a nearby clinic or station offering immediate basic medical help.",
      why: "Enables quick care for minor injuries or emergencies while travelling.",
      studentAction: "Remember where the nearest help point is on your school route and inform an adult if someone is hurt.",
      example: "Located along highways, picnic spots, and major transit hubs."
    },
    {
      id: "drinkingWater",
      name: "Drinking Water",
      category: "Informatory",
      meaning: "Shows where safe drinking water is available for travellers and pedestrians.",
      why: "Helps commuters stay hydrated safely during long journeys and hot weather.",
      studentAction: "Pause away from moving traffic when stopping for water or checking your bag.",
      example: "Found near bus terminals, railway platforms, and public squares."
    }
  ];

  /* ------------------------------------------------------------------------
     Dataset: 6 Interactive Safety Drills ("Think Fast. Act Safe.")
     ------------------------------------------------------------------------ */
  function getDrillSvg(key) {
    var scenes = {
      busyRoad:
        '<svg viewBox="0 0 240 120" width="220" height="110" aria-hidden="true">' +
        '<rect x="0" y="0" width="240" height="120" rx="6" fill="#e8f0fa"/>' +
        '<rect x="0" y="66" width="240" height="36" fill="#32383e"/>' +
        '<line x1="0" y1="84" x2="240" y2="84" stroke="#f6f4ee" stroke-width="3" stroke-dasharray="14 12"/>' +
        '<rect x="0" y="102" width="240" height="18" fill="#d8d3c8"/>' +
        '<rect x="28" y="54" width="54" height="22" rx="5" fill="#c62828"/>' +
        '<circle cx="40" cy="77" r="6" fill="#1f2428"/><circle cx="70" cy="77" r="6" fill="#1f2428"/>' +
        '<rect x="148" y="70" width="58" height="22" rx="5" fill="#e09f1f"/>' +
        '<circle cx="160" cy="93" r="6" fill="#1f2428"/><circle cx="194" cy="93" r="6" fill="#1f2428"/>' +
        '<circle cx="120" cy="84" r="7" fill="#1358a6"/>' +
        '<rect x="115" y="91" width="10" height="16" rx="2" fill="#177a4e"/>' +
        "</svg>",

      zebra:
        '<svg viewBox="0 0 240 120" width="220" height="110" aria-hidden="true">' +
        '<rect x="0" y="0" width="240" height="120" rx="6" fill="#ece8df"/>' +
        '<rect x="0" y="34" width="240" height="62" fill="#2d3338"/>' +
        '<rect x="78" y="38" width="12" height="54" fill="#ffffff"/>' +
        '<rect x="98" y="38" width="12" height="54" fill="#ffffff"/>' +
        '<rect x="118" y="38" width="12" height="54" fill="#ffffff"/>' +
        '<rect x="138" y="38" width="12" height="54" fill="#ffffff"/>' +
        '<rect x="158" y="38" width="12" height="54" fill="#ffffff"/>' +
        '<circle cx="120" cy="100" r="7" fill="#1f2428"/>' +
        '<rect x="114" y="106" width="12" height="12" rx="2" fill="#c62828"/>' +
        '<rect x="16" y="42" width="44" height="22" rx="4" fill="#1358a6"/>' +
        "</svg>",

      yellowSignal:
        '<svg viewBox="0 0 240 120" width="220" height="110" aria-hidden="true">' +
        '<rect x="0" y="0" width="240" height="120" rx="6" fill="#fdf4dc"/>' +
        '<rect x="102" y="12" width="36" height="84" rx="8" fill="#1f2428"/>' +
        '<circle cx="120" cy="30" r="9" fill="#4f2222"/>' +
        '<circle cx="120" cy="54" r="10" fill="#f2b705" stroke="#ffffff" stroke-width="2"/>' +
        '<circle cx="120" cy="78" r="9" fill="#1e4431"/>' +
        '<rect x="116" y="96" width="8" height="24" fill="#474f56"/>' +
        "</svg>",

      schoolBus:
        '<svg viewBox="0 0 240 120" width="220" height="110" aria-hidden="true">' +
        '<rect x="0" y="0" width="240" height="120" rx="6" fill="#e6f4ed"/>' +
        '<rect x="0" y="94" width="240" height="26" fill="#32383e"/>' +
        '<rect x="34" y="34" width="138" height="58" rx="8" fill="#e09f1f" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="46" y="44" width="22" height="18" rx="2" fill="#e8f0fa"/>' +
        '<rect x="74" y="44" width="22" height="18" rx="2" fill="#e8f0fa"/>' +
        '<rect x="102" y="44" width="22" height="18" rx="2" fill="#e8f0fa"/>' +
        '<rect x="132" y="44" width="30" height="44" rx="2" fill="#1f2428"/>' +
        '<circle cx="66" cy="94" r="10" fill="#1f2428"/><circle cx="144" cy="94" r="10" fill="#1f2428"/>' +
        '<circle cx="194" cy="68" r="7" fill="#1f2428"/>' +
        '<rect x="188" y="75" width="12" height="19" rx="2" fill="#1358a6"/>' +
        "</svg>",

      parkedCar:
        '<svg viewBox="0 0 240 120" width="220" height="110" aria-hidden="true">' +
        '<rect x="0" y="0" width="240" height="120" rx="6" fill="#fceae9"/>' +
        '<rect x="0" y="88" width="240" height="32" fill="#32383e"/>' +
        '<rect x="36" y="42" width="110" height="44" rx="8" fill="#5c656d" stroke="#1f2428" stroke-width="2"/>' +
        '<rect x="56" y="48" width="70" height="16" rx="3" fill="#d8d3c8"/>' +
        '<circle cx="60" cy="88" r="9" fill="#1f2428"/><circle cx="124" cy="88" r="9" fill="#1f2428"/>' +
        '<circle cx="164" cy="66" r="7" fill="#1f2428"/>' +
        '<rect x="158" y="73" width="12" height="15" rx="2" fill="#c62828"/>' +
        '<polygon points="188,30 218,80 158,80" fill="none" stroke="#c62828" stroke-width="4" opacity="0.5"/>' +
        "</svg>",

      blindTurn:
        '<svg viewBox="0 0 240 120" width="220" height="110" aria-hidden="true">' +
        '<rect x="0" y="0" width="240" height="120" rx="6" fill="#ece8df"/>' +
        '<path d="M20 110 C20 55, 85 28, 170 28 L240 28 L240 72 L170 72 C110 72, 82 88, 82 110 Z" fill="#32383e"/>' +
        '<path d="M51 110 C51 64, 102 50, 170 50 L236 50" fill="none" stroke="#f6f4ee" stroke-width="3" stroke-dasharray="10 10"/>' +
        '<circle cx="166" cy="100" r="14" fill="#177a4e"/>' +
        '<circle cx="198" cy="96" r="18" fill="#105a39"/>' +
        '<circle cx="48" cy="94" r="7" fill="#e09f1f" stroke="#1f2428" stroke-width="2"/>' +
        "</svg>"
    };
    return scenes[key] || "";
  }

  var DRILL_SCENARIOS = [
    {
      title: "Crossing a Busy Road",
      sceneKey: "busyRoad",
      situation: "You are standing outside a bakery and want to reach your friend across a wide, busy road with no traffic police around.",
      options: [
        "Dash quickly across when you spot a small gap between two cars.",
        "Walk to the nearest zebra crossing, footpath overbridge, or pedestrian signal and cross safely.",
        "Wave your school bag at oncoming drivers and walk straight across."
      ],
      safeIndex: 1,
      explanation: "Always take a few extra minutes to reach a zebra crossing, traffic signal, or foot overbridge. Small gaps between vehicles can close much faster than expected."
    },
    {
      title: "Approaching a Zebra Crossing",
      sceneKey: "zebra",
      situation: "You reach a zebra crossing on your way to school. A scooter and a bus are still approaching from a distance.",
      options: [
        "Step straight onto the white stripes because pedestrians always go first.",
        "Stop behind the kerb, look right, left, and right again, and wait until approaching vehicles slow down and stop.",
        "Follow another student closely without looking up from your watch."
      ],
      safeIndex: 1,
      explanation: "Painted stripes tell drivers where to stop, but they cannot stop a vehicle instantly. Making eye contact and confirming vehicles have halted keeps you safe."
    },
    {
      title: "Seeing a Yellow Traffic Signal",
      sceneKey: "yellowSignal",
      situation: "You are waiting to cross at a junction with your bicycle. The signal turns from green to yellow.",
      options: [
        "Pedal as fast as possible to beat the red light.",
        "Slow down safely and stop behind the stop line until the light turns green for your side.",
        "Keep moving if no car is honking directly behind you."
      ],
      safeIndex: 1,
      explanation: "A yellow (amber) signal means caution and prepare to stop—not speed up. Stopping behind the line prevents clashes with cross traffic starting early."
    },
    {
      title: "Getting Off a School Bus",
      sceneKey: "schoolBus",
      situation: "Your school bus stops across the street from your apartment gate. You need to get to the other side.",
      options: [
        "Run directly in front of the bus right after stepping off the stairs.",
        "Step onto the footpath, wait until the bus moves completely away, and then cross at a safe spot once you can see clearly.",
        "Duck behind the bus so the driver cannot see you."
      ],
      safeIndex: 1,
      explanation: "Large buses create huge blind spots in front and behind. Waiting until the bus leaves gives you—and approaching drivers—a clear view of the entire road."
    },
    {
      title: "Walking Near a Parked Vehicle",
      sceneKey: "parkedCar",
      situation: "A delivery van is parked along the edge of a footpath, blocking your view of incoming traffic.",
      options: [
        "Step out briskly past the van without pausing.",
        "Stop just beside the corner of the van where you can see, peek carefully both ways, and cross only when clear.",
        "Walk right behind the van's reverse lights while looking at your phone."
      ],
      safeIndex: 1,
      explanation: "Parked vehicles hide approaching bicycles and cars, and a vehicle with white reverse lights may back up suddenly. Always pause where you have a clear sightline."
    },
    {
      title: "Cycling Near a Blind Turn",
      sceneKey: "blindTurn",
      situation: "You are cycling home along a tree-lined colony lane and approaching a sharp corner where tall bushes hide oncoming traffic.",
      options: [
        "Ride near the middle of the road to take the corner faster.",
        "Slow down, keep to the left side of the lane, ring your bell gently if needed, and stay ready to brake.",
        "Take one hand off the handlebar to check your backpack."
      ],
      safeIndex: 1,
      explanation: "Blind corners leave very little reaction time. Slowing down, keeping both hands on the brakes, and staying well to the left helps prevent collisions."
    }
  ];

  /* ------------------------------------------------------------------------
     Dataset: 7 Daily Safety Challenges (Home Page)
     ------------------------------------------------------------------------ */
  var DAILY_CHALLENGES = [
    {
      day: "Day 1 Challenge",
      title: "The Look-Right-Left-Right Pledge",
      summary: "Before every single road crossing today, pause at the kerb and turn your head fully right, left, and right again.",
      steps: [
        "Stand one step back from the edge of the road.",
        "Put phones, toys, and earphones away before stepping off.",
        "Wait until you have a clear view and approaching vehicles stop."
      ]
    },
    {
      day: "Day 2 Challenge",
      title: "Spot Three Indian Road Signs",
      summary: "On your way to or from school today, identify one mandatory, one cautionary, and one informatory sign.",
      steps: [
        "Notice each sign's shape: circle/octagon, triangle, or rectangle.",
        "Tell a parent, friend, or teacher what each sign means.",
        "Check if you missed any by visiting the Road Signs page."
      ]
    },
    {
      day: "Day 3 Challenge",
      title: "Strap-and-Click Check",
      summary: "Remind everyone riding in a car to buckle seat belts—and everyone on a two-wheeler to wear a fastened helmet.",
      steps: [
        "Check that the helmet chin strap is snug before the vehicle moves.",
        "Ensure back-seat passengers buckle up too, even for short trips.",
        "Sit calmly so the driver stays focused on the road."
      ]
    },
    {
      day: "Day 4 Challenge",
      title: "Single-File Footpath Hero",
      summary: "Walk neatly on the footpath away from the kerb edge when travelling with friends or classmates.",
      steps: [
        "Never push, chase, or play ball games near moving traffic.",
        "If there is no footpath, walk facing oncoming traffic on the right edge.",
        "Help younger students stay on the inner, safer side."
      ]
    },
    {
      day: "Day 5 Challenge",
      title: "Cycle Safety Inspection",
      summary: "Before your next ride, perform a quick three-point safety check on your bicycle.",
      steps: [
        "Test both front and rear brakes before entering the street.",
        "Ring your bell and check that reflectors are clean and visible.",
        "Fasten your helmet properly and keep to the left side of the road."
      ]
    },
    {
      day: "Day 6 Challenge",
      title: "Patient Bus Stop Queue",
      summary: "Practise standing calmly in line behind the kerb while waiting for a school bus or city bus.",
      steps: [
        "Wait until the bus halts completely before stepping forward.",
        "Hold the handrail carefully while climbing up or stepping down.",
        "Stay seated and keep arms and bags inside the windows."
      ]
    },
    {
      day: "Day 7 Challenge",
      title: "Teach One Younger Student",
      summary: "Share one road safety rule or sign meaning with a sibling, cousin, or younger schoolmate today.",
      steps: [
        "Explain the red, amber, and green signal meanings clearly.",
        "Practice the 'Think Fast. Act Safe.' drill together.",
        "Ask them to explain back one safe crossing habit."
      ]
    }
  ];

  /* ------------------------------------------------------------------------
     Dataset: 15-Question Road Safety Quiz (quiz.html)
     ------------------------------------------------------------------------ */
  var QUIZ_QUESTIONS = [
    {
      topic: "Road Signs",
      signId: "stop",
      question: "What shape is the official Indian 'Stop' road sign?",
      options: ["Square", "Triangle", "Octagon (eight-sided)", "Circle"],
      correctIndex: 2,
      explanation: "The Stop sign is a red eight-sided octagon so drivers can recognise it instantly from any angle, even in poor visibility."
    },
    {
      topic: "Traffic Signals",
      question: "What does a steady amber (yellow) traffic signal tell road users?",
      options: [
        "Speed up quickly before the light changes.",
        "Caution: slow down and prepare to stop behind the line.",
        "Only cyclists may cross right now.",
        "Turn left without looking."
      ],
      correctIndex: 1,
      explanation: "Amber warns that the signal is about to turn red. Drivers and cyclists should slow down safely and stop before the stop line."
    },
    {
      topic: "Pedestrian Safety",
      question: "What is the safest way to check traffic before crossing a road in India?",
      options: [
        "Look straight ahead and walk quickly.",
        "Look right, then left, then right again.",
        "Close your eyes and listen for horns only.",
        "Look only to the left."
      ],
      correctIndex: 1,
      explanation: "Because traffic drives on the left in India, approaching vehicles from your right are closest first. Checking right, left, and right again catches traffic from both sides."
    },
    {
      topic: "Road Signs",
      signId: "schoolAhead",
      question: "What does this triangular red-bordered sign warn drivers about?",
      options: [
        "Hospital zone ahead",
        "Playground parking only",
        "School ahead—slow down and watch for children",
        "Narrow bridge ahead"
      ],
      correctIndex: 2,
      explanation: "Red-bordered triangles are cautionary signs. This 'School Ahead' sign warns drivers to lower speed and stay alert for crossing students."
    },
    {
      topic: "Helmet Safety",
      question: "Which rule matters most when wearing a helmet on a bicycle or two-wheeler?",
      options: [
        "Rest it lightly on your head without buckling.",
        "Wear a properly sized helmet with the chin strap fastened snugly.",
        "Keep it hanging on the handlebar until you see police.",
        "Wear it tilted far back above your forehead."
      ],
      correctIndex: 1,
      explanation: "An unstrapped or loose helmet can slip off during a fall. Fastening the chin strap snugly keeps it positioned to protect your forehead and skull."
    },
    {
      topic: "Seat Belt Safety",
      question: "Where should passengers wear seat belts inside a car?",
      options: [
        "Only in the front seats on highways.",
        "Only when travelling in heavy rain.",
        "In both front and rear seats on every journey.",
        "Only when the driver asks."
      ],
      correctIndex: 2,
      explanation: "Sudden braking or crashes can happen on short neighbourhood trips too. Buckling up in both front and rear seats helps prevent serious injuries."
    },
    {
      topic: "Road Signs",
      signId: "keepLeft",
      question: "What does this blue circular sign instruct drivers and cyclists to do?",
      options: [
        "Park on the left side",
        "Mandatory keep left",
        "Hospital is on the left",
        "No left turn allowed"
      ],
      correctIndex: 1,
      explanation: "Blue circular signs give compulsory directions. This arrow tells drivers and cyclists to keep to the left side of the road or divider."
    },
    {
      topic: "Pedestrian Safety",
      question: "Where should you walk if a road has no footpath?",
      options: [
        "Down the middle of the lane.",
        "Side by side in a wide group on the road edge.",
        "In a single file on the right side facing oncoming traffic.",
        "Directly behind a parked truck."
      ],
      correctIndex: 2,
      explanation: "Walking single file facing oncoming traffic lets you see approaching vehicles early and step clear if needed."
    },
    {
      topic: "School Bus Safety",
      question: "After getting off a school bus, what should you do before crossing the street?",
      options: [
        "Run right in front of the bus bumper.",
        "Wait on the footpath until the bus drives away and you have a clear view.",
        "Climb back onto the bus steps to wave.",
        "Cross directly behind the bus."
      ],
      correctIndex: 1,
      explanation: "Moving traffic cannot see you if a big bus blocks their view. Waiting for the bus to leave ensures you and drivers can clearly see each other."
    },
    {
      topic: "Road Signs",
      signId: "noHorn",
      question: "Where are you most likely to see this 'No Horn' mandatory sign?",
      options: [
        "Inside a busy railway freight yard",
        "Near schools, libraries, and hospitals",
        "At a highway toll booth",
        "Inside a car showroom"
      ],
      correctIndex: 1,
      explanation: "No Horn signs protect silence zones such as schools, hospitals, and libraries so students and patients are not disturbed by loud honking."
    },
    {
      topic: "Safe Cycling",
      question: "Which hand signal should a cyclist give before slowing down or stopping?",
      options: [
        "Wave both hands over your head.",
        "Raise your left hand up and down gently with palm facing backward (or extend clearly to signal stopping).",
        "Keep both hands hidden in your pockets.",
        "Stop suddenly without looking behind."
      ],
      correctIndex: 1,
      explanation: "Clear hand signals warn drivers and other cyclists behind you before you slow down or turn, preventing rear-end bumps."
    },
    {
      topic: "Road Signs",
      signId: "firstAid",
      question: "Which category of Indian road signs uses blue rectangular boards like this First Aid Post sign?",
      options: [
        "Mandatory signs",
        "Cautionary signs",
        "Informatory signs",
        "Temporary road-work signs"
      ],
      correctIndex: 2,
      explanation: "Informatory signs use blue rectangular or square panels to show helpful facilities and directions such as hospitals, bus stops, parking, and first aid posts."
    },
    {
      topic: "Pedestrian Safety",
      question: "Why should you avoid using headphones or looking at a phone while crossing the road?",
      options: [
        "They make zebra stripes look darker.",
        "They distract your eyes and ears from approaching vehicles and warnings.",
        "Traffic signals turn red automatically.",
        "They are too heavy to carry."
      ],
      correctIndex: 1,
      explanation: "Staying visually and audibly alert helps you react immediately to sirens, bells, and turning vehicles."
    },
    {
      topic: "Road Signs",
      signId: "speedBreaker",
      question: "What does this triangular warning sign alert road users to?",
      options: [
        "Slippery hill ahead",
        "Speed breaker (hump) ahead",
        "Tunnel entrance ahead",
        "Cycle track ahead"
      ],
      correctIndex: 1,
      explanation: "The raised bump inside the red triangle warns drivers to slow down ahead of a speed breaker so the vehicle stays smooth and controlled."
    },
    {
      topic: "Night & Low Visibility",
      question: "If you have to walk outside near dusk or early morning, what helps drivers see you better?",
      options: [
        "Dark navy or black clothing without reflectors.",
        "Walking closely behind fast motorcycles.",
        "Light-coloured or bright clothing with reflective strips.",
        "Standing in shadowed areas under trees."
      ],
      correctIndex: 2,
      explanation: "Bright clothing and reflective strips bounce vehicle headlights back toward the driver, helping them spot you from much farther away."
    }
  ];

  /* ------------------------------------------------------------------------
     1. Navigation: Active state & Accessible Mobile Drawer
     ------------------------------------------------------------------------ */
  function initNavigation() {
    var toggle = document.querySelector(".nav-toggle");
    var navList = document.getElementById("primary-nav");

    if (toggle && navList) {
      function setOpen(isOpen) {
        navList.classList.toggle("is-open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      }

      toggle.addEventListener("click", function () {
        var expanded = toggle.getAttribute("aria-expanded") === "true";
        setOpen(!expanded);
      });

      navList.addEventListener("click", function (event) {
        if (event.target.tagName === "A") {
          setOpen(false);
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && navList.classList.contains("is-open")) {
          setOpen(false);
          toggle.focus();
        }
      });

      window.addEventListener("resize", function () {
        if (window.innerWidth > 768 && navList.classList.contains("is-open")) {
          setOpen(false);
        }
      });
    }

    // Highlight active page link based on current filename
    var path = window.location.pathname || "";
    var file = path.split("/").pop() || "index.html";
    if (file === "") {
      file = "index.html";
    }

    var links = document.querySelectorAll(".nav-links a");
    links.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      var isActive = href === file;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Back-to-Top Button
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    var btn = document.getElementById("back-to-top");
    if (!btn) {
      return;
    }

    function updateVisibility() {
      btn.classList.toggle("is-visible", window.scrollY > 360);
    }

    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();

    btn.addEventListener("click", function () {
      var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     3. Home Page: Interactive Safety Drill ("Think Fast. Act Safe.")
     ------------------------------------------------------------------------ */
  function initSafetyDrill() {
    var root = document.getElementById("drill-app");
    if (!root) {
      return;
    }

    var stepEl = document.getElementById("drill-step-label");
    var scoreEl = document.getElementById("drill-score-label");
    var progressEl = document.getElementById("drill-progress-fill");

    var currentIndex = 0;
    var safeCount = 0;
    var answered = false;

    function updateHeader() {
      var total = DRILL_SCENARIOS.length;
      if (stepEl) {
        stepEl.textContent =
          currentIndex < total
            ? "Scenario " + (currentIndex + 1) + " of " + total
            : "Drill complete";
      }
      if (scoreEl) {
        scoreEl.textContent = "Safe choices: " + safeCount + " / " + total;
      }
      if (progressEl) {
        var pct = currentIndex < total ? (currentIndex / total) * 100 : 100;
        progressEl.style.width = pct + "%";
      }
    }

    function renderScenario() {
      var scenario = DRILL_SCENARIOS[currentIndex];
      answered = false;
      updateHeader();

      var letters = ["A", "B", "C"];
      var optionsHtml = scenario.options
        .map(function (text, idx) {
          return (
            '<button type="button" class="drill-option" data-option="' +
            idx +
            '">' +
            '<span class="drill-option__key" aria-hidden="true">' +
            letters[idx] +
            "</span>" +
            "<span>" +
            escapeHtml(text) +
            "</span>" +
            "</button>"
          );
        })
        .join("");

      root.innerHTML =
        '<div class="drill-layout">' +
        '  <div class="drill-scene-card">' +
        '    <div class="drill-scene-visual">' +
        getDrillSvg(scenario.sceneKey) +
        "    </div>" +
        "    <h3>" +
        escapeHtml(scenario.title) +
        "</h3>" +
        "    <p>" +
        escapeHtml(scenario.situation) +
        "</p>" +
        "  </div>" +
        "  <div>" +
        '    <p class="drill-prompt">What is the safest action to take?</p>' +
        '    <div class="drill-options" id="drill-options">' +
        optionsHtml +
        "    </div>" +
        '    <div id="drill-feedback-slot" aria-live="polite"></div>' +
        '    <div class="drill-actions">' +
        '      <button type="button" class="btn btn--secondary btn--sm" id="drill-reset-btn">Restart Drill</button>' +
        '      <button type="button" class="btn btn--primary btn--sm" id="drill-next-btn" disabled>' +
        (currentIndex === DRILL_SCENARIOS.length - 1 ? "Finish Drill" : "Next Scenario") +
        "</button>" +
        "    </div>" +
        "  </div>" +
        "</div>";

      var optionButtons = root.querySelectorAll(".drill-option");
      optionButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (answered) {
            return;
          }
          answered = true;
          var chosen = Number(btn.getAttribute("data-option"));
          var isSafe = chosen === scenario.safeIndex;
          if (isSafe) {
            safeCount += 1;
          }

          optionButtons.forEach(function (other, idx) {
            other.disabled = true;
            if (idx === scenario.safeIndex) {
              other.classList.add("is-safe");
            } else if (idx === chosen && !isSafe) {
              other.classList.add("is-unsafe");
            }
          });

          var slot = document.getElementById("drill-feedback-slot");
          if (slot) {
            slot.innerHTML =
              '<div class="drill-feedback ' +
              (isSafe ? "is-safe" : "is-unsafe") +
              '">' +
              '  <div class="drill-feedback__status">' +
              (isSafe ? "✓ Safe choice!" : "✕ Not the safest choice.") +
              "</div>" +
              "  <p>" +
              escapeHtml(scenario.explanation) +
              "</p>" +
              "</div>";
          }

          var nextBtn = document.getElementById("drill-next-btn");
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.focus();
          }

          if (scoreEl) {
            scoreEl.textContent = "Safe choices: " + safeCount + " / " + DRILL_SCENARIOS.length;
          }
          if (progressEl) {
            progressEl.style.width = ((currentIndex + 1) / DRILL_SCENARIOS.length) * 100 + "%";
          }
        });
      });

      var nextBtn = document.getElementById("drill-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (!answered) {
            return;
          }
          currentIndex += 1;
          if (currentIndex < DRILL_SCENARIOS.length) {
            renderScenario();
          } else {
            renderComplete();
          }
        });
      }

      var resetBtn = document.getElementById("drill-reset-btn");
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          currentIndex = 0;
          safeCount = 0;
          renderScenario();
        });
      }
    }

    function renderComplete() {
      updateHeader();
      var total = DRILL_SCENARIOS.length;
      var msg =
        safeCount === total
          ? "Outstanding instincts! You chose the safest action in every single real-world scenario."
          : safeCount >= Math.ceil(total * 0.7)
          ? "Great awareness! Review any scenario that felt tricky, and keep practising these calm decisions every day."
          : "Good practice round! Running the drill once more will help lock in the safest habits before you head outside.";

      root.innerHTML =
        '<div class="drill-complete">' +
        '  <span class="kicker kicker--green">Safety Drill Complete</span>' +
        "  <h3>You finished all " +
        total +
        " scenarios!</h3>" +
        '  <div class="drill-complete__score">' +
        safeCount +
        " / " +
        total +
        "</div>" +
        "  <p>" +
        escapeHtml(msg) +
        "</p>" +
        '  <div class="drill-complete__actions">' +
        '    <button type="button" class="btn btn--primary" id="drill-replay-btn">Practice Again</button>' +
        '    <a href="quiz.html" class="btn btn--green">Take the Safety Quiz</a>' +
        '    <a href="signs.html" class="btn btn--secondary">Explore Road Signs</a>' +
        "  </div>" +
        "</div>";

      var replayBtn = document.getElementById("drill-replay-btn");
      if (replayBtn) {
        replayBtn.addEventListener("click", function () {
          currentIndex = 0;
          safeCount = 0;
          renderScenario();
        });
      }
    }

    renderScenario();
  }

  /* ------------------------------------------------------------------------
     4. Home Page: Interactive Daily Safety Challenge
     ------------------------------------------------------------------------ */
  function initDailyChallenge() {
    var root = document.getElementById("daily-challenge-card");
    if (!root) {
      return;
    }

    var dayEl = document.getElementById("challenge-day");
    var titleEl = document.getElementById("challenge-title");
    var summaryEl = document.getElementById("challenge-summary");
    var stepsEl = document.getElementById("challenge-steps");
    var statusEl = document.getElementById("challenge-status");
    var countEl = document.getElementById("challenge-count");
    var completeBtn = document.getElementById("challenge-complete-btn");
    var prevBtn = document.getElementById("challenge-prev-btn");
    var nextBtn = document.getElementById("challenge-next-btn");

    var STORAGE_KEY = "rsh_completed_challenges_v1";
    var completed = readStorage(STORAGE_KEY, []);
    if (!Array.isArray(completed)) {
      completed = [];
    }

    var activeIndex = new Date().getDay() % DAILY_CHALLENGES.length;

    function render() {
      var item = DAILY_CHALLENGES[activeIndex];
      var isDone = completed.indexOf(activeIndex) !== -1;

      dayEl.textContent = item.day + " · Practice today";
      titleEl.textContent = item.title;
      summaryEl.textContent = item.summary;
      stepsEl.innerHTML = item.steps
        .map(function (step) {
          return "<li>" + escapeHtml(step) + "</li>";
        })
        .join("");

      statusEl.textContent = isDone
        ? "✓ Completed! Great job practising this safety habit."
        : "Ready to try this challenge today?";
      statusEl.classList.toggle("is-done", isDone);

      completeBtn.textContent = isDone ? "Mark as Not Done" : "Mark Challenge Complete";
      completeBtn.classList.toggle("btn--green", !isDone);
      completeBtn.classList.toggle("btn--secondary", isDone);
      completeBtn.setAttribute("aria-pressed", String(isDone));

      countEl.textContent =
        "Challenges completed: " + completed.length + " of " + DAILY_CHALLENGES.length;
    }

    completeBtn.addEventListener("click", function () {
      var pos = completed.indexOf(activeIndex);
      if (pos === -1) {
        completed.push(activeIndex);
      } else {
        completed.splice(pos, 1);
      }
      writeStorage(STORAGE_KEY, completed);
      render();
    });

    prevBtn.addEventListener("click", function () {
      activeIndex = (activeIndex - 1 + DAILY_CHALLENGES.length) % DAILY_CHALLENGES.length;
      render();
    });

    nextBtn.addEventListener("click", function () {
      activeIndex = (activeIndex + 1) % DAILY_CHALLENGES.length;
      render();
    });

    render();
  }

  /* ------------------------------------------------------------------------
     5. Road Signs Page: 18 Interactive 3D Flip Cards + Search + Filters
     ------------------------------------------------------------------------ */
  function initSignsLibrary() {
    var grid = document.getElementById("signs-grid");
    if (!grid) {
      return;
    }

    var searchInput = document.getElementById("sign-search");
    var resetBtn = document.getElementById("reset-filters-btn");
    var countEl = document.getElementById("signs-count");
    var filterBtns = document.querySelectorAll("[data-filter]");

    var activeCategory = "All";
    var searchTerm = "";

    function updateFilterButtons() {
      filterBtns.forEach(function (btn) {
        var cat = btn.getAttribute("data-filter");
        var isActive = cat === activeCategory;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", String(isActive));
      });
    }

    function resetFilters() {
      activeCategory = "All";
      searchTerm = "";
      if (searchInput) {
        searchInput.value = "";
      }
      updateFilterButtons();
      renderCards();
    }

    function renderCards() {
      var query = searchTerm.trim().toLowerCase();
      var filtered = ROAD_SIGNS.filter(function (sign) {
        var matchCat = activeCategory === "All" || sign.category === activeCategory;
        if (!matchCat) {
          return false;
        }
        if (!query) {
          return true;
        }
        return (
          sign.name.toLowerCase().indexOf(query) !== -1 ||
          sign.category.toLowerCase().indexOf(query) !== -1 ||
          sign.meaning.toLowerCase().indexOf(query) !== -1 ||
          sign.example.toLowerCase().indexOf(query) !== -1
        );
      });

      if (countEl) {
        var catText = activeCategory === "All" ? "all categories" : activeCategory + " signs";
        countEl.textContent =
          "Showing " + filtered.length + " of " + ROAD_SIGNS.length + " signs · " + catText;
      }

      if (filtered.length === 0) {
        grid.innerHTML =
          '<div class="empty-state">' +
          "  <h3>No road signs matched your search</h3>" +
          "  <p>Try a simpler word like \"stop\", \"school\", \"bus\", or reset the filters to view all 18 signs.</p>" +
          '  <button type="button" class="btn btn--primary btn--sm" id="empty-reset-btn">Reset Filters</button>' +
          "</div>";

        var emptyReset = document.getElementById("empty-reset-btn");
        if (emptyReset) {
          emptyReset.addEventListener("click", resetFilters);
        }
        return;
      }

      var html = filtered
        .map(function (sign) {
          var catSlug = sign.category.toLowerCase();
          return (
            '<article class="sign-card">' +
            '  <button type="button" class="sign-card__trigger" aria-pressed="false" aria-label="' +
            escapeHtml(sign.name + " (" + sign.category + " sign). Click or press Enter to flip and learn.") +
            '">' +
            '    <div class="sign-card__face sign-card__front sign-card__front--' +
            catSlug +
            '">' +
            '      <span class="sign-card__category">' +
            escapeHtml(sign.category + " Sign") +
            "</span>" +
            '      <div class="sign-card__illustration">' +
            getSignSvg(sign.id) +
            "      </div>" +
            '      <h2 class="sign-card__name">' +
            escapeHtml(sign.name) +
            "</h2>" +
            '      <span class="sign-card__hint" aria-hidden="true">↻ Flip to learn</span>' +
            "    </div>" +
            '    <div class="sign-card__face sign-card__back">' +
            '      <div class="sign-card__back-head">' +
            '        <h3 class="sign-card__back-title">' +
            escapeHtml(sign.name) +
            "</h3>" +
            '        <span class="sign-card__back-cat">' +
            escapeHtml(sign.category) +
            "</span>" +
            "      </div>" +
            '      <div class="sign-detail"><strong>Meaning</strong>' +
            escapeHtml(sign.meaning) +
            "</div>" +
            '      <div class="sign-detail"><strong>Why it matters</strong>' +
            escapeHtml(sign.why) +
            "</div>" +
            '      <div class="sign-detail"><strong>What you should do</strong>' +
            escapeHtml(sign.studentAction) +
            "</div>" +
            '      <div class="sign-detail"><strong>Example</strong>' +
            escapeHtml(sign.example) +
            "</div>" +
            '      <span class="sign-card__hint" aria-hidden="true">↺ Flip back</span>' +
            "    </div>" +
            "  </button>" +
            "</article>"
          );
        })
        .join("");

      grid.innerHTML = html;

      // Wire flip interaction on each rendered card
      var triggers = grid.querySelectorAll(".sign-card__trigger");
      triggers.forEach(function (cardBtn) {
        cardBtn.addEventListener("click", function () {
          var flipped = cardBtn.classList.toggle("is-flipped");
          cardBtn.setAttribute("aria-pressed", String(flipped));
        });
      });
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCategory = btn.getAttribute("data-filter") || "All";
        updateFilterButtons();
        renderCards();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function (event) {
        searchTerm = event.target.value || "";
        renderCards();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", resetFilters);
    }

    updateFilterButtons();
    renderCards();
  }

  /* ------------------------------------------------------------------------
     6. Safety Quiz Page: 15 Multiple-Choice Questions
     ------------------------------------------------------------------------ */
  function initQuiz() {
    var root = document.getElementById("quiz-app");
    if (!root) {
      return;
    }

    var progressLabel = document.getElementById("quiz-progress-label");
    var scoreLabel = document.getElementById("quiz-score-label");
    var progressFill = document.getElementById("quiz-progress-fill");

    var currentIndex = 0;
    var score = 0;
    var answered = false;
    var history = [];

    function updateBar() {
      var total = QUIZ_QUESTIONS.length;
      if (progressLabel) {
        progressLabel.textContent =
          currentIndex < total
            ? "Question " + (currentIndex + 1) + " of " + total
            : "Quiz Results";
      }
      if (scoreLabel) {
        scoreLabel.textContent = "Score: " + score + " / " + total;
      }
      if (progressFill) {
        var pct = currentIndex < total ? (currentIndex / total) * 100 : 100;
        progressFill.style.width = pct + "%";
      }
    }

    function renderQuestion() {
      var q = QUIZ_QUESTIONS[currentIndex];
      answered = false;
      updateBar();

      var letters = ["A", "B", "C", "D"];
      var previewHtml = q.signId
        ? '<div class="quiz-sign-preview" aria-label="Road sign illustration for this question">' +
          getSignSvg(q.signId) +
          "</div>"
        : "";

      var optionsHtml = q.options
        .map(function (opt, idx) {
          return (
            '<button type="button" class="quiz-option" data-index="' +
            idx +
            '">' +
            '  <span class="quiz-option__letter" aria-hidden="true">' +
            letters[idx] +
            "</span>" +
            '  <span class="quiz-option__text">' +
            escapeHtml(opt) +
            "</span>" +
            '  <span class="quiz-option__mark" aria-hidden="true"></span>' +
            "</button>"
          );
        })
        .join("");

      root.innerHTML =
        '<div class="quiz-question-meta">' +
        escapeHtml(q.topic) +
        " · Question " +
        (currentIndex + 1) +
        " of " +
        QUIZ_QUESTIONS.length +
        "</div>" +
        '<div class="quiz-question-row">' +
        previewHtml +
        '  <h2 class="quiz-question">' +
        escapeHtml(q.question) +
        "</h2>" +
        "</div>" +
        '<div class="quiz-options" id="quiz-options">' +
        optionsHtml +
        "</div>" +
        '<div id="quiz-feedback-slot" aria-live="polite"></div>' +
        '<div class="quiz-footer">' +
        '  <button type="button" class="btn btn--secondary btn--sm" id="quiz-restart-inline">Restart Quiz</button>' +
        '  <button type="button" class="btn btn--primary" id="quiz-next-btn" disabled>' +
        (currentIndex === QUIZ_QUESTIONS.length - 1 ? "See Final Results" : "Next Question") +
        "</button>" +
        "</div>";

      var optionButtons = root.querySelectorAll(".quiz-option");
      optionButtons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (answered) {
            return;
          }
          answered = true;

          var chosen = Number(btn.getAttribute("data-index"));
          var isCorrect = chosen === q.correctIndex;
          if (isCorrect) {
            score += 1;
          }

          history.push({
            question: q.question,
            topic: q.topic,
            isCorrect: isCorrect,
            correctAnswer: q.options[q.correctIndex]
          });

          optionButtons.forEach(function (other, idx) {
            other.disabled = true;
            var mark = other.querySelector(".quiz-option__mark");
            if (idx === q.correctIndex) {
              other.classList.add("is-correct");
              if (mark) {
                mark.textContent = "✓ Correct";
              }
            } else if (idx === chosen && !isCorrect) {
              other.classList.add("is-incorrect");
              if (mark) {
                mark.textContent = "✕ Your choice";
              }
            }
          });

          var slot = document.getElementById("quiz-feedback-slot");
          if (slot) {
            slot.innerHTML =
              '<div class="quiz-feedback ' +
              (isCorrect ? "is-correct" : "is-incorrect") +
              '">' +
              '  <div class="quiz-feedback__title">' +
              (isCorrect ? "✓ Correct! Well spotted." : "✕ Not quite. Here is why:") +
              "</div>" +
              "  <p>" +
              escapeHtml(q.explanation) +
              "</p>" +
              "</div>";
          }

          if (scoreLabel) {
            scoreLabel.textContent = "Score: " + score + " / " + QUIZ_QUESTIONS.length;
          }
          if (progressFill) {
            progressFill.style.width = ((currentIndex + 1) / QUIZ_QUESTIONS.length) * 100 + "%";
          }

          var nextBtn = document.getElementById("quiz-next-btn");
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.focus();
          }
        });
      });

      var nextBtn = document.getElementById("quiz-next-btn");
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (!answered) {
            return;
          }
          currentIndex += 1;
          if (currentIndex < QUIZ_QUESTIONS.length) {
            renderQuestion();
          } else {
            renderResults();
          }
        });
      }

      var restartInline = document.getElementById("quiz-restart-inline");
      if (restartInline) {
        restartInline.addEventListener("click", restartQuiz);
      }
    }

    function renderResults() {
      updateBar();
      var total = QUIZ_QUESTIONS.length;
      var incorrect = total - score;
      var pct = Math.round((score / total) * 100);

      var tier;
      var message;
      if (pct >= 90) {
        tier = "Road Safety Champion";
        message = "Superb work! You understand Indian road signs, signals, and safe everyday habits very well. Share what you know with younger students too.";
      } else if (pct >= 70) {
        tier = "Alert Road Navigator";
        message = "Strong result! You know most road safety rules well. Take a quick look at the questions you missed below to become even sharper.";
      } else if (pct >= 45) {
        tier = "Safety Learner in Progress";
        message = "Good effort! Flip through the road-sign library and replay the safety drills to feel completely confident next time.";
      } else {
        tier = "Keep Practising";
        message = "Every Road Safety Hero starts by learning the basics. Explore the Road Signs page and try this quiz again whenever you are ready.";
      }

      var reviewHtml = history
        .map(function (entry, idx) {
          return (
            '<li class="results-review-item">' +
            "  <div>" +
            "    <strong>" +
            (idx + 1) +
            ".</strong> " +
            escapeHtml(entry.question) +
            (entry.isCorrect
              ? ""
              : '<div style="margin-top:4px;font-size:0.86rem;color:#474f56;">Correct answer: ' +
                escapeHtml(entry.correctAnswer) +
                "</div>") +
            "  </div>" +
            '  <span class="results-review-status ' +
            (entry.isCorrect ? "is-correct" : "is-incorrect") +
            '">' +
            (entry.isCorrect ? "✓ Correct" : "✕ Review") +
            "</span>" +
            "</li>"
          );
        })
        .join("");

      root.innerHTML =
        '<div class="results-summary">' +
        '  <span class="results-badge">' +
        escapeHtml(tier) +
        "</span>" +
        '  <div class="results-score">' +
        score +
        " / " +
        total +
        "</div>" +
        "  <p>" +
        escapeHtml(message) +
        "</p>" +
        '  <div class="results-stats">' +
        '    <div class="result-stat result-stat--good"><strong>' +
        score +
        "</strong><span>Correct answers</span></div>" +
        '    <div class="result-stat result-stat--bad"><strong>' +
        incorrect +
        "</strong><span>To review</span></div>" +
        '    <div class="result-stat result-stat--acc"><strong>' +
        pct +
        "%</strong><span>Accuracy</span></div>" +
        "  </div>" +
        "</div>" +
        "<div>" +
        "  <h3>Question-by-Question Review</h3>" +
        '  <ul class="results-review-list">' +
        reviewHtml +
        "</ul>" +
        "</div>" +
        '<div class="results-actions">' +
        '  <button type="button" class="btn btn--primary" id="quiz-restart-btn">Restart Quiz</button>' +
        '  <a href="signs.html" class="btn btn--green">Explore Road Signs</a>' +
        '  <a href="index.html" class="btn btn--secondary">Return Home</a>' +
        "</div>";

      var restartBtn = document.getElementById("quiz-restart-btn");
      if (restartBtn) {
        restartBtn.addEventListener("click", restartQuiz);
      }
    }

    function restartQuiz() {
      currentIndex = 0;
      score = 0;
      history = [];
      renderQuestion();
      root.scrollIntoView({ behavior: "auto", block: "start" });
    }

    renderQuestion();
  }

  /* ------------------------------------------------------------------------
     Boot all modules on DOMContentLoaded
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initNavigation();
    initBackToTop();
    initSafetyDrill();
    initDailyChallenge();
    initSignsLibrary();
    initQuiz();
  });
})();
