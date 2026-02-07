const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });
console.log("Serveur WebSocket lancé sur ws://localhost:8080");

let parties = {}; // { code: {players: [{pseudo, ws}], petitBac:{}, quiz:{}, letter:'' } }

wss.on('connection', ws => {
    ws.on('message', message => {
        let msg;
        try { msg = JSON.parse(message); } catch { return; }

        switch(msg.type){
            case "create":
                let code = generateCode();
                let letter = randomLetter();
                parties[code] = {players: [{pseudo: msg.pseudo, ws}], petitBac: {}, quiz: {}, letter};
                ws.send(JSON.stringify({type:"created", code, letter}));
                break;

            case "join":
                if(parties[msg.code]){
                    parties[msg.code].players.push({pseudo: msg.pseudo, ws});
                    ws.send(JSON.stringify({type:"joined", code: msg.code, letter: parties[msg.code].letter}));
                    broadcast(msg.code, {type:"playerJoined", pseudo: msg.pseudo});
                } else {
                    ws.send(JSON.stringify({type:"error", message:"Code invalide"}));
                }
                break;

            case "petitBacSubmit":
                let pb = parties[msg.code].petitBac;
                pb[msg.pseudo] = msg.answers;
                broadcast(msg.code, {type:"petitBacUpdate", pseudo: msg.pseudo, answers: msg.answers});
                break;

            case "quizSubmit":
                let qz = parties[msg.code].quiz;
                qz[msg.pseudo] = msg.score;
                broadcast(msg.code, {type:"quizUpdate", pseudo: msg.pseudo, score: msg.score});
                break;

            case "nextLetter":
                if(parties[msg.code]){
                    parties[msg.code].letter = randomLetter();
                    broadcast(msg.code, {type:"newLetter", letter: parties[msg.code].letter});
                }
                break;
        }
    });
});

function broadcast(code, data){
    if(!parties[code]) return;
    parties[code].players.forEach(p => {
        try { p.ws.send(JSON.stringify(data)); } catch {}
    });
}

function generateCode() {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let code = "";
    for(let i=0;i<4;i++) code += letters[Math.floor(Math.random()*letters.length)];
    return code;
}

function randomLetter(){
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    return letters[Math.floor(Math.random()*letters.length)];
}
