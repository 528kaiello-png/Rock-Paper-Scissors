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
let playerSeriesWins = 0;
let computerSeriesWins = 0;
let roundHistory = [];

// Grab HTML elements
const roundResultEl = document.getElementById("roundResult");
const popupOverlay = document.getElementById("popupOverlay");
const popupBox = document.getElementById("popupBox");
const popupTitle = document.getElementById("popupTitle");
const popupText = document.getElementById("popupText");
const popupCloseBtn = document.getElementById("popupCloseBtn");

// Helper function to open the CSS pop-up
function showPopup(title, message, type, buttonText = "Continue") {
    popupTitle.textContent = title;
    popupText.textContent = message;
    popupCloseBtn.textContent = buttonText;

    // Reset border color class and apply new one
    popupBox.className = "popup-box";
    if (type) {
        popupBox.classList.add(type);
    }

    popupOverlay.classList.add("show");
}

// Close button hides pop-up (and resets the match if someone hit 2 wins)
popupCloseBtn.addEventListener("click", function () {
    popupOverlay.classList.remove("show");
    if (playerWins === 2 || computerWins === 2) {
        resetGame();
    }
});

// Function to play game
function playRound(playerChoice) {
    if (playerWins === 2 || computerWins === 2) {
        return;
    }

    // Play sound (won't freeze now that alerts are gone)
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

    document.getElementById("playerImg").src = "images/" + playerChoice + ".png";
    document.getElementById("computerImg").src = "images/" + computerChoice + ".png";

    if (playerChoice === computerChoice) {
        roundResultEl.textContent = "It's a tie! No points awarded.";
        showPopup("It's a Tie!", "No points awarded. Score: " + playerWins + " - " + computerWins, "");
    } else if (
        (playerChoice === "Lightsaber" && computerChoice === "Blaster") ||
        (playerChoice === "Blaster" && computerChoice === "Force") ||
        (playerChoice === "Force" && computerChoice === "Lightsaber")
    ) {
        playerWins++;
        roundHistory.push(playerName);
        roundResultEl.textContent = playerName + " wins the round!";
        showPopup("Point Scored!", playerName + " got a point! Score: " + playerWins + " - " + computerWins, "popup-win");
    } else {
        computerWins++;
        roundHistory.push("Computer");
        roundResultEl.textContent = "Computer wins the round!";
        showPopup("Computer Scored!", "Computer got a point! Score: " + playerWins + " - " + computerWins, "popup-lose");
    }

    document.getElementById("playerScore").textContent = playerWins;
    document.getElementById("computerScore").textContent = computerWins;

    // Override the round pop-up if Game Over or Sudden Death is reached
    if (playerWins === 2) {
        playerSeriesWins++;
        document.getElementById("playerSeriesWins").textContent = playerSeriesWins;
        roundResultEl.textContent = "GAME OVER! " + playerName + " wins the match!";
        showPopup("GAME OVER!", playerName + " wins the Best of 3!", "popup-win", "Play Again");
    } else if (computerWins === 2) {
        computerSeriesWins++;
        document.getElementById("computerSeriesWins").textContent = computerSeriesWins;
        roundResultEl.textContent = "GAME OVER! Computer wins the match!";
        showPopup("GAME OVER!", "Computer wins the Best of 3!", "popup-lose", "Play Again");
    } else if (playerWins === 1 && computerWins === 1) {
        roundResultEl.textContent = "SUDDEN DEATH! Next point wins the entire game!";
        showPopup("SUDDEN DEATH!", "It's tied 1 - 1. Whoever wins the next round wins the game!", "popup-sudden-death", "Bring It On");
    }
}

function resetGame() {
    playerWins = 0;
    computerWins = 0;
    roundHistory = [];

    document.getElementById("playerScore").textContent = "0";
    document.getElementById("computerScore").textContent = "0";
    document.getElementById("playerImg").src = "images/mystery.svg";
    document.getElementById("computerImg").src = "images/mystery.svg";
    roundResultEl.textContent = "Choose your weapon!";
}



