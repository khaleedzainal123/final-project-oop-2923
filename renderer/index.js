const { ipcRenderer } = require("electron");

const searchInput = document.getElementById("name");
const resultDiv = document.getElementById("result");
const selfreflectBtn = document.getElementById("selfreflectBtn");
const viewBtn = document.getElementById("viewBtn");
const backSearchBtn = document.getElementById("backSearchBtn");

let currentSurah = "";
let allSurahs = [];

// ✅ BACK BUTTON
backSearchBtn.addEventListener("click", () => {
    renderSurahTable(allSurahs);
    backSearchBtn.style.display = "none";
    selfreflectBtn.style.display = "none";
    searchInput.value = "";
});

// ✅ LOAD LIST OF SURAHS
fetch("http://api.alquran.cloud/v1/surah")
    .then(res => res.json())
    .then(data => {
        allSurahs = data.data;
        renderSurahTable(allSurahs);
    });

// ✅ SHOW TABLE OF SURAHS (Translation displayed)
function renderSurahTable(surahs) {
    let html = `
        <h2>List of Surahs</h2>
        <table>
            <tr>
                <th>No</th>
                <th>Arabic</th>
                <th>English Title</th>
                <th>Translation</th>
            </tr>
    `;

    surahs.forEach(s => {
        html += `
            <tr onclick="loadAyahs(${s.number}, '${s.englishName}', '${s.englishNameTranslation}', '${s.name}')">
                <td>${s.number}</td>
                <td>${s.name}</td>
                <td>${s.englishName}</td>
                <td>${s.englishNameTranslation}</td>
            </tr>
        `;
    });

    html += "</table>";
    resultDiv.innerHTML = html;
    selfreflectBtn.style.display = "none";
    backSearchBtn.style.display = "none";
}

// ✅ LOAD AYAH LIST (Shows BOTH NAMES)
function loadAyahs(surahNumber, englishName, translationName, arabicName) {

    // ✅ Save English title for notes page
    currentSurah = englishName;

    // ✅ Combined title
    const fullTitle = `${englishName} — ${translationName}`;

    Promise.all([
        fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`).then(res => res.json()),
        fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/en.asad`).then(res => res.json())
    ]).then(([arabicData, translationData]) => {

        const arabicAyahs = arabicData.data.ayahs;
        const translatedAyahs = translationData.data.ayahs;

        let html = `
            <h2>${fullTitle}</h2>
            <p>Total Ayahs: ${arabicAyahs.length}</p>
            <p>Revelation Type: ${arabicData.data.revelationType}</p>
            <div style="margin-top: 30px;">
        `;

        arabicAyahs.forEach((a, i) => {
            const ayahNum = i + 1;
            const translation = translatedAyahs[i]?.text || "";

            html += `
                <div style="
                    background: #fff;
                    border-radius: 12px;
                    padding: 18px;
                    margin-bottom: 15px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                ">
                    <label>
                        <div style="text-align: right; direction: rtl; font-size: 20px;">
                            <span style="font-size: 14px; color: #888;">Ayah ${ayahNum}</span><br>
                            ${a.text}
                        </div>
                        <div style="text-align: left; margin-top: 10px; color: #444;">
                            <em>${translation}</em>
                        </div>
                    </label>
                </div>
            `;
        });

        html += "</div>";
        resultDiv.innerHTML = html;
        selfreflectBtn.style.display = "block";
        backSearchBtn.style.display = "inline-block";
    });
}


// ✅ SEARCH (now matches translation too)
searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase().trim();

    if (!query) return renderSurahTable(allSurahs);

    const filtered = allSurahs.filter(s =>
        s.englishName.toLowerCase().includes(query) ||
        s.englishNameTranslation.toLowerCase().includes(query) ||
        s.name.toLowerCase().includes(query)
    );

    renderSurahTable(filtered);
});

// ✅ OPEN NOTES WINDOW
selfreflectBtn.addEventListener("click", () => {
    ipcRenderer.send("open-notes-window", currentSurah);
});

// ✅ OPEN VIEW NOTES
viewBtn.addEventListener("click", () => {
    ipcRenderer.send("open-view-data");
});

window.loadAyahs = loadAyahs;
