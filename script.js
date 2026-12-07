// Set your name
let playerName = prompt("What is your name?");

if (playerName === "" || playerName === null) {
    playerName = "idiot who refuses to give a name";
}

document.getElementById("greeting").textContent = "Welcome, " + playerName + "!";
document.getElementById("playerLabel").textContent = playerName;

// Scoring variables
let playerWins = 0;
let computerWins = 0;

// Function to play game
function playRound(playerChoice) {
    // Stop the game if someone already won 2 rounds
    if (playerWins === 2 || computerWins === 2) {
        return;
    }

    console.log("Player has picked: " + playerChoice);

    const sound = new Audio("sounds/" + playerChoice + ".mp3");
    sound.play();

    // Get computer's choice
    let randomNumber = Math.floor(Math.random() * 3);
    let computerChoice;

    if (randomNumber === 0) {
        computerChoice = "Blaster";
    } else if (randomNumber === 1) {
        computerChoice = "Force";
    } else {
        computerChoice = "Lightsaber";
    }

    console.log("Computer's choice: " + computerChoice);

    document.getElementById("playerImg").src = "images/" + playerChoice + ".png";
    document.getElementById("computerImg").src = "images/" + computerChoice + ".png";

    // 1. Decide who won the round
    let roundResult = "";

    if (playerChoice === computerChoice) {
        roundResult = "It's a tie!";
    } else if (
        (playerChoice === "Lightsaber" && computerChoice === "Blaster") ||
        (playerChoice === "Blaster" && computerChoice === "Force") ||
        (playerChoice === "Force" && computerChoice === "Lightsaber")
    ) {
        roundResult = playerName + " wins the round!";
        playerWins++; // Adds 1 to player's score
    } else {
        roundResult = "Computer wins the round!";
        computerWins++; // Adds 1 to computer's score
    }

    // 2. Update the scoreboard on your webpage
    document.getElementById("playerScore").textContent = playerWins;
    document.getElementById("computerScore").textContent = computerWins;
    document.getElementById("resultText").textContent = roundResult;

    // 3. Check for Best of 3 winner (first to 2 wins)
    if (playerWins === 2) {
        document.getElementById("resultText").textContent = "GAME OVER! " + playerName + " wins the match!";
    } else if (computerWins === 2) {
        document.getElementById("resultText").textContent = "GAME OVER! Computer wins the match!";
    }
}

// Optional: Call this function with a "Play Again" button
function resetGame() {
    playerWins = 0;
    computerWins = 0;
    document.getElementById("playerScore").textContent = "0";
    document.getElementById("computerScore").textContent = "0";
    document.getElementById("resultText").textContent = "Choose your weapon!";
}



