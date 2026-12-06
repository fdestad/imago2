const homePage =
  document.getElementById("home-page");

const venuesPage =
  document.getElementById("venues-page");

const venueDetailPage =
  document.getElementById("venue-detail-page");

const currentList =
  document.getElementById("current-list");

const upcomingList =
  document.getElementById("upcoming-list");

const maintenantHeading =
  document.getElementById("maintenant-heading");

const bientotHeading =
  document.getElementById("bientot-heading");

const venuesMarquee =
  document.getElementById("venues-marquee");

const venueDetailTitle =
  document.getElementById("venue-detail-title");

const venueDetailList =
  document.getElementById("venue-detail-list");

const detail =
  document.getElementById("detail");

const detailContent =
  document.getElementById("detail-content");

const detailClose =
  document.getElementById("detail-close");


let exhibitions = [];
let venues = {};

let currentPage = "venues";
let currentVenue = null;

const FAVORITES_KEY =
  "imago2-favorites";


/* ==================================================
   DATE
   ================================================== */

function formatDate(dateString) {

  if (!dateString) {
    return "";
  }

  const date =
    new Date(
      `${dateString}T00:00:00`
    );

  return date.toLocaleDateString(
    "fr-FR",
    {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    }
  );

}


/* ==================================================
   FAVORITES
   ================================================== */

function getFavorites() {

  try {

    return JSON.parse(
      localStorage.getItem(
        FAVORITES_KEY
      )
    ) || [];

  } catch {

    return [];

  }

}


function saveFavorites(favorites) {

  localStorage.setItem(
    FAVORITES_KEY,
    JSON.stringify(favorites)
  );

}


function getExhibitionId(exhibition) {

  return [
    exhibition.title,
    exhibition.venue,
    exhibition.start || "",
    exhibition.end || ""
  ].join("|");

}


function isFavorite(exhibition) {

  return getFavorites().includes(
    getExhibitionId(exhibition)
  );

}


function syncFavoriteVisuals() {

  const favorites =
    getFavorites();

  document
    .querySelectorAll(".exhibition")
    .forEach(
      (element) => {

        const id =
          element.dataset.exhibitionId;

        if (!id) {
          return;
        }

        element.classList.toggle(
          "favorite",
          favorites.includes(id)
        );

      }
    );

}


function toggleFavorite(
  exhibition,
  element
) {

  const id =
    getExhibitionId(exhibition);

  const favorites =
    getFavorites();

  const index =
    favorites.indexOf(id);

  if (index === -1) {

    favorites.push(id);

  } else {

    favorites.splice(
      index,
      1
    );

  }

  saveFavorites(
    favorites
  );

  syncFavoriteVisuals();

}


/* ==================================================
   STICKY HEADERS
   ================================================== */

function updateStickyHeaders() {

  if (
    currentPage !== "home"
  ) {

    return;

  }


  const maintenantOffset =
    maintenantHeading.dataset.offset
      ? Number(
          maintenantHeading.dataset.offset
        )
      : maintenantHeading.offsetTop;


  const bientotOffset =
    bientotHeading.dataset.offset
      ? Number(
          bientotHeading.dataset.offset
        )
      : bientotHeading.offsetTop;


  const headerHeight =
    maintenantHeading.offsetHeight;


  if (
    window.scrollY >=
    maintenantOffset
  ) {

    maintenantHeading.classList.add(
      "is-fixed"
    );

  } else {

    maintenantHeading.classList.remove(
      "is-fixed"
    );

  }


  const bientotThreshold =
    bientotOffset -
    headerHeight;


  if (
    window.scrollY >=
    bientotThreshold
  ) {

    bientotHeading.classList.add(
      "is-fixed"
    );

  } else {

    bientotHeading.classList.remove(
      "is-fixed"
    );

  }

}


function measureSectionHeaders() {

  maintenantHeading.classList.remove(
    "is-fixed"
  );

  bientotHeading.classList.remove(
    "is-fixed"
  );


  maintenantHeading.dataset.offset =
    maintenantHeading.offsetTop;

  bientotHeading.dataset.offset =
    bientotHeading.offsetTop;


  updateStickyHeaders();

}


window.addEventListener(
  "scroll",
  updateStickyHeaders,
  {
    passive: true
  }
);


window.addEventListener(
  "storage",
  (event) => {

    if (
      event.key === FAVORITES_KEY
    ) {

      syncFavoriteVisuals();

    }

  }
);


/* ==================================================
   RESIZE
   ================================================== */

window.addEventListener(
  "resize",
  () => {

    if (
      currentPage === "home"
    ) {

      measureSectionHeaders();

    }


    if (
      currentPage === "venues"
    ) {

      rebuildVenueMarquee();

    }

  }
);


/* ==================================================
   SECTION NAVIGATION
   ================================================== */

function goToMaintenant() {

  const target =
    Number(
      maintenantHeading.dataset.offset ||
      maintenantHeading.offsetTop
    );


  window.scrollTo({
    top: target,
    behavior: "smooth"
  });

}


function goToBientot() {

  const bientotOffset =
    Number(
      bientotHeading.dataset.offset ||
      bientotHeading.offsetTop
    );


  const headerHeight =
    maintenantHeading.offsetHeight;


  window.scrollTo({
    top:
      bientotOffset -
      headerHeight,
    behavior: "smooth"
  });

}


maintenantHeading.addEventListener(
  "click",
  goToMaintenant
);

bientotHeading.addEventListener(
  "click",
  goToBientot
);


/* ==================================================
   KEYBOARD
   ================================================== */

maintenantHeading.addEventListener(
  "keydown",
  (event) => {

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {

      event.preventDefault();

      goToMaintenant();

    }

  }
);


bientotHeading.addEventListener(
  "keydown",
  (event) => {

    if (
      event.key === "Enter" ||
      event.key === " "
    ) {

      event.preventDefault();

      goToBientot();

    }

  }
);


/* ==================================================
   EXHIBITION
   ================================================== */

function createExhibitionElement(
  exhibition
) {

  const element =
    document.createElement("article");

  element.className =
    "exhibition";


  element.dataset.exhibitionId =
    getExhibitionId(exhibition);


  if (
    isFavorite(exhibition)
  ) {

    element.classList.add(
      "favorite"
    );

  }


  const information =
    document.createElement("div");


  const title =
    document.createElement("h3");

  title.className =
    "exhibition-title";

  title.textContent =
    exhibition.title;


  const venue =
    document.createElement("div");

  venue.className =
    "exhibition-venue";

  venue.textContent =
    exhibition.venue;


  information.appendChild(
    title
  );

  information.appendChild(
    venue
  );


  const date =
    document.createElement("div");

  date.className =
    "exhibition-date";


  if (
    exhibition.status === "upcoming"
  ) {

    date.textContent =
      `À partir du ${formatDate(
        exhibition.start
      )}`;

  } else {

    date.textContent =
      `Jusqu'au ${formatDate(
        exhibition.end
      )}`;

  }


  element.appendChild(
    information
  );

  element.appendChild(
    date
  );


  let startX = 0;
  let startY = 0;

  let active = false;
  let horizontal = false;

  let signedX = 0;

  let suppressClick = false;


  element.addEventListener(
    "pointerdown",
    (event) => {

      if (
        event.pointerType === "mouse"
      ) {

        return;

      }


      startX =
        event.clientX;

      startY =
        event.clientY;

      active =
        true;

      horizontal =
        false;

      signedX =
        0;

      suppressClick =
        false;


      try {

        element.setPointerCapture(
          event.pointerId
        );

      } catch {
        /* ignored */
      }

    }
  );


  element.addEventListener(
    "pointermove",
    (event) => {

      if (
        !active ||
        event.pointerType === "mouse"
      ) {

        return;

      }


      const dx =
        event.clientX -
        startX;

      const dy =
        event.clientY -
        startY;


      if (
        !horizontal
      ) {

        if (
          Math.abs(dx) < 10 &&
          Math.abs(dy) < 10
        ) {

          return;

        }


        if (
          Math.abs(dy) >
          Math.abs(dx)
        ) {

          active =
            false;

          return;

        }


        horizontal =
          true;

      }


      if (
        !horizontal
      ) {

        return;

      }


      event.preventDefault();


      signedX =
        dx;


      const currentX =
        Math.max(
          0,
          dx
        );


      element.classList.add(
        "swiping"
      );


      element.style.transform =
        `translate3d(${Math.min(
          currentX,
          120
        )}px, 0, 0)`;

    },
    {
      passive: false
    }
  );


  element.addEventListener(
    "pointerup",
    () => {

      if (!active) {
        return;
      }


      active =
        false;


      if (
        horizontal &&
        signedX >= 70
      ) {

        toggleFavorite(
          exhibition,
          element
        );

        suppressClick =
          true;

      }

      else if (
        horizontal &&
        signedX <= -70
      ) {

        suppressClick =
          true;


        if (
          currentPage === "home"
        ) {

          navigateHomeToVenues();

        }

        else if (
          currentPage === "venue-detail"
        ) {

          navigateVenueToVenues();

        }

      }


      element.classList.remove(
        "swiping"
      );

      element.style.transform =
        "";

      signedX =
        0;

      horizontal =
        false;

    }
  );


  element.addEventListener(
    "pointercancel",
    () => {

      active =
        false;

      horizontal =
        false;

      signedX =
        0;

      element.classList.remove(
        "swiping"
      );

      element.style.transform =
        "";

    }
  );


  element.addEventListener(
    "click",
    () => {

      if (
        suppressClick
      ) {

        suppressClick =
          false;

        return;

      }


      openDetail(
        exhibition
      );

    }
  );


  return element;

}


/* ==================================================
   RENDER LIST
   ================================================== */

function renderList(
  container,
  items
) {

  container.innerHTML =
    "";


  if (
    !items.length
  ) {

    const empty =
      document.createElement("p");

    empty.className =
      "empty";

    empty.textContent =
      "Aucune exposition";

    container.appendChild(
      empty
    );

    return;

  }


  items.forEach(
    (exhibition) => {

      container.appendChild(
        createExhibitionElement(
          exhibition
        )
      );

    }
  );

}


/* ==================================================
   VENUE DATA
   ================================================== */

function getVenueExhibitions(
  venueName
) {

  return exhibitions
    .filter(
      (exhibition) =>
        exhibition.venue === venueName
    )
    .sort(
      (a, b) => {

        if (
          a.status !== b.status
        ) {

          return a.status === "current"
            ? -1
            : 1;

        }


        if (
          a.status === "current"
        ) {

          return String(
            a.end || ""
          ).localeCompare(
            String(
              b.end || ""
            )
          );

        }


        return String(
          a.start || ""
        ).localeCompare(
          String(
            b.start || ""
          )
        );

      }
    );

}


/* ==================================================
   VENUE DETAIL
   ================================================== */

function openVenue(
  venueName
) {

  if (
    !venues[venueName]
  ) {

    return;

  }


  currentVenue =
    venueName;


  venueDetailTitle.textContent =
    venueName;


  renderList(
    venueDetailList,
    getVenueExhibitions(
      venueName
    )
  );


  showPage(
    "venue-detail",
    "bottom"
  );


  window.scrollTo({
    top: 0,
    behavior: "auto"
  });

}


/* ==================================================
   VENUE DETAIL SWIPE
   ================================================== */

let venueDetailGesture = {

  active: false,

  startX: 0,

  startY: 0

};


venueDetailPage.addEventListener(
  "pointerdown",
  (event) => {

    if (
      event.pointerType === "mouse"
    ) {

      return;

    }


    if (
      event.target.closest(
        ".exhibition"
      )
    ) {

      venueDetailGesture.active =
        false;

      return;

    }


    venueDetailGesture.active =
      true;

    venueDetailGesture.startX =
      event.clientX;

    venueDetailGesture.startY =
      event.clientY;

  }
);


venueDetailPage.addEventListener(
  "pointerup",
  (event) => {

    if (
      !venueDetailGesture.active
    ) {

      return;

    }


    const dx =
      event.clientX -
      venueDetailGesture.startX;

    const dy =
      event.clientY -
      venueDetailGesture.startY;


    venueDetailGesture.active =
      false;


    if (
      dx <= -70 &&
      Math.abs(dx) >
      Math.abs(dy)
    ) {

      navigateVenueToVenues();

    }

  }
);


venueDetailPage.addEventListener(
  "pointercancel",
  () => {

    venueDetailGesture.active =
      false;

  }
);


/* ==================================================
   MARQUEE DATA
   ================================================== */

const marqueeRows = [];

let venueNames = [];

const MARQUEE_ROW_COUNT = 10;

const MARQUEE_SPEEDS = [
  55,
  29,
  49,
  65,
  38,
  70,
  50,
  33,
  48,
  89
];


/*
  Ordre fixe et différent pour chaque ligne.
  Cela évite que toutes les lignes présentent
  les venues dans le même ordre.
*/

const MARQUEE_ORDERS = [

  [
    "MAD",
    "Cité de l’architecture",
    "Zadkine",
    "Agnès B.",
    "Bourse",
    "Jeu de Paume",
    "Arsenal",
    "MAC VAL",
    "Bourdelle",
    "Cartier-Bresson",
    "Cartier",
    "Louvre",
    "Picasso",
    "FLV",
    "Galliera",
    "Orangerie",
    "Lafayette",
    "MAM",
    "Orsay",
    "Cernuschi",
    "Marmottan",
    "Grand Palais",
    "Petit Palais",
    "BnF",
    "IMA",
    "Palais de Tokyo",
    "Jacquemart-André",
    "Luxembourg",
    "MEP"
  ],

  [
    "Louvre",
    "Agnès B.",
    "Cartier",
    "Bourse",
    "Bourdelle",
    "Palais de Tokyo",
    "Cité de l’architecture",
    "Marmottan",
    "Petit Palais",
    "Orangerie",
    "Orsay",
    "MEP",
    "BnF",
    "Picasso",
    "IMA",
    "Cartier-Bresson",
    "Arsenal",
    "MAC VAL",
    "FLV",
    "Zadkine",
    "Cernuschi",
    "Galliera",
    "Jeu de Paume",
    "Luxembourg",
    "Grand Palais",
    "MAM",
    "MAD",
    "Jacquemart-André",
    "Lafayette"
  ],

  [
    "Cité de l’architecture",
    "Luxembourg",
    "Orsay",
    "Louvre",
    "Cartier",
    "Picasso",
    "Arsenal",
    "FLV",
    "MAD",
    "Orangerie",
    "Lafayette",
    "Agnès B.",
    "Cernuschi",
    "Bourse",
    "Bourdelle",
    "Jeu de Paume",
    "Marmottan",
    "MAC VAL",
    "Petit Palais",
    "Palais de Tokyo",
    "Zadkine",
    "Jacquemart-André",
    "BnF",
    "MAM",
    "IMA",
    "Grand Palais",
    "Cartier-Bresson",
    "Galliera",
    "MEP"
  ],

  [
    "MAM",
    "MEP",
    "Palais de Tokyo",
    "Lafayette",
    "Marmottan",
    "IMA",
    "Bourse",
    "Grand Palais",
    "Cernuschi",
    "Louvre",
    "MAC VAL",
    "Arsenal",
    "Galliera",
    "Jeu de Paume",
    "FLV",
    "Cité de l’architecture",
    "Cartier",
    "Jacquemart-André",
    "Petit Palais",
    "Orsay",
    "Cartier-Bresson",
    "Orangerie",
    "Bourdelle",
    "MAD",
    "Zadkine",
    "Picasso",
    "Agnès B.",
    "Luxembourg",
    "BnF"
  ],

  [
    "MAC VAL",
    "Zadkine",
    "BnF",
    "Marmottan",
    "Bourdelle",
    "Orangerie",
    "Bourse",
    "Arsenal",
    "Cernuschi",
    "Lafayette",
    "Grand Palais",
    "MAM",
    "Galliera",
    "Luxembourg",
    "Jeu de Paume",
    "Cartier-Bresson",
    "Orsay",
    "IMA",
    "Cité de l’architecture",
    "MEP",
    "Picasso",
    "Cartier",
    "Petit Palais",
    "FLV",
    "Palais de Tokyo",
    "Agnès B.",
    "MAD",
    "Jacquemart-André",
    "Louvre"
  ],

  [
    "Luxembourg",
    "Agnès B.",
    "Bourse",
    "FLV",
    "Cité de l’architecture",
    "Palais de Tokyo",
    "MEP",
    "Galliera",
    "Marmottan",
    "Arsenal",
    "MAD",
    "Cartier-Bresson",
    "Jeu de Paume",
    "Orangerie",
    "Petit Palais",
    "MAM",
    "Zadkine",
    "IMA",
    "BnF",
    "Cartier",
    "Bourdelle",
    "Cernuschi",
    "MAC VAL",
    "Louvre",
    "Orsay",
    "Jacquemart-André",
    "Grand Palais",
    "Lafayette",
    "Picasso"
  ],

  [
    "Zadkine",
    "Palais de Tokyo",
    "Galliera",
    "Cité de l’architecture",
    "Cartier-Bresson",
    "Picasso",
    "IMA",
    "MAC VAL",
    "Petit Palais",
    "FLV",
    "Orsay",
    "Lafayette",
    "MEP",
    "Cartier",
    "Bourdelle",
    "Luxembourg",
    "Marmottan",
    "Grand Palais",
    "Agnès B.",
    "MAD",
    "Orangerie",
    "Bourse",
    "Jeu de Paume",
    "Jacquemart-André",
    "Cernuschi",
    "MAM",
    "Louvre",
    "Arsenal",
    "BnF"
  ],

  [
    "Picasso",
    "Petit Palais",
    "Orangerie",
    "Bourdelle",
    "MAD",
    "Zadkine",
    "Jeu de Paume",
    "Cernuschi",
    "IMA",
    "Luxembourg",
    "Cartier",
    "Grand Palais",
    "Louvre",
    "Cité de l’architecture",
    "Jacquemart-André",
    "Bourse",
    "Orsay",
    "MAM",
    "BnF",
    "MEP",
    "MAC VAL",
    "Arsenal",
    "Marmottan",
    "Galliera",
    "Agnès B.",
    "Palais de Tokyo",
    "Lafayette",
    "Cartier-Bresson",
    "FLV"
  ],

  [
    "Jacquemart-André",
    "Palais de Tokyo",
    "FLV",
    "Lafayette",
    "Cartier-Bresson",
    "Picasso",
    "Louvre",
    "Arsenal",
    "Cartier",
    "Luxembourg",
    "Jeu de Paume",
    "Orsay",
    "Cernuschi",
    "Marmottan",
    "Grand Palais",
    "MAM",
    "IMA",
    "Cité de l’architecture",
    "MAC VAL",
    "Bourdelle",
    "MAD",
    "Agnès B.",
    "Bourse",
    "Petit Palais",
    "Galliera",
    "Orangerie",
    "Zadkine",
    "BnF",
    "MEP"
  ],

  [
    "BnF",
    "Bourdelle",
    "Lafayette",
    "Grand Palais",
    "Agnès B.",
    "Marmottan",
    "Louvre",
    "IMA",
    "Petit Palais",
    "Palais de Tokyo",
    "Cartier",
    "MAD",
    "MEP",
    "Picasso",
    "Cartier-Bresson",
    "Galliera",
    "Orangerie",
    "Cité de l’architecture",
    "MAC VAL",
    "Arsenal",
    "Cernuschi",
    "Jacquemart-André",
    "Orsay",
    "Jeu de Paume",
    "MAM",
    "Zadkine",
    "Luxembourg",
    "FLV",
    "Bourse"
  ]

];


/* ==================================================
   VENUE ITEM
   ================================================== */

function createVenueItem(
  venueName,
  itemIndex
) {

  const item =
    document.createElement("button");

  item.type =
    "button";

  item.className =
    "venue-marquee-item";


  if (
    itemIndex % 2 === 1
  ) {

    item.classList.add(
      "is-bold"
    );

  }


  item.textContent =
    venueName;

  item.dataset.venue =
    venueName;

  item.setAttribute(
    "aria-label",
    `Voir les expositions à ${venueName}`
  );

  return item;

}


/* ==================================================
   MARQUEE ROW
   ================================================== */

function buildMarqueeRow(
  rowIndex
) {

  const row =
    document.createElement("div");

  row.className =
    "venue-marquee-row";

  row.dataset.rowIndex =
    String(rowIndex);


  const track =
    document.createElement("div");

  track.className =
    "venue-marquee-track";


  const configuredOrder =
    MARQUEE_ORDERS[
      rowIndex %
      MARQUEE_ORDERS.length
    ] || [];


  const configuredSet =
    new Set(
      configuredOrder
    );


  /*
    On utilise l'ordre défini pour cette ligne.
    Si de nouveaux lieux apparaissent dans
    exhibitions.json, ils sont ajoutés à la fin.
  */

  const sequence =
    venueNames.length
      ? [
          ...configuredOrder.filter(
            (venueName) =>
              venueNames.includes(
                venueName
              )
          ),
          ...venueNames.filter(
            (venueName) =>
              !configuredSet.has(
                venueName
              )
          )
        ]
      : [];


  const group =
    document.createElement("div");

  group.className =
    "venue-marquee-group";


  for (
    let repetition = 0;
    repetition < 8;
    repetition++
  ) {

    sequence.forEach(
      (venueName, itemIndex) => {

        group.appendChild(
          createVenueItem(
            venueName,
            itemIndex
          )
        );

      }
    );
  }


  const groupClone =
    group.cloneNode(true);

  groupClone.setAttribute(
    "aria-hidden",
    "true"
  );


  groupClone
    .querySelectorAll(
      ".venue-marquee-item"
    )
    .forEach(
      (item) => {

        item.tabIndex =
          -1;

      }
    );


  track.appendChild(
    group
  );

  track.appendChild(
    groupClone
  );


  row.appendChild(
    track
  );

  venuesMarquee.appendChild(
    row
  );


  const state = {

    row,

    track,

    position: 0,

    speed:
      MARQUEE_SPEEDS[
        rowIndex %
        MARQUEE_SPEEDS.length
      ],

    direction: -1,

    cycleWidth: 0,

    dragging: false,

    pointerId: null,

    dragStartX: 0,

    dragStartY: 0,

    dragStartPosition: 0,

    moved: false,

    horizontalDecision: false,

    verticalGesture: false,

    lastTime:
      performance.now()

  };


  marqueeRows.push(
    state
  );


  setupMarqueePointer(
    state
  );


  row.addEventListener(
    "click",
    (event) => {

      const item =
        event.target.closest(
          ".venue-marquee-item"
        );


      if (
        !item ||
        !row.contains(item)
      ) {

        return;

      }


      if (
        row.dataset.dragged ===
        "true"
      ) {

        row.dataset.dragged =
          "false";

        return;

      }


      const venueName =
        item.dataset.venue;


      if (venueName) {

        openVenue(
          venueName
        );

      }

    }
  );


  return state;

}


/* ==================================================
   MEASURE MARQUEE
   ================================================== */

function measureMarqueeRow(
  state
) {

  const firstGroup =
    state.track.querySelector(
      ".venue-marquee-group"
    );


  if (
    !firstGroup
  ) {

    return;

  }


  const cycleWidth =
    firstGroup.getBoundingClientRect().width;


  if (
    cycleWidth > 0
  ) {

    state.cycleWidth =
      cycleWidth;

  }

}


/* ==================================================
   NORMALIZE MARQUEE LOOP
   ================================================== */

function normalizePosition(
  position,
  cycleWidth
) {

  if (
    !cycleWidth
  ) {

    return position;

  }


  position =
    position %
    cycleWidth;


  if (
    position > 0
  ) {

    position -=
      cycleWidth;

  }


  return position;

}


function renderMarqueeRow(
  state
) {

  state.position =
    normalizePosition(
      state.position,
      state.cycleWidth
    );


  state.track.style.transform =
    `translate3d(${state.position}px, 0, 0)`;

}


/* ==================================================
   MARQUEE POINTER
   ================================================== */

function setupMarqueePointer(
  state
) {

  const row =
    state.row;


  row.addEventListener(
    "pointerdown",
    (event) => {

      if (
        event.pointerType === "mouse"
      ) {

        return;

      }


      if (
        event.isPrimary === false
      ) {

        return;

      }


      state.pointerId =
        event.pointerId;

      state.dragStartX =
        event.clientX;

      state.dragStartY =
        event.clientY;

      state.dragStartPosition =
        state.position;

      state.dragging =
        true;

      state.moved =
        false;

      state.horizontalDecision =
        false;

      state.verticalGesture =
        false;


      row.dataset.dragged =
        "false";


      row.classList.add(
        "is-dragging"
      );


      try {

        row.setPointerCapture(
          event.pointerId
        );

      } catch {
        /* ignored */
      }

    }
  );


  row.addEventListener(
    "pointermove",
    (event) => {

      if (
        !state.dragging ||
        event.pointerId !==
        state.pointerId
      ) {

        return;

      }


      const dx =
        event.clientX -
        state.dragStartX;

      const dy =
        event.clientY -
        state.dragStartY;


      if (
        !state.horizontalDecision
      ) {

        if (
          Math.abs(dx) < 8 &&
          Math.abs(dy) < 8
        ) {

          return;

        }


        if (
          Math.abs(dy) >
          Math.abs(dx)
        ) {

          state.verticalGesture =
            true;

          state.dragging =
            false;

          state.horizontalDecision =
            true;


          row.classList.remove(
            "is-dragging"
          );


          navigateVenuesToHome();


          try {

            row.releasePointerCapture(
              event.pointerId
            );

          } catch {
            /* ignored */
          }


          return;

        }


        state.horizontalDecision =
          true;

        state.moved =
          true;

        row.dataset.dragged =
          "true";

      }


      if (
        state.verticalGesture
      ) {

        return;

      }


      event.preventDefault();


      state.position =
        state.dragStartPosition +
        dx;


      renderMarqueeRow(
        state
      );

    },
    {
      passive: false
    }
  );


  row.addEventListener(
    "pointerup",
    (event) => {

      if (
        event.pointerId !==
        state.pointerId
      ) {

        return;

      }


      finishMarqueePointer(
        state
      );

    }
  );


  row.addEventListener(
    "pointercancel",
    (event) => {

      if (
        event.pointerId !==
        state.pointerId
      ) {

        return;

      }


      cancelMarqueePointer(
        state
      );

    }
  );


  row.addEventListener(
    "lostpointercapture",
    () => {

      if (
        state.dragging
      ) {

        finishMarqueePointer(
          state
        );

      }

    }
  );

}


function finishMarqueePointer(
  state
) {

  const row =
    state.row;


  state.dragging =
    false;


  row.classList.remove(
    "is-dragging"
  );


  if (
    state.moved
  ) {

    row.dataset.dragged =
      "true";


    window.setTimeout(
      () => {

        row.dataset.dragged =
          "false";

      },
      100
    );

  }


  state.pointerId =
    null;

  state.moved =
    false;

  state.horizontalDecision =
    false;

  state.verticalGesture =
    false;

}


function cancelMarqueePointer(
  state
) {

  const row =
    state.row;


  state.dragging =
    false;

  state.moved =
    false;

  state.horizontalDecision =
    false;

  state.verticalGesture =
    false;

  state.pointerId =
    null;


  row.classList.remove(
    "is-dragging"
  );

  row.dataset.dragged =
    "false";

}


/* ==================================================
   BUILD MARQUEE
   ================================================== */

function rebuildVenueMarquee() {

  marqueeRows.length =
    0;

  venuesMarquee.innerHTML =
    "";


  if (
    !venueNames.length
  ) {

    return;

  }


  for (
    let index = 0;
    index < MARQUEE_ROW_COUNT;
    index++
  ) {

    buildMarqueeRow(
      index
    );

  }


  requestAnimationFrame(
    () => {

      marqueeRows.forEach(
        (state, index) => {

          measureMarqueeRow(
            state
          );


          if (
            !state.cycleWidth
          ) {

            return;

          }


          const initialOffset =
            (
              0.11 +
              index * 0.043
            ) *
            state.cycleWidth;


          state.position =
            -initialOffset;


          renderMarqueeRow(
            state
          );


          state.lastTime =
            performance.now();

        }
      );

    }
  );

}


/* ==================================================
   MARQUEE ANIMATION
   ================================================== */

let marqueeAnimationFrame =
  null;


function animateMarquee(
  timestamp
) {

  const reducedMotion =
    window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;


  marqueeRows.forEach(
    (state) => {

      if (
        state.dragging
      ) {

        state.lastTime =
          timestamp;

        return;

      }


      const elapsed =
        Math.min(
          timestamp -
          state.lastTime,
          50
        );


      state.lastTime =
        timestamp;


      if (
        reducedMotion
      ) {

        return;

      }


      state.position +=
        (
          state.speed *
          state.direction *
          elapsed
        ) / 1000;


      renderMarqueeRow(
        state
      );

    }
  );


  marqueeAnimationFrame =
    requestAnimationFrame(
      animateMarquee
    );

}


function startMarqueeAnimation() {

  if (
    marqueeAnimationFrame
  ) {

    cancelAnimationFrame(
      marqueeAnimationFrame
    );

  }


  marqueeAnimationFrame =
    requestAnimationFrame(
      animateMarquee
    );

}


/* ==================================================
   PAGE TRANSITIONS
   ================================================== */

function transitionVenuesToHome() {

  currentPage =
    "home";


  syncFavoriteVisuals();


  document.body.dataset.transition =
    "venues-to-home";

  document.body.dataset.page =
    "home";

  document.body.classList.add(
    "page-transitioning"
  );


  homePage.classList.add(
    "is-active"
  );

  homePage.setAttribute(
    "aria-hidden",
    "false"
  );


  venuesPage.classList.add(
    "is-active"
  );

  venuesPage.setAttribute(
    "aria-hidden",
    "false"
  );


  venuesPage.classList.add(
    "venues-exiting"
  );


  document.body.style.overflow =
    "hidden";


  window.setTimeout(
    () => {

      venuesPage.classList.remove(
        "venues-exiting"
      );

      venuesPage.classList.remove(
        "is-active"
      );

      venuesPage.setAttribute(
        "aria-hidden",
        "true"
      );


      document.body.classList.remove(
        "page-transitioning"
      );


      finishPageSetup(
        "home"
      );

    },
    460
  );

}


function showPage(
  pageName,
  direction = "bottom"
) {

  currentPage =
    pageName;


  syncFavoriteVisuals();


  const previousPage =
    document.body.dataset.page ||
    "";


  if (
    previousPage === "venues" &&
    pageName === "home"
  ) {

    transitionVenuesToHome();

    return;

  }


  document.body.dataset.transition =
    direction;

  document.body.dataset.page =
    pageName;


  homePage.classList.remove(
    "transition-enter",
    "transition-active"
  );

  venuesPage.classList.remove(
    "transition-enter",
    "transition-active"
  );

  venueDetailPage.classList.remove(
    "transition-enter",
    "transition-active"
  );


  const pages = [
    {
      element: homePage,
      name: "home"
    },
    {
      element: venuesPage,
      name: "venues"
    },
    {
      element: venueDetailPage,
      name: "venue-detail"
    }
  ];


  pages.forEach(
    ({ element, name }) => {

      const active =
        name === pageName;


      if (active) {

        element.classList.add(
          "is-active"
        );

      } else {

        element.classList.remove(
          "is-active"
        );

      }


      element.setAttribute(
        "aria-hidden",
        active
          ? "false"
          : "true"
      );

    }
  );


  if (
    !previousPage
  ) {

    finishPageSetup(
      pageName
    );

    return;

  }


  const activeElement =
    pages.find(
      ({ name }) =>
        name === pageName
    )?.element;


  if (!activeElement) {

    finishPageSetup(
      pageName
    );

    return;

  }


  void activeElement.offsetWidth;


  activeElement.classList.add(
    "transition-enter"
  );


  requestAnimationFrame(
    () => {

      activeElement.classList.add(
        "transition-active"
      );

    }
  );


  window.setTimeout(
    () => {

      activeElement.classList.remove(
        "transition-enter",
        "transition-active"
      );

      finishPageSetup(
        pageName
      );

    },
    300
  );

}


function finishPageSetup(
  pageName
) {

  if (
    pageName === "home"
  ) {

    document.body.style.overflow =
      "";


    requestAnimationFrame(
      () => {

        measureSectionHeaders();

      }
    );


    return;

  }


  if (
    pageName === "venues"
  ) {

    document.body.style.overflow =
      "hidden";


    window.scrollTo({
      top: 0,
      behavior: "auto"
    });


    if (
      !marqueeRows.length
    ) {

      rebuildVenueMarquee();

    }


    return;

  }


  if (
    pageName === "venue-detail"
  ) {

    document.body.style.overflow =
      "";


    window.scrollTo({
      top: 0,
      behavior: "auto"
    });

  }

}


/* ==================================================
   PAGE NAVIGATION
   ================================================== */

function navigateHomeToVenues() {

  if (
    currentPage === "home"
  ) {

    showPage(
      "venues",
      "right"
    );

  }

}


function navigateVenuesToHome() {

  if (
    currentPage === "venues"
  ) {

    transitionVenuesToHome();

  }

}


function navigateVenueToVenues() {

  if (
    currentPage === "venue-detail"
  ) {

    currentVenue =
      null;


    showPage(
      "venues",
      "top"
    );

  }

}


/* ==================================================
   GLOBAL PAGE GESTURES
   ================================================== */

let pageGesture = {

  active: false,

  startX: 0,

  startY: 0

};


document.addEventListener(
  "pointerdown",
  (event) => {

    if (
      event.pointerType === "mouse"
    ) {

      return;

    }


    if (
      currentPage === "venue-detail"
    ) {

      pageGesture.active =
        false;

      return;

    }


    if (
      event.target.closest(
        ".exhibition"
      )
    ) {

      pageGesture.active =
        false;

      return;

    }


    if (
      event.target.closest(
        ".venue-marquee-row"
      )
    ) {

      pageGesture.active =
        false;

      return;

    }


    pageGesture.active =
      true;

    pageGesture.startX =
      event.clientX;

    pageGesture.startY =
      event.clientY;

  }
);


document.addEventListener(
  "pointerup",
  (event) => {

    if (
      !pageGesture.active
    ) {

      return;

    }


    const dx =
      event.clientX -
      pageGesture.startX;

    const dy =
      event.clientY -
      pageGesture.startY;


    pageGesture.active =
      false;


    if (
      currentPage === "home" &&
      dx <= -70 &&
      Math.abs(dx) >
      Math.abs(dy)
    ) {

      navigateHomeToVenues();

      return;

    }


    if (
      currentPage === "venues" &&
      Math.abs(dy) >= 70 &&
      Math.abs(dy) >
      Math.abs(dx)
    ) {

      navigateVenuesToHome();

    }

  }
);


/* ==================================================
   EXHIBITION DETAIL
   ================================================== */

function openDetail(
  exhibition
) {

  detailContent.innerHTML =
    "";


  const title =
    document.createElement("h1");

  title.className =
    "detail-title";

  title.textContent =
    exhibition.title;


  const meta =
    document.createElement("div");

  meta.className =
    "detail-meta";


  if (
    exhibition.status === "upcoming"
  ) {

    meta.textContent =
      `${exhibition.venue} · À partir du ${formatDate(
        exhibition.start
      )}`;

  } else {

    meta.textContent =
      `${exhibition.venue} · Jusqu'au ${formatDate(
        exhibition.end
      )}`;

  }


  const venueInfo =
    venues[
      exhibition.venue
    ];


  const hours =
    document.createElement("div");

  hours.className =
    "detail-hours";

  hours.textContent =
    venueInfo?.hours || "";


  const description =
    document.createElement("p");

  description.className =
    "detail-description";

  description.textContent =
    exhibition.description ||
    "Description non disponible.";


const links = document.createElement("div");
links.className = "detail-links";

const source = document.createElement("a");
source.className = "detail-source";
source.href = exhibition.url;
source.target = "_blank";
source.rel = "noopener noreferrer";
source.textContent = "SOURCE";

// Lien vers l'emplacement du lieu
if (venueInfo?.address) {
  const directions = document.createElement("a");
  directions.className = "detail-directions";
  directions.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueInfo.address)}`;
  directions.target = "_blank";
  directions.rel = "noopener noreferrer";
  directions.textContent = "Y ALLER";

  links.appendChild(source);
  links.appendChild(directions);
} else {
  links.appendChild(source);
}

const official = document.createElement("a");
official.className = "detail-official";
official.href = venueInfo?.official_url || "#";
official.target = "_blank";
official.rel = "noopener noreferrer";
official.textContent = "SITE OFFICIEL";

links.appendChild(official);


  detailContent.appendChild(
    title
  );

  detailContent.appendChild(
    meta
  );


  if (
    venueInfo
  ) {

    detailContent.appendChild(
      hours
    );

  }


  detailContent.appendChild(
    description
  );

  detailContent.appendChild(
    links
  );


  detail.classList.add(
    "open"
  );

  detail.setAttribute(
    "aria-hidden",
    "false"
  );

  document.body.style.overflow =
    "hidden";

}


function closeDetail() {

  detail.classList.remove(
    "open"
  );

  detail.setAttribute(
    "aria-hidden",
    "true"
  );


  if (
    currentPage === "venues"
  ) {

    document.body.style.overflow =
      "hidden";

  } else {

    document.body.style.overflow =
      "";

  }

}


detailClose.addEventListener(
  "click",
  closeDetail
);


detail.addEventListener(
  "click",
  (event) => {

    if (
      event.target === detail
    ) {

      closeDetail();

    }

  }
);


document.addEventListener(
  "keydown",
  (event) => {

    if (
      event.key === "Escape" &&
      detail.classList.contains("open")
    ) {

      closeDetail();

    }

  }
);


/* ==================================================
   INITIAL PAGE
   ================================================== */

showPage(
  "venues"
);


/* ==================================================
   LOAD DATA
   ================================================== */

async function loadExhibitions() {

  try {

    const response =
      await fetch(
        "exhibitions.json",
        {
          cache: "no-store"
        }
      );


    if (
      !response.ok
    ) {

      throw new Error(
        "Impossible de charger les données."
      );

    }


    const data =
      await response.json();


    venues =
      data.venues || {};


    const current =
      (data.current || [])
        .map(
          (exhibition) => ({
            ...exhibition,
            status: "current"
          })
        )
        .sort(
          (a, b) =>
            String(
              a.end || ""
            ).localeCompare(
              String(
                b.end || ""
              )
            )
        );


    const upcoming =
      (data.upcoming || [])
        .map(
          (exhibition) => ({
            ...exhibition,
            status: "upcoming"
          })
        )
        .sort(
          (a, b) =>
            String(
              a.start || ""
            ).localeCompare(
              String(
                b.start || ""
              )
            )
        );


    exhibitions = [
      ...current,
      ...upcoming
    ];


    venueNames =
      Object.keys(
        venues
      );


    renderList(
      currentList,
      current
    );


    renderList(
      upcomingList,
      upcoming
    );


    rebuildVenueMarquee();

    startMarqueeAnimation();


    requestAnimationFrame(
      measureSectionHeaders
    );

  } catch (error) {

    console.error(
      error
    );


    currentList.innerHTML =
      '<p class="empty">Données indisponibles.</p>';

    upcomingList.innerHTML =
      '<p class="empty">Données indisponibles.</p>';

  }

}


loadExhibitions();


/* ==================================================
   SERVICE WORKER
   ================================================== */

if (
  "serviceWorker" in navigator
) {

  window.addEventListener(
    "load",
    () => {

      navigator.serviceWorker.register(
        "./sw.js"
      );

    }
  );

}
