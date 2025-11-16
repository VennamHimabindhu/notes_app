let notes = JSON.parse(localStorage.getItem("notes")) || [];
let trash = JSON.parse(localStorage.getItem("trash")) || [];

const noteTitle = document.getElementById("noteTitle");
const noteContent = document.getElementById("noteContent");
const noteTag = document.getElementById("noteTag");
const searchInput = document.getElementById("searchInput");

const pinnedNotes = document.getElementById("pinnedNotes");
const notesContainer = document.getElementById("notesContainer");

let currentView = "all";

// ADD NOTE
document.getElementById("addNote").addEventListener("click", () => {
    if (!noteTitle.value.trim() && !noteContent.value.trim()) return;

    notes.push({
        id: Date.now(),
        title: noteTitle.value,
        content: noteContent.value,
        tag: (noteTag.value || "").toLowerCase(),
        pinned: false,
        completed: false
    });

    saveData();
    renderNotes();

    noteTitle.value = "";
    noteContent.value = "";
    noteTag.value = "";
});

function saveData() {
    localStorage.setItem("notes", JSON.stringify(notes));
    localStorage.setItem("trash", JSON.stringify(trash));
}

function renderNotes() {
    pinnedNotes.innerHTML = "";
    notesContainer.innerHTML = "";

    let search = searchInput.value.toLowerCase();

    let dataToShow = [];

    if (currentView === "all") dataToShow = notes;
    if (currentView === "pinned") dataToShow = notes.filter(n => n.pinned);
    if (currentView === "completed") dataToShow = notes.filter(n => n.completed);
    if (currentView === "tasks") dataToShow = notes.filter(n => n.tag === "task");
    if (currentView === "trash") dataToShow = trash;

    dataToShow = dataToShow.filter(n =>
        n.title.toLowerCase().includes(search) ||
        n.content.toLowerCase().includes(search)
    );

    dataToShow.forEach(n => {
        const card = document.createElement("div");
        card.className = "note-card";

        card.innerHTML = `
            <h3 contenteditable="true" data-id="${n.id}" data-field="title">${n.title}</h3>
            <p contenteditable="true" data-id="${n.id}" data-field="content">${n.content}</p>
            <small>#${n.tag}</small>
            ${currentView !== "trash" ? `
                <input type="checkbox" class="check" ${n.completed ? "checked" : ""} onclick="toggleCompleted(${n.id})">
                <span class="pin" onclick="togglePin(${n.id})">📌</span>
                <span class="delete" onclick="deleteNote(${n.id})">Delete</span>
            ` : ""}
        `;

        if (n.pinned && currentView === "all") pinnedNotes.appendChild(card);
        else notesContainer.appendChild(card);
    });

    enableEditing();
}

function enableEditing() {
    document.querySelectorAll("[contenteditable]").forEach(el => {
        el.addEventListener("input", () => {
            let id = el.getAttribute("data-id");
            let field = el.getAttribute("data-field");

            let note = notes.find(n => n.id == id);
            if (note) {
                note[field] = el.innerText;
                saveData();
            }
        });
    });
}

function deleteNote(id) {
    const note = notes.find(n => n.id === id);
    trash.push(note);
    notes = notes.filter(n => n.id !== id);
    saveData();
    renderNotes();
}

function togglePin(id) {
    const note = notes.find(n => n.id === id);
    note.pinned = !note.pinned;
    saveData();
    renderNotes();
}

function toggleCompleted(id) {
    const note = notes.find(n => n.id === id);
    note.completed = !note.completed;
    saveData();
    renderNotes();
}

searchInput.addEventListener("input", renderNotes);

document.querySelectorAll(".side-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelector(".side-btn.active")?.classList.remove("active");
        btn.classList.add("active");

        currentView = btn.innerText.toLowerCase().trim();

        if (currentView === "dark mode") return;

        if (currentView === "all notes") currentView = "all";

        renderNotes();
    });
});

document.getElementById("toggleTheme").addEventListener("click", () => {
    document.body.classList.toggle("dark");
});

renderNotes();
