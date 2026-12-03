let appContents = {};

fetch("appContents.json")
  .then((reponse) => reponse.json())
  .then((data) => {
    appContents = data;
  })
  .catch((error) => console.error("Could not load app contents:", error));

const folderHistory = {
  home: [],
  about: [],
  projects: [],
  contact: [],
};

function renderItems(apps, appCode, appPage, appName) {
  const infoTab = document.querySelector(`.infoTab-${appCode}`);

  infoTab.innerHTML = "";

  apps.forEach((app) => {
    const itemElement = document.createElement("div");
    itemElement.classList.add("file-item");

    itemElement.innerHTML = `
        <img src="${app.icon}" width="48px">
        <p id="innerApp-name" class="text-wrap">${app.name}</p>
        `;
    infoTab.append(itemElement);

    itemElement.addEventListener("dblclick", () => {
      if (app.type === "folder") {
        openFolder(app, appPage, appCode, appName);
      } else if (app.type === "file") {
        openFile(app);
      } else if (app.type === "photo") {
        openPhoto(app);
      }
    });
  });
}
function openPhoto(file) {

  const gallery = document.createElement("div");

  gallery.classList.add("file-viewer");
  globalZIndex++;
  gallery.style.zIndex = globalZIndex;

  gallery.innerHTML = `
    <div class='buttonBar-file'>
      <div>
        <button class='maximizeBtn'>.</button>
        <button class='closeBtn viewer-close'>.</button>
      </div>
      <span>${file.name}</span>
    </div>

    <div class='viewer-content photo-content'>
      <img src=${file.content} alt=${file.name}>
    </div>
  `;

  document.body.appendChild(gallery);

  const maximizeBtn = gallery.querySelector('.maximizeBtn');
  const titleBar = gallery.querySelector('.buttonBar-file');
  const closeBtn = gallery.querySelector('.viewer-close');
  const photo = gallery.querySelector('img');

  photo.addEventListener('error', () => {
    console.error("Could not load image:", file.content);
    photo.alt = "Image could not be loaded";
  });

  makeWindowDraggable(gallery, titleBar, "fsf");

  closeBtn.addEventListener('click', () => {
    gallery.remove();
  });

  maximizeBtn.addEventListener('click', () => {
    gallery.classList.toggle("fsf");

    if (gallery.classList.contains("fsf")) {
      gallery.style.top = 0;
      gallery.style.left = 0;
    }
  });
}
function openFolder(folder, appPage, appCode, appName) {
  folderHistory[appPage].push(folder);
  renderItems(folder.children, appCode, appPage, appName);
  updateAddress(appPage);
  const appWindow = document.getElementById(`${appPage}Page`);
  const navBar = appWindow.querySelector(".navBar");
  let icon =
    folderHistory[appPage].length === 0
      ? `assets/icons/${appPage}.jpg`
      : folderHistory[appPage][folderHistory[appPage].length - 1].name ===
          "Recycle Bin"
        ? "assets/icons/bin.jpg"
        : "assets/icons/file.jpg";

  navBar.innerHTML = `
    <img src=${icon} height="64px" width="64px">
                <div id="numberOfIcon-${appCode}"></div>`;
  updateItemCount(appPage, appCode);
}

function updateAddress(appPage) {
  const history = folderHistory[appPage];

  const path = ["User", "desktop", appPage];

  history.forEach((folder) => {
    path.push(folder.name);
  });

  const address = document.querySelector(`#${appPage}Page .address`);

  address.textContent = path.join("/");
}

function goBack(appPage, appCode, appName) {
  const history = folderHistory[appPage];

  if (history.length === 0) return;

  history.pop();

  const currentItems =
    history.length === 0
      ? appContents[appPage]
      : history[history.length - 1].children;

  renderItems(currentItems, appCode, appPage, appName);

  updateAddress(appPage);

  const appWindow = document.getElementById(`${appPage}Page`);
  const navBar = appWindow.querySelector(".navBar");

  let icon =
    history.length === 0
      ? `assets/icons/${appPage}.jpg`
      : history[history.length - 1].name === "Recycle Bin"
        ? "assets/icons/bin.jpg"
        : "assets/icons/file.jpg";

  navBar.innerHTML = `
    <img src='${icon}' height='64px' width='64px'>
    <div id='numberOfIcon-${appCode}'></div>
  `;

  updateItemCount(appPage, appCode);
}
function updateItemCount(appPage, appCode) {
  const appWindow = document.getElementById(`${appPage}Page`);
  const infoTab = appWindow.querySelector(`.infoTab-${appCode}`);
  const countDisplay = appWindow.querySelector(`#numberOfIcon-${appCode}`);

  const items = infoTab.querySelectorAll(".file-item");

  countDisplay.innerHTML = `${items.length} items. Doubleclick to open`;
}

function openFile(file) {
  const viewer = document.createElement("div");

  viewer.classList.add("file-viewer");
  globalZIndex++;
  viewer.style.zIndex = globalZIndex;

  viewer.innerHTML = `
        <div class="buttonBar-file">
        <div>
        <button class="maximizeBtn">.</button>
            <button class="closeBtn viewer-close">.</button>  
        </div>        
                <span>${file.name}</span>
        </div>

        <div class="viewer-content">
            ${file.content || "This file is empty."}
        </div>
    `;

  document.body.appendChild(viewer);

  const maximizeBtn = viewer.querySelector(".maximizeBtn");
  const titleBar = viewer.querySelector(".buttonBar-file");
  const closeBtn = viewer.querySelector(".viewer-close");

  makeWindowDraggable(viewer, titleBar, "fsf");
  closeBtn.addEventListener("click", () => {
    viewer.remove();
  });
  maximizeBtn.addEventListener("click", () => {
    viewer.classList.toggle("fsf");
    if (viewer.classList.contains("fsf")) {
      viewer.style.top = 0;
      viewer.style.left = 0;
    }
  });
}

function renderApp(appPage, appName, appCode) {
  const selectApp = document.querySelector(`#${appPage}Page`);
  selectApp.innerHTML = `
                        
        <div class="buttonBar-${appCode}">
            <div>
                <button class="maximizeBtn">.</button>
                <button class="closeBtn">.</button>            
            </div>
            <p><img src="assets/icons/${appPage}.jpg" height="25px" width="25px">${appName}</p>   
        </div>
            <div class="searchBar">
                <div class="backButton">←</div>
                <div class="address">User/desktop/${appName}</div>
            </div>
        
        <div class="container-${appCode}">
            <div class="navBar"> 
                <img src="assets/icons/${appPage}.jpg" height="64px" width="64px">
                <div id="numberOfIcon-${appCode}"></div>
            </div>
            <div class="infoTab-${appCode}"></div>
        </div>`;

  const taskbar = document.querySelector(`#${appPage}Button`);
  taskbar.innerHTML = `<div class="taskBar-app"><p><img src="assets/icons/${appPage}.jpg" height="30px" width="30px">${appName}</p></div>`;
  if (taskbar.style.display == "none") {
    taskbar.style.display = "flex";
  }
}

function makeWindowDraggable(windowElement, titleBar, maximizeClass) {
  let isDragging = false;
  let offsetX = 0;
  let offsetY = 0;

  titleBar.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;

    // Restore the window if maximized
    if (windowElement.classList.contains(maximizeClass)) {
      windowElement.classList.remove(maximizeClass);

      // Position the restored window around the cursor
      windowElement.style.left = `${event.clientX - windowElement.offsetWidth / 2}px`;

      windowElement.style.top = `${event.clientY - titleBar.offsetHeight / 2}px`;
    }

    isDragging = true;

    globalZIndex++;
    windowElement.style.zIndex = globalZIndex;

    const rect = windowElement.getBoundingClientRect();

    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;

    titleBar.setPointerCapture(event.pointerId);
  });

  titleBar.addEventListener("pointermove", (event) => {
    if (!isDragging) return;

    windowElement.style.left = `${event.clientX - offsetX}px`;

    windowElement.style.top = `${event.clientY - offsetY}px`;
  });

  titleBar.addEventListener("pointerup", () => {
    isDragging = false;
  });

  titleBar.addEventListener("pointercancel", () => {
    isDragging = false;
  });
}

function appWorking(appCode, appName, appPage) {
  folderHistory[appPage] = [];
  renderApp(appPage, appName, appCode);
  const appWindow = document.getElementById(`${appPage}Page`);
  const backBtn = appWindow.querySelector(`.backButton`);

  backBtn.onclick = () => {
    goBack(appPage, appCode, appName);
  };
  renderItems(appContents[appPage], appCode, appPage, appName);

  const taskbar = document.querySelector(`#${appPage}Button`);

  const maximizeBtn = appWindow.querySelector(".maximizeBtn");
  const closeBtn = appWindow.querySelector(".closeBtn");
  const titleBar = appWindow.querySelector(`.buttonBar-${appCode}`);
  // const infoTab = appWindow.querySelector(`.infoTab-${appCode}`);
  // const countDisplay = appWindow.querySelector(`#numberOfIcon-${appCode}`);

  appWindow.classList.add(`show${appCode.toUpperCase()}`);
  globalZIndex++;
  appWindow.style.zIndex = globalZIndex;

  closeBtn.addEventListener("click", () => {
    if (appWindow.classList.contains(`show${appCode.toUpperCase()}`)) {
      appWindow.classList.remove(`show${appCode.toUpperCase()}`);
      taskbar.style.display = "none";
      folderHistory[appPage] = [];
    }
  });

  maximizeBtn.addEventListener("click", () => {
    appWindow.classList.toggle(`fs${appCode.toUpperCase()}`);
    if (appWindow.classList.contains(`fs${appCode.toUpperCase()}`)) {
      appWindow.style.top = 0;
      appWindow.style.left = 0;
    }
  });

  const taskBarAppBtn = document.querySelector(`#${appPage}Button`);

  taskBarAppBtn.onclick = () => {
    globalZIndex++;
    appWindow.style.zIndex = globalZIndex;
  };

  makeWindowDraggable(appWindow, titleBar, `fs${appCode.toUpperCase()}`);

  // const items = infoTab.querySelectorAll(".file-item");
  // countDisplay.innerHTML = `${items.length} items.Doubleclick to open`;
  updateItemCount(appPage, appCode);
}

let globalZIndex = 10;

const myComputer = document.querySelector("#myComputer");
const aboutMe = document.querySelector("#aboutMe");
const contactMe = document.querySelector("#contactMe");
const myProjects = document.querySelector("#myProjects");

myComputer.addEventListener("dblclick", () => {
  appWorking("h", "My Computer", "home");
});

aboutMe.addEventListener("dblclick", () => {
  appWorking("a", "About Me", "about");
});

myProjects.addEventListener("dblclick", () => {
  appWorking("p", "My Projects", "projects");
});

contactMe.addEventListener("dblclick", () => {
  appWorking("c", "Mail", "contact");
});
