//Element Variables
let game = document.getElementById("game");
let viewport = document.getElementById("viewport");
let ctx = viewport.getContext("2d");
let leftArrow = document.querySelector(".leftArrow");
let rightArrow = document.querySelector(".rightArrow");
let upArrow = document.querySelector(".upArrow");
let downArrow = document.querySelector(".downArrow");
let flashlight = document.getElementById("flashlight");
let batteryLabel = document.getElementById("batteryLabel");
let background = new Image(); 
background.src = "textures/MainMenu.png"; 
let debug = document.getElementById("debug");
let gameUI = document.getElementById("gameUI");
let mainMenu = document.getElementById("mainMenu");
let startButton = document.getElementById("startButton");
let fullscreenButton = document.getElementById("fullscreenButton");
let difficultyButton = document.getElementById("difficultyButton");
let refillBatteries = document.querySelector(".refillBatteries");
let star1 = document.getElementById("star1");
let star2 = document.getElementById("star2");
let star3 = document.getElementById("star3");
let star4 = document.getElementById("star4");

//Sound Effects
const jumpscareSFX = new Audio("audio/Jumpscare.mp3");
const doorKnockingSFX = new Audio("audio/DoorKnocking.wav");
const windowTappingSFX = new Audio("audio/WindowTapping.wav");
const creepyMusicSFX = new Audio("audio/CreepyMusic.mp3");
const doorBreakSFX = new Audio("audio/DoorBreak.mp3");
const windowShatterSFX = new Audio("audio/WindowShatter.mp3");
const flashlightSFX = new Audio("audio/FlashlightToggle.mp3");
const doorCloseSFX = new Audio("audio/DoorClose.wav");
const curtainCloseSFX = new Audio("audio/CurtainClose.mp3");
const iSeeYouSFX = new Audio("audio/ISeeYou.wav");
const powerDownSFX = new Audio("audio/PowerDown.mp3");
const FBISFX = new Audio("audio/FBI.mp3");

//Ambient Sounds
const ambient1 = new Audio("audio/Ambient1.wav");
const ambient2 = new Audio("audio/Ambient2.wav");
const ambientDog = new Audio("audio/AmbientDog.wav");
const ambientScream = new Audio("audio/AmbientScream.wav");
const churchBell = new Audio("audio/ChurchBell.wav");
const creature = new Audio("audio/Creature.wav");
const gyroscope = new Audio("audio/Gyroscope.wav");
const ambientSounds = [ambient1, ambient2, ambientDog, ambientScream, iSeeYouSFX, churchBell, creature, gyroscope];

//Game Variables
let place = "Room";
let doorOpen = true;
let windowOpen = true;
let backDoorOpen = true;
let frontDoorOpen = true;
let battery = 100.0;
let gamePaused = true;
let gameTime = 0.0;
let difficulty = "easy";

let intruder = {
    place : "Outside",
    moveChance : 30,
    moveInterval : 5,
    stunned : false
};

//Startup
flashlight.hidden = true;
document.getElementById("jumpscare").hidden = true;
gameUI.hidden = true;
leftArrow.hidden = false;
rightArrow.hidden = false;
upArrow.hidden = true;
downArrow.hidden = true;
refillBatteries.hidden = true;
star1.hidden = true;
star2.hidden = true;
star3.hidden = true;
star4.hidden = true;

//Main Menu Buttons
startButton.addEventListener("click", function(){
    gameUI.hidden = false;
    mainMenu.hidden = true;
    gamePaused = false;
    background.src ="textures/RoomComputer.jpeg";
    lastTime = performance.now();
    // Start the first tick
    requestAnimationFrame(tick);
});

fullscreenButton.addEventListener("click", function(){
    if (document.fullscreenElement){
        document.exitFullscreen();
    } else {
        game.requestFullscreen();
    }
});

difficultyButton.addEventListener("click", function(){
    if (difficulty === "easy"){
        difficulty = "medium";
        intruder.moveChance = 50.0;
    } else if (difficulty === "medium"){
        difficulty = "hard";
        intruder.moveChance = 80.0;
    } else if (difficulty === "hard"){
        if (star1.hidden === false && star2.hidden === false && star3.hidden === false) {
            difficulty = "nightmare";
            intruder.moveChance = 100.0;
        } else{
            difficulty = "easy";
            intruder.moveChance = 30.0;
        }
    } else if (difficulty === "nightmare") {
        difficulty = "easy";
        intruder.moveChance = 30.0;
    }
    difficultyButton.innerText = "Difficulty: " + difficulty
});

//main game loop
//Keyboard Controls
document.addEventListener("keydown", function(event){
    if (gamePaused === true){return}
    //Flashlight
    if (event.key === 'f' && battery > 0.0 && !event.repeat){
        console.log("f");
        flashlightSFX.play();
        flashlight.hidden = false;
        if (difficulty === "nightmare"){
            battery -= 10.0+Math.floor(Math.random()*10.0)*2;
        } else {
            battery -= 10.0+Math.floor(Math.random()*10.0);
        }
        if (battery < 0){battery = 0;}
        batteryLabel.innerText = "Battery: " + battery + "%";
        if (place === "RoomDoor" && doorOpen === true){
            background.src = "textures/RoomDoorOpen.jpeg";
            if (intruder.place === "OutsideRoomDoor"){
                background.src = "textures/RoomDoorOpenIntruder.jpeg";
                intruder.place = "Outside";
                //will not stun intruder
            }
        } else if (place === "RoomWindow" && windowOpen === true){
            background.src = "textures/RoomWindowOpen.jpeg"
            if (intruder.place === "OutsideRoomWindow"){
                background.src = "textures/RoomWindowOpenIntruder.jpeg";
                intruder.place = "Outside";
                stunIntruder();
            }
        } else if (place === "BackDoor" && backDoorOpen === true){
            background.src = "textures/BackDoorOpen.jpeg";
            if (intruder.place === "OutsideBackDoor"){
                background.src = "textures/BackDoorOpenIntruder.jpeg";
                intruder.place = "Outside";
                stunIntruder();
            }
        }else if (place === "FrontDoor" && frontDoorOpen === true){
            background.src = "textures/FrontDoorOpen.jpeg";
            if (intruder.place === "OutsideFrontDoor"){
                background.src = "textures/FrontDoorOpenIntruder.jpeg";
                intruder.place = "Outside";
                stunIntruder();
            }
        }
        //kill player if at door or window
        if (intruder.place === place){
            jumpscare();
        }
    }
    //Open Door
    if (event.key === 'e' && !event.repeat){
        if (place === "RoomDoor"){
            doorCloseSFX.play();
            background.src = "textures/RoomDoorClosed.jpeg"; 
            doorOpen = false;
            if (intruder.place === "RoomDoor"){
                intruder.place = "Outside";
                //will not stun the intruder
            }else if (intruder.place === "OutsideRoomDoor"){
                jumpscare();
            }
        } else if (place === "RoomWindow") {
            curtainCloseSFX.play();
            background.src = "textures/RoomWindowClosed.jpeg";
            windowOpen = false;
            if (intruder.place === "RoomWindow"){
                intruder.place = "Outside";
                stunIntruder();
            }else if (intruder.place === "OutsideRoomWindow"){
                jumpscare();
            }
        } else if (place === "BackDoor"){
            doorCloseSFX.play();
            background.src = "textures/BackDoorClosed.jpeg";
            backDoorOpen = false;
            if (intruder.place === "BackDoor"){
                intruder.place = "Outside";
                stunIntruder();
            }else if (intruder.place === "OutsideBackDoor"){
                jumpscare();
            }
        } else if (place === "FrontDoor"){
            doorCloseSFX.play();
            background.src = "textures/FrontDoorClosed.jpeg";
            frontDoorOpen = false;
            if (intruder.place === "FrontDoor"){
                intruder.place = "Outside";
                stunIntruder();
            }else if (intruder.place === "OutsideFrontDoor"){
                jumpscare();
            }
        }
    }
});


//Keyboard Key Released
document.addEventListener("keyup", function(event){
    if (gamePaused === true){return}
    //Flashlight Deactivate
    if (event.key === 'f'){
        console.log("f");
        flashlight.hidden = true;
        if (battery > 0.0){
            flashlightSFX.play();
        }
        if (place === "RoomDoor" && doorOpen === true){
            background.src = "textures/RoomDoorOpenDark.jpeg";
        } else if (place === "RoomWindow" && windowOpen === true){
            background.src = "textures/RoomWindowOpenDark.jpeg";
        } else if (place === "BackDoor" && backDoorOpen === true){
            background.src = "textures/BackDoorOpenDark.jpeg";
        } else if (place === "FrontDoor" && frontDoorOpen === true){
            background.src = "textures/FrontDoorOpenDark.jpeg";
        }
    }
    if (event.key === 'e'){
        if (place === "RoomDoor"){
            background.src = "textures/RoomDoorOpenDark.jpeg";
            doorOpen = true;
        } else if (place === "RoomWindow"){
            background.src = "textures/RoomWindowOpenDark.jpeg";
            windowOpen = true;
        } else if (place === "BackDoor") {
            background.src = "textures/BackDoorOpenDark.jpeg";
            backDoorOpen = true;
        } else if (place === "FrontDoor"){
            background.src = "textures/FrontDoorOpenDark.jpeg";
            frontDoorOpen = true;
        }
    }
});

//Sets the viewport to the apropriate texture
function draw(){ 
    console.log("Drawing background"); 
    ctx.clearRect(0, 0, viewport.width, viewport.height); 
    ctx.drawImage(background, 0, 0, viewport.width, viewport.height); 
} 

// Draw only after the image file has fully loaded
background.onload = function() {
    draw();
};

refillBatteries.addEventListener("click", function(){
    battery = 100;
    batteryLabel.innerText = "Battery: " + battery + "%";
});

//Arrow Buttons
leftArrow.addEventListener("click", function() {
    if (gamePaused === true){return}
    console.log("Left arrow clicked");
    if (place === "Room") {
        movePlayer("RoomDoor");
        doorOpen = true;
    } else if (place === "RoomWindow"){
        movePlayer("Room");
        windowOpen = true;
        doorOpen = true;
    } else if (place === "Hallway"){
        movePlayer("Kitchen");
    }
});

rightArrow.addEventListener("click", function() {
    if (gamePaused === true){return}
    console.log("Right arrow clicked");
    if (place === "Room") {
        movePlayer("RoomWindow");
        windowOpen = true;
    } else if (place === "RoomDoor"){
        movePlayer("Room");
        windowOpen = true;
        doorOpen = true;
    } else if (place === "Hallway"){
        movePlayer("LivingRoom");
    }
});

upArrow.addEventListener("click", function() {
    if (gamePaused === true){return}
    console.log("up arrow clicked");
    if (place === "RoomDoor") {
        movePlayer("Hallway");
        doorOpen = true;
    } else if (place === "Kitchen"){
        movePlayer("BackDoor");
    } else if (place === "LivingRoom"){
        movePlayer("FrontDoor");
    }
});

downArrow.addEventListener("click", function() {
    if (gamePaused === true){return}
    console.log("down arrow clicked");
    if (place === "Hallway") {
        movePlayer("RoomDoor");
        windowOpen = true;
    } else if (place === "Kitchen"){
        movePlayer("Hallway");
    } else if (place === "LivingRoom"){
        movePlayer("Hallway");
    } else if (place === "BackDoor"){
        movePlayer("Kitchen");
    } else if (place === "FrontDoor"){
        movePlayer("LivingRoom");
    }
});

//Tick every animation frame
let lastTime = 0;
function tick(currentTime) {
    if (gamePaused === true){return}
    // Calculate time passed in seconds
    const deltaTime = (currentTime - lastTime) / 1000;
    lastTime = currentTime;
    if (blackout === true) {
        background.src = "textures/Blackout.png"
    }

    // Skip excessively large ticks (e.g., if the user switches tabs)
    if (deltaTime < 0.1) {
        deltaTick(deltaTime);
    }
    debug.innerText = Math.round(gameTime)
    if (difficulty != "nightmare" && gameTime > 250){
        winGame();
    } else if (difficulty === "nightmare" && gameTime > 300) {
        winGame();
    }
    // Request the next frame tick
    requestAnimationFrame(tick);
};

//Tick but with dt is the time between this tick and the last tick
function deltaTick(dt) {
    if (gamePaused === true){return}
    gameTime += dt;
};

//Pause the intruders movement for one move tick
function stunIntruder(){
    if (difficulty === "nightmare") {
        return;
    }
    intruder.stunned = true;
};

//Move the intruder for every inintruder interval countdown
let intruderMove = setInterval(function(){
    if (gamePaused === true){return}
    //if the intruder is stunned then dont move him
    if (intruder.stunned === true){
        intruder.stunned = false;
        return;
    }
    //uses the intruders move chance to detirmines if he moves
    if (Math.random()*100 > intruder.moveChance){return};
    console.log("intruder Moved")
    //move logic
    if (intruder.place === "Outside"){
        if (Math.random() > 0.5){
            if (Math.random() > 0.5){
                intruder.place = "OutsideFrontDoor";
            } else {
                intruder.place = "OutsideRoomWindow";
            }
        }else{
            intruder.place = "Backyard";
        }
    } else if (intruder.place === "Backyard") {
        intruder.place = "OutsideBackDoor";
    } else if (intruder.place === "OutsideFrontDoor") {
        intruder.place = "FrontDoor";
    }else if (intruder.place === "OutsideRoomWindow") {
        intruder.place = "RoomWindow";
    }else if (intruder.place === "OutsideBackDoor"){
        intruder.place = "BackDoor";
    }else if (intruder.place === "BackDoor"){
        intruder.place = "GamingRoom";
        //doorBreakSFX.play();
        if (place === "FrontDoor"){
            escapableJumpscare();
        } else if (place === "BackDoor") {
            jumpscare();
        }
    }else if (intruder.place === "FrontDoor"){
        intruder.place = "GamingRoom";
        //doorBreakSFX.play();
        if (place === "BackDoor"){
            escapableJumpscare();
        } else if (place === "FrontDoor") {
            jumpscare();
        }
    }else if (intruder.place === "RoomWindow"){
        intruder.place = "Room";
        windowShatterSFX.play();
        blackoutJumpscare();
    }else if (intruder.place === "GamingRoom"){
        if (Math.random() > 0.5){
            intruder.place = "Kitchen";
        }else{
            intruder.place = "LivingRoom";
        }
    }else if (intruder.place === "Kitchen" || intruder.place === "LivingRoom"){
        intruder.place = "Hallway";
    } else if (intruder.place === "Hallway"){
        intruder.place = "OutsideRoomDoor";
    }else if (intruder.place === "OutsideRoomDoor"){
        intruder.place = "RoomDoor";
    }else if (intruder.place === "RoomDoor"){
        intruder.place = "Room";
        blackoutJumpscare();
    }
    movePlayer(place, false);
    //kill player if the killer is in the same area
    if (intruder.place === "Room"){
        if (place === "Room" || place === "RoomDoor" || place === "RoomWindow"){
            escapableJumpscare();
        }
    } else if (intruder.place === "Hallway" && place === "Hallway"){
        jumpscare();
    } else if (intruder.place === "LivingRoom" && place === "LivingRoom"){
        jumpscare();
    } else if (intruder.place === "Kitchen" && place === "Kitchen"){
        jumpscare();
    }
    console.log(intruder.place)
}, 1000*intruder.moveInterval);

// when the music ends it return to main menu
creepyMusicSFX.addEventListener("ended", restartGame);
let jumpscaring = false;
//jumpscare player
function jumpscare(){
    if (gamePaused === true){return}
    if (jumpscaring === true){return};
    background.src = "textures/DeathScreen.png";
    jumpscaring = true;
    document.getElementById("jumpscare").hidden = false;
    gameUI.hidden = true;
    jumpscareSFX.play();
    creepyMusicSFX.play();
    gamePaused = true;
};

//for when the intruder gets in the room
let blackout = false;
function blackoutJumpscare(){
    if (gamePaused === true){return}
    if (jumpscaring === true){return};
    blackout = true;
    background.src = "textures/Blackout.png";
    powerDownSFX.play();
    let timeout = setTimeout(jumpscare, Math.ceil(Math.random()*15)*1000);
};

//for when the intruder breaks into the gaming room
function escapableJumpscare(){
    if (gamePaused === true){return}
    if (jumpscaring === true){return};
    iSeeYouSFX.play();
    let time = setTimeout(function(){
        if (intruder.place === "GamingRoom"){
            if (place === "FrontDoor" || place === "BackDoor"){
                jumpscare();
            }
        } else if (place === intruder.place){
            jumpscare();
        }
    }, 1500);

};

//move the player to a picked room
function movePlayer(to = "Room", resetEntrances = true){
    leftArrow.hidden = true;
    rightArrow.hidden = true;
    upArrow.hidden = true;
    downArrow.hidden = true;
    refillBatteries.hidden = true;
    if (gamePaused === true){return}
    console.log("player moving to: " + to);
    if (resetEntrances === true){
        windowOpen = true;
        doorOpen = true;
        frontDoorOpen = true;
        backDoorOpen = true;
    }
    place = to;
    // if player walks in on intruder then jumpscare
    if (place !== "BackDoor" && place !== "FrontDoor" && place !== "RoomWindow" && place !== "RoomDoor" && intruder.place === place){
        jumpscare();
    }
    //sfx for door and window knocking
    if (place === intruder.place){
        if (place === "RoomDoor" || place === "BackDoor" || place === "FrontDoor"){
            doorKnockingSFX.play();
        } else if (place === "RoomWindow"){
            windowTappingSFX.play();
        }
    }
    // set background accordingly
    if (place === "Hallway"){
        background.src = "textures/Hallway.jpeg";
        leftArrow.hidden = false;
        rightArrow.hidden = false;
        downArrow.hidden = false;
        if (intruder.place === "GamingRoom"){
            background.src = "textures/Hallway-GamingRoomIntruder.jpeg";
        }else if (intruder.place === "Kitchen") {
            background.src = "textures/Hallway-KitchenIntruder.jpeg";
        }else if (intruder.place === "LivingRoom"){
            background.src = "textures/Hallway-LivingRoomIntruder.jpeg";
        }
    } else if (place === "Kitchen"){
        background.src = "textures/Kitchen.jpeg";
        upArrow.hidden = false;
        downArrow.hidden = false;
        refillBatteries.hidden = false;
        if (intruder.place === "GamingRoom") {
            background.src = "textures/Kitchen-GamingRoomIntruder.jpeg";
        }
    } else if (place === "LivingRoom"){
        background.src = "textures/LivingRoom.jpeg";
        upArrow.hidden = false;
        downArrow.hidden = false;
        if (intruder.place === "GamingRoom"){
            background.src = "textures/LivingRoom-GamingRoomIntruder.jpeg"
        }
    } else if (place === "Room"){
        background.src = "textures/RoomComputer.jpeg";
        leftArrow.hidden = false;
        rightArrow.hidden = false;
    } else if (place === "RoomWindow") {
        background.src = "textures/RoomWindowOpenDark.jpeg";
        leftArrow.hidden = false;
    } else if (place === "RoomDoor") {
        background.src = "textures/RoomDoorOpenDark.jpeg";
        rightArrow.hidden = false;
        upArrow.hidden = false;
    } else if (place === "FrontDoor") {
        background.src = "textures/FrontDoorOpenDark.jpeg";
        downArrow.hidden = false;
    } else if (place === "BackDoor") {
        background.src = "textures/BackDoorOpenDark.jpeg";
        downArrow.hidden = false;
    }
};

//plays ambient sounds
let ambientSoundPlayer = setInterval(function(){
    if (gamePaused === true){return}
    ambientSounds[Math.floor(Math.random()*ambientSounds.length)].play();
}, 1000*30)

//win the game and give the player a star
FBISFX.addEventListener("ended", restartGame);
function winGame(){
    FBISFX.play();
    gamePaused = true;
    if (difficulty === "easy"){
        star1.hidden = false;
    } else if (difficulty === "medium"){
        star2.hidden = false;
    } else if  (difficulty === "hard"){
        star3.hidden = false;
    } else if (difficulty === "nightmare") {
        star4.hidden = false;
    }
};

//resets everything as if you refreshed the page
function restartGame(){
    mainMenu.hidden = false;
    gameUI.hidden = true;
    gamePaused = true;
    gameTime = 0.0;
    background.src = "textures/MainMenu.png";
    battery = 100.0;
    frontDoorOpen = true;
    backDoorOpen = true;
    doorOpen = true;
    windowOpen = true;
    refillBatteries.hidden = true;
    flashlight.hidden = true;
    blackout = false;
    jumpscaring = false;
    place = "Room";
    intruder.place = "Outside";
    intruder.stunned = true;
    document.getElementById("jumpscare").hidden = true;
    leftArrow.hidden = false;
    rightArrow.hidden = false;
    upArrow.hidden = true;
    downArrow.hidden = true;
    lastTime = 0.0;
};