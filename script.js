// Game pacing settings
const WINS_PER_MATCH = 2;     // First to 2 wins the match (Best of 3)
const MATCHES_PER_SERIES = 3; // First to 3 matches wins the series (Best of 5)

// Set your name
let playerName = prompt("Please tell us your name young Jedi");

// Check for the secret "Lego" code (ignores capitalization and extra spaces)
if (playerName && playerName.trim().toLowerCase() === "lego") {
    window.location.href = "legogame.html"; // Replace with your actual Lego page filename
} else {
    if (playerName === "" || playerName === null) {
        playerName = "Unknown Jedi";
    } else {
        playerName = "Master Jedi " + playerName;
    }


    document.getElementById("greeting").textContent = "Welcome, " + playerName + "!";
    document.getElementById("playerLabel").textContent = playerName;
}

// Scoring variables
let playerWins = 0;
let computerWins = 0;
let playerSeriesWins = 0;
let computerSeriesWins = 0;
let roundHistory = [];

//image file mappings this tells the game what images go to what
const playerImages = {
Blaster: "images/Hansoloblaster.png",
    Force: "images/Force.png",
    Lightsaber: "images/Lightsaber.png"
};

const computerImages = {
    Blaster: "images/stormtrooperBlaster.png",
    Force: "images/Vaderforcechoke.png",
    Lightsaber: "images/vaderslightsaber.png"
};


// Grab HTML elements
const roundResultEl = document.getElementById("roundResult");
const popupOverlay = document.getElementById("popupOverlay");
const popupBox = document.getElementById("popupBox");
const popupTitle = document.getElementById("popupTitle");
const popupText = document.getElementById("popupText");
const popupCloseBtn = document.getElementById("popupCloseBtn");
const videoOverlay = document.getElementById("videoOverlay");
const endVideo = document.getElementById("endVideo");
const videoEndControls = document.getElementById("videoEndControls");
const videoEndTitle = document.getElementById("videoEndTitle");
const videoPlayAgainBtn = document.getElementById("videoPlayAgainBtn");

// Helper function to open the CSS pop-up
function showPopup(title, message, type, buttonText = "Continue") {
    popupTitle.textContent = title;
    popupText.textContent = message;
    popupCloseBtn.textContent = buttonText;

    popupBox.className = "popup-box";
    if (type) {
        popupBox.classList.add(type);
    }

    popupOverlay.classList.add("show");
}
function playEndSeriesVideo(didPlayerWin) {
videoEndControls.classList.remove("show");


if (didPlayerWin) {
endVideo.src = "Videos/YOU WIN!!.mp4";
videoEndTitle.textContent = "SERIES CHAMPION! " + playerName + " wins the war!"; 
} else {
endVideo.src ="Videos/YOU LOST!!.mp4";
videoEndTitle.textContent = "SERIES OVER! Computer wins the war!";
}
videoOverlay.classList.add("show");
endVideo.play()
}

endVideo.addEventListener("ended" , function () {
videoEndControls.classList.add("show");
});
videoPlayAgainBtn.addEventListener("click", function () {
    endVideo.pause();
    endVideo.currentTime = 0;
    videoOverlay.classList.remove("show");
    videoEndControls.classList.remove("show");

    playerSeriesWins = 0;
    computerSeriesWins = 0;
    document.getElementById("playerSeriesWins").textContent = "0";
    document.getElementById("computerSeriesWins").textContent = "0";
    resetGame();
});

popupCloseBtn.addEventListener("click", function () {
    popupOverlay.classList.remove("show");
    if (playerSeriesWins === MATCHES_PER_SERIES || computerSeriesWins === MATCHES_PER_SERIES) {
        playerSeriesWins = 0;
        computerSeriesWins = 0;
        document.getElementById("playerSeriesWins").textContent = "0";
        document.getElementById("computerSeriesWins").textContent = "0";
        resetGame();
    } else if (playerWins === WINS_PER_MATCH || computerWins === WINS_PER_MATCH) {
        resetGame();
    }
});

// Function to play game
function playRound(playerChoice) {
    if (playerWins === WINS_PER_MATCH || computerWins === WINS_PER_MATCH) {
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

    document.getElementById("playerImg").src = playerImages[playerChoice];
    document.getElementById("computerImg").src = computerImages[computerChoice];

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

    // Override the round pop-up when a Match or Series milestone is reached
    if (playerWins === WINS_PER_MATCH) {
        playerSeriesWins++;
        document.getElementById("playerSeriesWins").textContent = playerSeriesWins;

        if (playerSeriesWins === MATCHES_PER_SERIES) {
            roundResultEl.textContent = "SERIES CHAMPION! " + playerName + " wins the war!";
            playEndSeriesVideo(true);
        } else if (playerSeriesWins === MATCHES_PER_SERIES - 1 && computerSeriesWins === MATCHES_PER_SERIES - 1) {
            roundResultEl.textContent = "SUDDEN DEATH MATCH! Series tied 2 - 2!";
            showPopup("SUDDEN DEATH MATCH!", "The series is tied 2 - 2! Whoever wins this final match wins the entire series!", "popup-sudden-death", "Bring It On");
        } else {
            roundResultEl.textContent = "MATCH OVER! " + playerName + " wins the match!";
            showPopup("MATCH WON!", playerName + " wins the Best of 3! Series: " + playerSeriesWins + " - " + computerSeriesWins, "popup-win", "Next Match");
        }
    } else if (computerWins === WINS_PER_MATCH) {
        computerSeriesWins++;
        document.getElementById("computerSeriesWins").textContent = computerSeriesWins;

       if (computerSeriesWins === MATCHES_PER_SERIES) {
            roundResultEl.textContent = "SERIES OVER! Computer wins the war!";
            playEndSeriesVideo(false);
        } else if (playerSeriesWins === MATCHES_PER_SERIES - 1 && computerSeriesWins === MATCHES_PER_SERIES - 1) {
            roundResultEl.textContent = "SUDDEN DEATH MATCH! Series tied 2 - 2!";
            showPopup("SUDDEN DEATH MATCH!", "The series is tied 2 - 2! Whoever wins this final match wins the entire series!", "popup-sudden-death", "Bring It On");
        } else {
            roundResultEl.textContent = "MATCH OVER! Computer wins the match!";
            showPopup("MATCH LOST!", "Computer wins the Best of 3! Series: " + playerSeriesWins + " - " + computerSeriesWins, "popup-lose", "Next Match");
        }
    }
}

//Reset Game function 
function resetGame() {
    playerWins = 0;
    computerWins = 0;
    roundHistory = [];

    document.getElementById("playerScore").textContent = "0";
    document.getElementById("computerScore").textContent = "0";
    document.getElementById("playerImg").src = "images/mystery.svg";
    document.getElementById("computerImg").src = "images/mystery.svg";


    if (playerSeriesWins === MATCHES_PER_SERIES - 1 && computerSeriesWins === MATCHES_PER_SERIES - 1) {
        roundResultEl.textContent = "SUDDEN DEATH MATCH! Choose your weapon!";
    } else {
        roundResultEl.textContent = "Choose your weapon!";
    }
}




