const ws = new WebSocket("ws://localhost:8080");

const pseudoInput = document.getElementById("pseudoInput");
const infoDiv = document.getElementById("info");

const hubDiv = document.getElementById("hub");
const gameDiv = document.getElementById("game");
const pbResultsDiv = document.getElementById("pbResults");

const letterDiv = document.getElementById("letterDiv");
const spinLetterBtn = document.getElementById("spinLetter");

let currentCode = "";
let currentPseudo = "";
let currentLetter = "";

// --- Canvas ---
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Crée un sprite pour le joueur
const player = new Sprite("sprites/player_run.png", 64, 64, 6, 0.2);

// --- WebSocket events ---
ws.onopen = () => console.log("Connecté au serveur");

ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    switch(msg.type){
        case "created":
        case "joined":
            currentCode = msg.code;
            currentLetter = msg.letter;
            letterDiv.innerText = `Lettre : ${currentLetter}`;
            hubDiv.classList.add("hidden");
            gameDiv.classList.remove("hidden");
            break;
        case "newLetter":
            currentLetter = msg.letter;
            letterDiv.innerText = `Lettre : ${currentLetter}`;
            break;
    }
};

// --- Créer / Rejoindre ---
document.getElementById("createBtn").addEventListener("click", () => {
    const pseudo = pseudoInput.value.trim();
    if(!pseudo) return alert("Entrez un pseudo !");
    currentPseudo = pseudo;
    ws.send(JSON.stringify({type:"create", pseudo}));
});

document.getElementById("joinBtn").addEventListener("click", () => {
    const pseudo = pseudoInput.value.trim();
    if(!pseudo) return alert("Entrez un pseudo !");
    currentPseudo = pseudo;
    const code = prompt("Entrez le code de la partie :");
    ws.send(JSON.stringify({type:"join", pseudo, code}));
});

// --- Petit Bac roulette ---
spinLetterBtn.addEventListener("click", () => {
    ws.send(JSON.stringify({type:"nextLetter", code:currentCode}));
});

// --- Key events pour sauter ---
document.addEventListener("keydown", e => {
    if(e.code === "Space") player.jump();
});

// --- Game loop ---
function gameLoop(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    player.update();
    player.draw(ctx);
    requestAnimationFrame(gameLoop);
}
gameLoop();
