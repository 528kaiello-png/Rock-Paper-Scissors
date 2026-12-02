let playerName = prompt ("What is your name?")

if(playerName === "" || playerName = null){
playerName = "idiot who refuses to give a name";
}
document.getElementById('greeting').textContent = "Welcome, " + playerName + "!";
document.getElementById('playerLabel').textContent = "Welcome, " + playerName + "!";