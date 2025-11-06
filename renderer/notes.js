const { ipcRenderer } = require("electron");

let currentSurah = "";
let editing = false;

// ✅ LOAD SURAH NAME
ipcRenderer.on("load-surah", (event, surahName) => {
    currentSurah = surahName;
    document.getElementById("title").innerText = "Notes for " + surahName;
});

// ✅ LOAD EXISTING DATA
ipcRenderer.on("load-existing", (event, note) => {
    if (note) {
        editing = true;
        document.getElementById("dateInput").value = note.date;
        document.getElementById("ayahInput").value = note.ayahs;
        document.getElementById("noteInput").value = note.notes;
        document.getElementById("deleteBtn").style.display = "block";
    }
});

// ✅ SAVE NOTES
document.getElementById("saveBtn").addEventListener("click", () => {
    ipcRenderer.send("save-notes", {
        surah: currentSurah,
        date: document.getElementById("dateInput").value,
        ayahs: document.getElementById("ayahInput").value,
        notes: document.getElementById("noteInput").value
    });

    ipcRenderer.send("refresh-view-window");  // ✅ Refresh View Notes
    alert("Saved ✅");
    window.close();
});

// ✅ DELETE NOTES
document.getElementById("deleteBtn").addEventListener("click", () => {
    ipcRenderer.send("delete-note", currentSurah);
    ipcRenderer.send("refresh-view-window");  // ✅ Refresh View Notes
    alert("Deleted ❌");
    window.close();
});

// ✅ BACK BUTTON
document.getElementById("backBtn").addEventListener("click", () => {
    window.close();
});
