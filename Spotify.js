console.log("Let add some Java Script")
let currentSong = new Audio();
let songs;
let currfolder;

//Java Script function for 00:00 format 
function formatTimeFull(totalSeconds) {
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);
    const pad = (num) => String(num).padStart(2, '0');

    return `${pad(minutes)}:${pad(seconds)}`;
}



// Updated fetch URL to use relative paths for better compatibility
async function getSongs(folder) {
    currfolder = folder;
    try {
        let response = await fetch(`${folder}/`); // Use relative path
        if (!response.ok) {
            throw new Error(`Failed to fetch songs from folder: ${folder} (Status: ${response.status})`);
        }
        let text = await response.text();
        let div = document.createElement("div");
        div.innerHTML = text;
        let as = div.getElementsByTagName("a");
        songs = [];
        for (let index = 0; index < as.length; index++) {
            const element = as[index];
            if (element.href.endsWith(".mp3")) {
                songs.push(element.href.split(`/${folder}/`)[1]);
            }
        }

        // Show all the songs in the playlist
        let songUL = document.querySelector(".songsList ul");
        songUL.innerHTML = "";
        for (const song of songs) {
            songUL.innerHTML += `<li>
                <img class="invert" src="images/music.svg" alt="">
                <div class="info">
                    <div>${decodeURIComponent(song.replaceAll(".mp3", "").replaceAll("%20", " "))}</div>
                    <div>Artist</div>
                </div>
                <div class="playnow">
                    <span>Play Now</span>
                    <img class="invert" src="images/play.svg" alt="">
                </div>
            </li>`;
        }

        // Attach an event listener to each song
        Array.from(songUL.getElementsByTagName("li")).forEach(e => {
            e.addEventListener("click", () => {
                playMusic(e.querySelector(".info div").innerText.trim() + ".mp3");
            });
        });
    } catch (error) {
        console.error(`Error fetching songs: ${error.message}`);
        alert("Unable to load songs. Please ensure the server is running and accessible.");
    }
    return songs;
}

const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/" + track)
    currentSong.src = `/${currfolder}/` + track
    if (!pause) {
        currentSong.play()
        play.src = "images/pause.png"
    }
    document.querySelector(".songinfo").innerHTML = decodeURIComponent(track.replace(".mp3", ""))
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00"
}

async function displayAlbum() {
    let a = await fetch(`http://127.0.0.1:3000/songs/`)
    let response = await a.text();
    let div = document.createElement("div")
    div.innerHTML = response
    let anchors = div.getElementsByTagName("a")
    Array.from(anchors).forEach(e => {
        if (e.href.includes("/songs")) {
            console.log(e.href.split("/").slice(-2)[0])
        }
    })
}
//Load the playlist whenever card is clicked
Array.from(document.getElementsByClassName("card")).forEach(e => {
    e.addEventListener("click", async item => {
        try {
            const folder = `songs/${item.currentTarget.dataset.folder}`;
            console.log(`Loading songs from folder: ${folder}`);
            songs = await getSongs(folder);

            if (songs && songs.length > 0) {
                // Play the first song of the playlist
                playMusic(songs[0]);
            } else {
                console.warn("No songs found in the selected folder.");
                alert("No songs available in this playlist.");
            }
        } catch (error) {
            console.error(`Error loading songs: ${error.message}`);
        }
    });
})

async function main() {
    //Get the list of all the songs
    await getSongs("songs")
    playMusic(songs[0], true)


    //Display all the albums on the page
    displayAlbum()


    //add event listener for play previous next button
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "images/pause.png"
        }
        else {
            currentSong.pause()
            play.src = "images/play button.png"
        }
    })

    //listener for timeUpdate event
    currentSong.addEventListener("timeupdate", () => {
        console.log(currentSong.currentTime, currentSong.duration)
        document.querySelector(".songtime").innerHTML = `${formatTimeFull(currentSong.currentTime)} / ${formatTimeFull(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    //add event listner to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100;
    })

    //add event listener to hamburger 
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
    })

    //add event listener to close hamburger
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-100%"
    })

    //Add an event listener to previous
    previous.addEventListener("click", () => {
        // console.log("Previous clicked")
        console.log(currentSong)
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if ((index - 1) >= 0) {
            playMusic(songs[index - 1])
        }
    })

    //Add event listener to next
    next.addEventListener("click", () => {
        // console.log("next clicked")
        let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
    })


    //Add an event listener to volume
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        // console.log("setting volume to", e.target.value, "/100")
        currentSong.volume = parseInt(e.target.value) / 100;
    })



    //Add event listener to mute button
    document.querySelector(".volume>img").addEventListener("click", e => {
        // console.log(e.target)
        // console.log("changing",e.target.src)
        if (e.target.src.includes("volume.png")) {
            e.target.src = e.target.src.replace("volume.png", "mute.png")
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }
        else {
            e.target.src = e.target.src.replace("mute.png", "volume.png")
            currentSong.volume = .10;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }
    })
}

main()