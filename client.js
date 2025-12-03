const socket = io();

const messagesDiv = document.getElementById("messages");
const usersDiv = document.getElementById("users");

const nameInput = document.getElementById("name");
const colorInput = document.getElementById("color");
const textInput = document.getElementById("text");
const sendButton = document.querySelector("button[onclick='send()']");

function introduce() {
    const name = nameInput.value.trim();
    const color = colorInput.value;

    if (!name) return alert("Введите имя!");

    socket.emit("introduce", { name, color });

    textInput.disabled = false;
    sendButton.disabled = false;

    nameInput.disabled = true;
}

function send() {
    const text = textInput.value.trim();
    if (!text) return;

    socket.emit("chatMessage", text);
    textInput.value = "";
}

textInput.addEventListener("keydown", e => {
    if (e.key === "Enter") send();
});

socket.on("message", data => {
    const p = document.createElement("p");

    if (data.system) {
        p.className = "system";
        p.innerText = data.text;
    } else {
        p.innerHTML = `<b style="color:${data.color}">${data.user}:</b> ${data.text}`;
    }

    messagesDiv.appendChild(p);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
});

socket.on("users", users => {
    usersDiv.innerHTML = "<b>Участники:</b><br><br>";

    for (const id in users) {
        const u = users[id];
        usersDiv.innerHTML += `<div style="color:${u.color}">${u.name}</div>`;
    }
});
