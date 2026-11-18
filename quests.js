// Activity 9 | State, DOM rendering, and submit, click, and change events.
const questJournal = document.getElementById("quest-journal");
const questForm = document.getElementById("quest-form");
const questInput = document.getElementById("quest-name");
const questMessage = document.getElementById("quest-message");
const questList = document.getElementById("quest-list");
const questFilter = document.getElementById("quest-filter");
const questCount = document.getElementById("quest-count");

let quests = [
    { id: 1, title: "Find the First Canvas", completed: false },
    { id: 2, title: "Bring Leo home through the painted doorway", completed: true }
];
let nextQuestId = 3;
let filter = "all";

function renderQuests() {
    questList.replaceChildren();
    const completedCount = quests.filter((quest) => quest.completed).length;
    questCount.textContent = `${completedCount} of ${quests.length} quests completed`;

    const visibleQuests = quests.filter((quest) => {
        if (filter === "active") return !quest.completed;
        if (filter === "completed") return quest.completed;
        return true;
    });

    for (const quest of visibleQuests) {
        const card = document.createElement("li");
        card.classList.add("quest-card");
        card.classList.toggle("is-completed", quest.completed);

        const title = document.createElement("span");
        title.classList.add("quest-title");
        title.textContent = quest.title;

        const actions = document.createElement("div");
        actions.classList.add("quest-actions");

        const completeButton = document.createElement("button");
        completeButton.type = "button";
        completeButton.classList.add("visitor-button");
        completeButton.textContent = quest.completed ? "Reopen" : "Complete";
        completeButton.setAttribute("aria-label", `${completeButton.textContent} quest: ${quest.title}`);
        completeButton.setAttribute("aria-pressed", String(quest.completed));
        completeButton.dataset.action = "complete";
        completeButton.dataset.id = String(quest.id);

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.classList.add("visitor-button");
        removeButton.textContent = "Remove";
        removeButton.setAttribute("aria-label", `Remove quest: ${quest.title}`);
        removeButton.dataset.action = "remove";
        removeButton.dataset.id = String(quest.id);

        actions.append(completeButton, removeButton);
        card.append(title, actions);
        questList.append(card);
    }

    if (visibleQuests.length === 0) {
        const empty = document.createElement("li");
        empty.textContent = quests.length === 0
            ? "Your journal is empty. Add a quest to begin."
            : "No quests match this filter.";
        questList.append(empty);
    }
}

questForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = questInput.value.trim();

    if (!title || title.length > 120) {
        questInput.setAttribute("aria-invalid", "true");
        questMessage.textContent = "Enter a quest between 1 and 120 characters.";
        questInput.focus();
        return;
    }

    questInput.removeAttribute("aria-invalid");
    quests.push({ id: nextQuestId++, title, completed: false });
    // New quests are active, so keep a newly added quest visible.
    if (filter === "completed") {
        filter = "all";
        questFilter.value = "all";
    }
    questInput.value = "";
    renderQuests();
    questMessage.textContent = `Added: ${title}`;
    questInput.focus();
});

questList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button || !questList.contains(button)) return;

    const id = Number(button.dataset.id);
    const quest = quests.find((item) => item.id === id);
    if (!quest) return;

    const action = button.dataset.action;
    if (action === "complete") {
        quest.completed = !quest.completed;
        questMessage.textContent = `${quest.completed ? "Completed" : "Reopened"}: ${quest.title}`;
    } else if (action === "remove") {
        quests = quests.filter((item) => item.id !== id);
        questMessage.textContent = `Removed: ${quest.title}`;
    }

    renderQuests();
    // Restore keyboard focus after rebuilding the list.
    const replacement = questList.querySelector(`button[data-id="${id}"][data-action="${action}"]`);
    (replacement || questFilter).focus();
});

questFilter.addEventListener("change", () => {
    filter = questFilter.value;
    renderQuests();
});

renderQuests();
questJournal.hidden = false;
