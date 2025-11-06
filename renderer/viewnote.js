const { ipcRenderer } = require("electron");

// ✅ LOAD DATA WHEN WINDOW OPENS
ipcRenderer.on("load-data", (event, notes) => {
    renderTable(notes);
});

// ✅ REFRESH DATA WHEN ASKED
ipcRenderer.on("refresh-data", () => {
    ipcRenderer.send("request-data");
});

// ✅ RENDER TABLE
function renderTable(notes) {
    if (!notes.length) {
        document.getElementById("data").innerHTML = "<p>No notes saved yet.</p>";
        return;
    }

    let html = `
        <table>
            <tr>
                <th>Surah</th>
                <th>Date</th>
                <th>Ayahs</th>
                <th>Notes</th>
                <th>Actions</th>
            </tr>
    `;

    notes.forEach(n => {
        html += `
            <tr>
                <td>${n.surah}</td>
                <td>${n.date}</td>
                <td>${n.ayahs}</td>
                <td>${n.notes}</td>
                <td>
                    <button class="editBtn" onclick="editNote('${n.surah}')">Edit</button>
                    <button class="deleteBtn" onclick="deleteNote('${n.surah}')">Delete</button>
                </td>
            </tr>
        `;
    });

    html += "</table>";
    document.getElementById("data").innerHTML = html;
}

// ✅ OPEN NOTES FOR EDITING
function editNote(surah) {
    ipcRenderer.send("open-notes-window", surah);
}

// ✅ DELETE NOTE
function deleteNote(surah) {
    ipcRenderer.send("delete-note", surah);
    alert("Deleted ❌");
    ipcRenderer.send("request-data");
}

// ✅ BACK BUTTON
document.getElementById("backBtn").addEventListener("click", () => {
    window.close();
});
