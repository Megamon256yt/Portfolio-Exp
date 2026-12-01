let appContents={}

fetch("appContents.json")
.then(reponse=>reponse.json())
.then(data=> {appContents = data})
.catch(error => console.error("Could not load app contents:", error))

const folderHistory = {
    home: [],
    about: [],
    projects: [],
    contact: []
}

function renderItems(apps,appCode,appPage){
    const infoTab = document.querySelector(`.infoTab-${appCode}`)

    infoTab.innerHTML=""

    apps.forEach(app =>{

        const itemElement =document.createElement("div")
        itemElement.classList.add("file-item")

        itemElement.innerHTML =`
        <img src="${app.icon}" width="48px">
        <p id="innerApp-name" class="text-wrap">${app.name}</p>
        `
        infoTab.append(itemElement)

        itemElement.addEventListener("dblclick", () => {

            if (app.type === "folder") {
                openFolder(app,appCode,appPage);
            }

            else if (app.type === "file") {
                openFile(app);
            }

        })
    })
}

function openFolder(folder,appPage,appCode){
    folderHistory[appPage].push(folder)
    renderItems(folder.children,appCode,appPage)
    updateAddress(appPage)
}

function updateAddress(appPage){
const history = folderHistory[appPage]

    const path = ["User", "desktop", appPage]

    history.forEach(folder => {
        path.push(folder.name)
    })

    const address = document.querySelector(
        `#${appPage}Page .address`
    )

    address.textContent = path.join("/")
}

function goBack(appPage) {

    const history = folderHistory[appPage]

    if (history.length === 0) return

    history.pop()

    const currentItems = history.length === 0 ? appContents[appPage] : history[history.length - 1].children
        
    renderItems(currentItems, appPage)

    updateAddress(appPage)
}

function openFile(file) {

    const viewer = document.createElement("div")

    viewer.classList.add("file-viewer")

    viewer.innerHTML = `
        <div class="viewer-header">
            <span>${file.name}</span>
            <button class="viewer-close">X</button>
        </div>

        <div class="viewer-content">
            ${file.content || "This file is empty."}
        </div>
    `

    document.body.appendChild(viewer);

    viewer.querySelector(".viewer-close").addEventListener("click", () => {
        viewer.remove()
    })
}
function renderApp(appPage, appName, appCode) {
    const selectApp = document.querySelector(`#${appPage}Page`)
    selectApp.innerHTML = `
                        
        <div class="buttonBar-${appCode}">
            <div>
                <button class="maximizeBtn">.</button>
                <button class="closeBtn">.</button>            
            </div>
            <p><img src="assets/icons/${appPage}.jpg" height="25px" width="25px">${appName}</p>   
        </div>
            <div class="searchBar">
                <div class="backButton" >←</div>
                <div class="address">User/desktop/${appName}</div>
            </div>
        
        <div class="container-${appCode}">
            <div class="navBar"> 
                <img src="assets/icons/${appPage}.jpg" height="64px" width="64px">
                <div id="numberOfIcon-${appCode}"></div>
            </div>
            <div class="infoTab-${appCode}"></div>
        </div>`


    const taskbar = document.querySelector(`#${appPage}Button`)
    taskbar.innerHTML = `<div class="taskBar-app"><p><img src="assets/icons/${appPage}.jpg" height="30px" width="30px">${appName}</p></div>`
    if (taskbar.style.display = "none") {
        taskbar.style.display = "flex"
    }
}

function appWorking(appCode, appName, appPage) {
    renderApp(appPage, appName, appCode)
    renderItems(appContents[appPage], appCode,appPage)

    const appWindow = document.getElementById(`${appPage}Page`)
    const taskbar = document.querySelector(`#${appPage}Button`)

    const maximizeBtn = appWindow.querySelector(".maximizeBtn")
    const closeBtn = appWindow.querySelector(".closeBtn")
    const titleBar = appWindow.querySelector(`.buttonBar-${appCode}`)
    const infoTab = appWindow.querySelector(`.infoTab-${appCode}`)
    const countDisplay = appWindow.querySelector(`#numberOfIcon-${appCode}`)

    appWindow.classList.add(`show${appCode.toUpperCase()}`)

    closeBtn.addEventListener('click', () => {
        if (appWindow.classList.contains(`show${appCode.toUpperCase()}`)) {
            appWindow.classList.remove(`show${appCode.toUpperCase()}`)
            taskbar.style.display = "none"
        }
    });

    maximizeBtn.addEventListener('click', () => {
        appWindow.classList.toggle(`fs${appCode.toUpperCase()}`);
        if (appWindow.classList.contains(`fs${appCode.toUpperCase()}`)) {
            appWindow.style.top = 0;
            appWindow.style.left = 0;
        }
    });

    const taskBarAppBtn = document.querySelector(`#${appPage}Button`)

    taskBarAppBtn.addEventListener('click', () => {
        globalZIndex++
        appWindow.style.zIndex = globalZIndex;
    })

    let isDragging = false;
    let offsetX = 0;
    let offsetY = 0;

    titleBar.addEventListener("mousedown", (event) => {
        if (event.target.closest("button")) return;

        isDragging = true;
        globalZIndex++;
        appWindow.style.zIndex = globalZIndex;



        if (!isDragging && globalZIndex > 10) {
            globalZIndex = 10
        }

        const rect = appWindow.getBoundingClientRect();
        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        if (appWindow.classList.contains(`fs${appCode.toUpperCase()}`)) {
            appWindow.classList.remove(`fs${appCode.toUpperCase()}`);
        }
    });

    document.addEventListener("mousemove", (event) => {
        if (!isDragging) return;
        appWindow.style.left = `${event.clientX - offsetX}px`;
        appWindow.style.top = `${event.clientY - offsetY}px`;
    });

    document.addEventListener("mouseup", () => {
        isDragging = false;
    });
    const items = infoTab.querySelectorAll(".file-item");
    countDisplay.innerHTML = `${items.length} items.Doubleclick to open`;


}

let globalZIndex = 10;

const myComputer = document.querySelector("#myComputer")
const aboutMe = document.querySelector("#aboutMe")
const contactMe = document.querySelector("#contactMe")
const myProjects = document.querySelector("#myProjects")

myComputer.addEventListener('dblclick', () => {
    appWorking("h", "My Computer", "home")
});

aboutMe.addEventListener('dblclick', () => {
    appWorking("a", "About Me", "about")
})

myProjects.addEventListener('dblclick', () => {
    appWorking("p", "My Projects", "projects")
})

contactMe.addEventListener('dblclick', () => {
    appWorking("c", "Mail", "contact")
})







