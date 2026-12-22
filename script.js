// Game pacing settings
const WINS_PER_MATCH = 2;     // First to 2 wins the match (Best of 3)
const MATCHES_PER_SERIES = 3; // First to 3 matches wins the series (Best of 5)

// Audio volume state
let musicVolume = 0.35;
let sfxVolume = 0.75;
let isMusicPausedByUser = false;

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
let isAnimating = false;

// Image file mappings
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
const playerImgEl = document.getElementById("playerImg");
const computerImgEl = document.getElementById("computerImg");
const laserBeamEl = document.getElementById("laserBeam");
const screenFlashEl = document.getElementById("screenFlash");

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

// Audio panel elements
const themeMusic = document.getElementById("theme-music");
const audioToggleBtn = document.getElementById("audioToggleBtn");
const audioCloseBtn = document.getElementById("audioCloseBtn");
const audioPanel = document.getElementById("audioPanel");

const musicVolumeSlider = document.getElementById("musicVolume");
const musicVolumeVal = document.getElementById("musicVolumeVal");
const sfxVolumeSlider = document.getElementById("sfxVolume");
const sfxVolumeVal = document.getElementById("sfxVolumeVal");
const toggleMusicPlayBtn = document.getElementById("toggleMusicPlayBtn");

// Helper: safely play a sound file using the SFX volume slider
function playSound(path) {
    const audio = new Audio(path);
    audio.volume = sfxVolume;
    audio.play().catch(err => console.log("Audio skipped:", err));
}

// Helper: reset all combat animations so they can replay cleanly
function clearAnimations() {
    laserBeamEl.className = "laser-beam";
    screenFlashEl.className = "screen-flash";
    playerImgEl.className = "";
    computerImgEl.className = "";
    void laserBeamEl.offsetWidth; // Forces browser reflow
}

// Helper: trigger the right animation + sound combo for each matchup
function triggerBattleAnimation(playerChoice, computerChoice, winner) {
    clearAnimations();

    // 1. Lightsaber flash (Blue, Red, or BOTH on a tie)
    if (playerChoice === "Lightsaber" && computerChoice === "Lightsaber") {
        screenFlashEl.classList.add("flash-both");
        playSound("sounds/Lightsaber.mp3");
    } else if (playerChoice === "Lightsaber") {
        screenFlashEl.classList.add("flash-blue");
        playSound("sounds/Lightsaber.mp3");
    } else if (computerChoice === "Lightsaber") {
        screenFlashEl.classList.add("flash-red");
        playSound("sounds/Lightsaber.mp3");
    }

    // 2. Blaster fires laser (Tie clash, Deflect off Lightsaber, or Direct Hit)
    if (playerChoice === "Blaster" && computerChoice === "Blaster") {
        laserBeamEl.classList.add("laser-clash");
        playSound("sounds/Blaster.mp3");
        setTimeout(() => playSound("sounds/Blaster.mp3"), 60);
    } else if (playerChoice === "Blaster") {
        if (computerChoice === "Lightsaber") {
            // Player fires -> Computer's Lightsaber deflects it back!
            laserBeamEl.classList.add("laser-deflect-left");
            playSound("sounds/Blaster.mp3");
            setTimeout(() => {
                playSound("sounds/Lightsaber.mp3"); // Deflection buzz
            }, 250);
            setTimeout(() => {
                playerImgEl.classList.add("hit-shake");
            }, 520);
        } else {
            laserBeamEl.classList.add("laser-player");
            playSound("sounds/Blaster.mp3");
            if (winner === "player") {
                setTimeout(() => {
                    computerImgEl.classList.add("hit-shake");
                    if (computerChoice === "Force") {
                        playSound("sounds/vadernooo.mp3");
                    }
                }, 200);
            }
        }
    } else if (computerChoice === "Blaster") {
        if (playerChoice === "Lightsaber") {
            // Computer fires -> Player's Lightsaber deflects it back!
            laserBeamEl.classList.add("laser-deflect-right");
            playSound("sounds/Blaster.mp3");
            setTimeout(() => {
                playSound("sounds/Lightsaber.mp3"); // Deflection buzz
            }, 250);
            setTimeout(() => {
                computerImgEl.classList.add("hit-shake");
            }, 520);
        } else {
            laserBeamEl.classList.add("laser-vader");
            playSound("sounds/Blaster.mp3");
            if (winner === "computer") {
                setTimeout(() => {
                    playerImgEl.classList.add("hit-shake");
                    // Darth Vader Blaster beats Force -> Yoda death sound
                    if (playerChoice === "Force") {
                        playSound("sounds/Yodadeathsound.mp3");
                    }
                }, 250);
            }
        }
    }

    // 3. Force push knockouts (Single win OR Force vs. Force tie!)
    if (playerChoice === "Force" && computerChoice === "Force") {
        playSound("sounds/Force.mp3");
        setTimeout(() => {
            playerImgEl.classList.add("knocked-out-left");
            computerImgEl.classList.add("knocked-out-right");
        }, 150);
    } else if (playerChoice === "Force" && computerChoice === "Lightsaber") {
        playSound("sounds/Force.mp3");
        setTimeout(() => computerImgEl.classList.add("knocked-out-right"), 150);
    } else if (computerChoice === "Force" && playerChoice === "Lightsaber") {
        playSound("sounds/Force.mp3");
        setTimeout(() => playerImgEl.classList.add("knocked-out-left"), 150);
    }
}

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

    // Pause background music so it doesn't clash with the video
    if (themeMusic) {
        themeMusic.pause();
    }

    if (didPlayerWin) {
        endVideo.src = "Videos/YOU WIN!!.mp4";
        videoEndTitle.textContent = "SERIES CHAMPION! " + playerName + " wins the war!";
    } else {
        endVideo.src = "Videos/YOU LOST!!.mp4";
        videoEndTitle.textContent = "SERIES OVER! Computer wins the war!";
    }
    videoOverlay.classList.add("show");
    endVideo.play();
}

endVideo.addEventListener("ended", function () {
    videoEndControls.classList.add("show");
});

videoPlayAgainBtn.addEventListener("click", function () {
    endVideo.pause();
    endVideo.currentTime = 0;
    videoOverlay.classList.remove("show");
    videoEndControls.classList.remove("show");

    // Resume background music if the user didn't manually pause it
    if (themeMusic && !isMusicPausedByUser) {
        themeMusic.play().catch(() => {});
    }

    playerSeriesWins = 0;
    computerSeriesWins = 0;
    document.getElementById("playerSeriesWins").textContent = "0";
    document.getElementById("computerSeriesWins").textContent = "0";
    resetGame();
});

popupCloseBtn.addEventListener("click", function () {
    popupOverlay.classList.remove("show");
    clearAnimations();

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

// Function to play a round
function playRound(playerChoice) {
    if (isAnimating || playerWins === WINS_PER_MATCH || computerWins === WINS_PER_MATCH) {
        return;
    }

    isAnimating = true;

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

    // Show chosen images
    clearAnimations();
    playerImgEl.src = playerImages[playerChoice];
    computerImgEl.src = computerImages[computerChoice];

    // Determine winner
    let winner = "tie";
    if (
        (playerChoice === "Lightsaber" && computerChoice === "Blaster") ||
        (playerChoice === "Blaster" && computerChoice === "Force") ||
        (playerChoice === "Force" && computerChoice === "Lightsaber")
    ) {
        winner = "player";
    } else if (playerChoice !== computerChoice) {
        winner = "computer";
    }

    // Play animation & sound effects
    triggerBattleAnimation(playerChoice, computerChoice, winner);

    // Wait 1.1 seconds for animation to finish before showing popup
    setTimeout(() => {
        if (winner === "tie") {
            roundResultEl.textContent = "It's a tie! No points awarded.";
            showPopup("It's a Tie!", "No points awarded. Score: " + playerWins + " - " + computerWins, "");
        } else if (winner === "player") {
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

        isAnimating = false;
    }, 1100);
}

// Reset Game function
function resetGame() {
    playerWins = 0;
    computerWins = 0;
    roundHistory = [];
    clearAnimations();

    document.getElementById("playerScore").textContent = "0";
    document.getElementById("computerScore").textContent = "0";
    playerImgEl.src = "images/mystery.svg";
    computerImgEl.src = "images/mystery.svg";

    if (playerSeriesWins === MATCHES_PER_SERIES - 1 && computerSeriesWins === MATCHES_PER_SERIES - 1) {
        roundResultEl.textContent = "SUDDEN DEATH MATCH! Choose your weapon!";
    } else {
        roundResultEl.textContent = "Choose your weapon!";
    }
}

// =========================================
// Background Music & Audio Control Panel
// =========================================
if (themeMusic) {
    themeMusic.volume = musicVolume;

    // Try to play immediately, and fallback to the first click or key press
    const startBackgroundMusic = () => {
        if (!isMusicPausedByUser && themeMusic.paused) {
            themeMusic.play().catch(() => {});
        }
    };

    startBackgroundMusic();
    document.addEventListener("click", startBackgroundMusic, { once: true });
    document.addEventListener("keydown", startBackgroundMusic, { once: true });
}

// Open / Close the side panel
if (audioToggleBtn && audioPanel) {
    audioToggleBtn.addEventListener("click", () => {
        audioPanel.classList.toggle("open");
    });
}

if (audioCloseBtn && audioPanel) {
    audioCloseBtn.addEventListener("click", () => {
        audioPanel.classList.remove("open");
    });
}

// Music volume slider
if (musicVolumeSlider && musicVolumeVal) {
    musicVolumeSlider.addEventListener("input", (e) => {
        musicVolume = parseFloat(e.target.value);
        if (themeMusic) {
            themeMusic.volume = musicVolume;
        }
        musicVolumeVal.textContent = Math.round(musicVolume * 100) + "%";
    });
}

// Sound FX volume slider
if (sfxVolumeSlider && sfxVolumeVal) {
    sfxVolumeSlider.addEventListener("input", (e) => {
        sfxVolume = parseFloat(e.target.value);
        sfxVolumeVal.textContent = Math.round(sfxVolume * 100) + "%";
    });
}

// Pause / Resume Music button
if (toggleMusicPlayBtn) {
    toggleMusicPlayBtn.addEventListener("click", () => {
        if (!themeMusic) return;

        if (themeMusic.paused) {
            isMusicPausedByUser = false;
            themeMusic.play().catch(() => {});
            toggleMusicPlayBtn.textContent = "Pause Music";
        } else {
            isMusicPausedByUser = true;
            themeMusic.pause();
            toggleMusicPlayBtn.textContent = "Play Music";
        }
    });
}




