const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;
let viewNotesWindow;

const dataFolder = path.join(__dirname, "data");
if (!fs.existsSync(dataFolder)) fs.mkdirSync(dataFolder);

const notesFile = path.join(dataFolder, "reflectnotes.json");

// ✅ LOAD NOTES
function loadNotes() {
    if (!fs.existsSync(notesFile)) return [];
    return JSON.parse(fs.readFileSync(notesFile));
}

// ✅ SAVE NOTES
function saveNotes(data) {
    fs.writeFileSync(notesFile, JSON.stringify(data, null, 2));
}

// ✅ MAIN WINDOW
function createMainWindow() {
    mainWindow = new BrowserWindow({
        width: 900,
        height: 750,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    mainWindow.loadFile("renderer/index.html");
}

// ✅ NOTES WINDOW
function createNotesWindow(surahName) {
    const win = new BrowserWindow({
        width: 600,
        height: 650,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    win.loadFile("renderer/notes.html");

    win.webContents.on("did-finish-load", () => {
        const notes = loadNotes();
        const existing = notes.find(n => n.surah === surahName) || null;

        win.webContents.send("load-surah", surahName);
        win.webContents.send("load-existing", existing);
    });
}

// ✅ VIEW NOTES WINDOW
function createViewNotesWindow() {
    viewNotesWindow = new BrowserWindow({
        width: 800,
        height: 650,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false,
        },
    });

    viewNotesWindow.loadFile("renderer/viewnote.html");

    viewNotesWindow.webContents.on("did-finish-load", () => {
        viewNotesWindow.webContents.send("load-data", loadNotes());
    });
}

app.whenReady().then(createMainWindow);

// ✅ OPEN NOTES PAGE
ipcMain.on("open-notes-window", (event, surahName) => {
    createNotesWindow(surahName);
});

// ✅ OPEN VIEW NOTES PAGE
ipcMain.on("open-view-data", () => {
    createViewNotesWindow();
});

// ✅ SAVE NOTES
ipcMain.on("save-notes", (event, noteData) => {
    let notes = loadNotes();
    const index = notes.findIndex(n => n.surah === noteData.surah);

    if (index !== -1) notes[index] = noteData;
    else notes.push(noteData);

    saveNotes(notes);
});

// ✅ DELETE NOTES
ipcMain.on("delete-note", (event, surahName) => {
    const notes = loadNotes().filter(n => n.surah !== surahName);
    saveNotes(notes);
});

// ✅ VIEW WINDOW REFRESH SYSTEM
ipcMain.on("refresh-view-window", () => {
    if (viewNotesWindow && !viewNotesWindow.isDestroyed()) {
        viewNotesWindow.webContents.send("load-data", loadNotes());
    }
});

// ✅ REQUEST DATA (used by viewnote.js)
ipcMain.on("request-data", (event) => {
    event.sender.send("load-data", loadNotes());
});
