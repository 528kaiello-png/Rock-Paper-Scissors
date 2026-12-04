
//Set your name 
let playerName = prompt ("What is your name?")

if(playerName === "" || playerName === null){
playerName = "idiot who refuses to give a name";
}
document.getElementById('greeting').textContent = "Welcome, " + playerName + "!";
document.getElementById('playerLabel').textContent = "Welcome, " + playerName + "!";

//scoring variables
let playerWins = 0
let computerWins = 0


//Function to play game
function playRound(playerChoice) { //peramiter is inside perenthasis called playerChoice
console.log("Player has picked: "+ playerChoice);

const sound = new Audio ("sounds/" + playerChoice + ".mp3");
sound.play();







//get players choice
let randomNumber = Math.floor(Math.random() * 3)
let computerChoice 
if (randomNumber === 0){
 computerChoice = 'Blaster';
} else if (randomNumber === 1){
     computerChoice = 'Force' 
} else {
computerChoice= 'Lightsaber'

}
console.log("Computers choice: " + computerChoice)


document.getElementById('playerImg').src = "images/" + playerChoice + ".png"
document.getElementById('computerImg').src = "images/" + computerChoice + ".png"

}


