function showTipDealer(id) {
    if (isEnableEffectTip > 0) {
        addEffectTipBuble(id);
    }
}

// Handle event from Cocos in Web
window.addEventListener("message", function (e) {
    if (e && e.data) {
        if (e.data.type === "showDealerName") {
            showDealerName(e.data.data);
        } else if (e.data.type === "showTipDealer") {
            showTipDealer(e.data.data);
        } else if (e.data.type === "updateNumberUser") {
            updateNumberUser(e.data.data);
        }
    }
});

function sendMessage(message) {
    if (window.isNative) {
        //android or ios
        document.location = "Abc123://" + JSON.stringify(message);
    } else {
        // browser, send a message to cocos
        window.parent.postMessage(message, "*");
    }
}

tipContainer.addEventListener("click", () => {
    sendMessage({ type: "onClickVideo", data: {} });
});

var videoLoaded = false;

function onVolumeChange() {
    if (video.muted || video.volume === 0) {
        soundOn.style.display = "none";
        soundOff.style.display = "block";
        muted = true;
    } else {
        soundOff.style.display = "none";
        soundOn.style.display = "block";
        muted = false;
    }
    sendMessage({ type: "onVolumeChange", data: { muted: muted, url: window.location.href } });
    //console.log("millicast - onVolumeChange" + (muted ? "off" : "on"));
}

var soundOff = document.getElementById("soundoff");
soundOff.addEventListener("click", () => {
    if (isShowSound === "false") {
        return;
    }
    video.muted = false;
    onVolumeChange();
    //console.log("millicast - soundOff");
});

var soundOn = document.getElementById("soundon");
soundOn.addEventListener("click", () => {
    if (isShowSound === "false") {
        return;
    }
    video.muted = true;
    onVolumeChange();
    //console.log("millicast - soundOn");
});

if (isShowSound === "false") {
    soundOn.style.display = "none";
    soundOff.style.display = "none";
}

// Get media element
let video = document.getElementById("my-video");
const poster = document.getElementById("videoPoster");
if (urlBgLoading) poster.src = urlBgLoading;

// 👉 hiện poster khi đang load/buffer
function showPoster() {
    poster.style.display = "block";
    sendMessage({ type: "showPoster", data: { message: "show", url: window.location.href } });
}

// 👉 ẩn poster khi đã play được
function hidePoster() {
    poster.style.display = "none";
    sendMessage({ type: "hidePoster", data: { message: "show", url: window.location.href } });
}

// video bắt đầu load
video.addEventListener("loadstart", showPoster);

// đang buffer (iOS rất hay bắn event này)
video.addEventListener("waiting", showPoster);
video.addEventListener("stalled", showPoster);

// play OK
video.addEventListener("playing", hidePoster);
video.addEventListener("play", hidePoster);

// có frame đầu tiên
video.addEventListener("loadeddata", hidePoster);

// pause thì tuỳ bạn muốn hiện lại không
video.addEventListener("pause", showPoster);

video.controls = isShowControls;
video.addEventListener("canplay", function () {
    setTimeout(() => {
        // have sound
        const params = new URL(window.location.href).searchParams;
        let enableSound = params.get("enableSound");

        if (enableSound) {
            //console.warn("🛑 Video was muted!");
            soundOff.click();
        } else {
            //console.warn("🛑 Video was unmuted!");
            soundOn.click();
        }

        if (video.paused) {
            //console.warn("🛑 Video was paused after unmute attempt!");
            video.muted = true;
            video.play();
            onVolumeChange();
            sendMessage({ type: "videoPaused", data: { message: "paused", url: window.location.href } });
            hidePoster();
            videoLoaded = true;
        } else {
            //console.warn("🛑 Video was playing after unmute attempt!");
            sendMessage({ type: "videoPaused", data: { message: "playing", url: window.location.href } });
            hidePoster();
            videoLoaded = true;
        }
    }, 100);
});
const videoContainer = document.querySelector(".video-container");

function isIOSWebView() {
    const regex = /webOS|iPhone|iPad|iPod/i;
    return regex.test(navigator.userAgent);
}
if (isIOSWebView()) {
    videoContainer.style.width = "calc(100vw + 2px)"; // cheat ios webview
}

function verifyToken() {
    var xhttp = new XMLHttpRequest();
    xhttp.onreadystatechange = function () {
        if (this.readyState == 4 && this.status == 200) {
            let result = JSON.parse(this.response);
            loadStream(result.token);
        }
    };
    xhttp.onerror = function () {
        setTimeout(function () {
            retryVerifyToken();
        }, 500);
    };
    xhttp.ontimeout = function () {
        setTimeout(function () {
            retryVerifyToken();
        }, 500);
    };
    xhttp.open("POST", authLive, true);
    xhttp.setRequestHeader("Content-type", "application/json");
    xhttp.send(JSON.stringify({ site: siteKey, token: token, gameCode: gameCode }));
}

document.addEventListener("DOMContentLoaded", function () {
    verifyToken();
});

function retryVerifyToken() {
    countRetry++;
    if (countRetry <= maxRetry) {
        verifyToken();
    }
}

async function loadStream(streamToken) {
    // Define callback for generate new token
    const tokenGenerator = () =>
        millicast.Director.getSubscriber({
            streamName: yourStreamName,
            streamAccountId: yourStreamAccountId,
            subscriberToken: streamToken,
        });

    // Create a new instance
    const millicastView = new millicast.View(yourStreamName, tokenGenerator);
    millicastView.on("track", (event) => {
        //console.log("millicast - track", event);
        if (event.track.kind === "video" || event.track.kind === "audio") {
            addStream(event.streams[0]);
        }
    });

    millicastView.on("active", () => {
        //console.log('✅ Stream đang hoạt động');
    });

    millicastView.on("inactive", () => {
        //console.log('🛑 Stream đã dừng');
        if (videoLoaded) {
            sendMessage({ type: "videoPaused", data: { message: "paused", url: window.location.href } });
        }
    });

    millicastView.on("viewercount", (event) => {
        //console.log('👥 Viewer count:', event);
    });

    // Start connection to publisher
    try {
        await millicastView.connect();
        setTimeout(() => {
            videoContainer.style.display = "flex";
            video.play();
            //console.log('millicast - play')
        }, 150);
    } catch (e) {
        //console.log('millicast - Connection failed, handle error', e)
        sendMessage({ type: "millicast", data: { message: "failed", url: window.location.href } });
    }

    const addStream = (stream) => {
        //console.log("millicast - addStream");
        video.id = stream.id;

        //If we already had a a stream
        if (video.srcObject) {
            //console.log("millicast - video has source");
            //Create temporal video element and switch streams when we have valid data
            const tmp = video.cloneNode(true);
            //Override the muted attribute with current muted state
            tmp.muted = true; //video.muted;
            //Set same volume
            tmp.volume = video.volume;
            //Set new stream
            tmp.srcObject = stream;
            //Replicate playback state
            if (video.playing) {
                try {
                    tmp.play();
                } catch (e) {}
            } else if (video.paused) {
                try {
                    tmp.paused();
                } catch (e) {}
            }
            //window.parent.postMessage({ type: 'videoPaused', data: { message: 'paused' } }, '*');
            //Replace the video when media has started playing
            tmp.addEventListener("loadedmetadata", (event) => {
                video.parentNode.replaceChild(tmp, video);
                //Pause previous video to avoid duplicated audio until the old PC is closed
                try {
                    video.pause();
                } catch (e) {}
                //If it was in full screen
                if (document.fullscreenElement == video) {
                    try {
                        document.exitFullscreen();
                        tmp.requestFullscreen();
                    } catch (e) {}
                }
                //If it was in picture in picture mode
                if (document.pictureInPictureElement == video) {
                    try {
                        document.exitPictureInPicture();
                        tmp.requestPictureInPicture();
                    } catch (e) {}
                }
                //Replace js objects too
                video = tmp;
            });
        } else {
            //console.log("millicast - video don't have source");
            video.srcObject = stream;
        }
    };
}

function isAndroidWebView() {
    return /Android/i.test(navigator.userAgent);
}

if (isAndroidWebView()) {
    let wasPlaying = false;
    document.addEventListener("visibilitychange", function () {
        const videos = document.querySelectorAll("video, audio");

        if (document.hidden) {
            //console.log("millicast - pause");
            videos.forEach((media) => {
                if (!media.paused) {
                    wasPlaying = true;
                    media.muted = true; // Ensure muted state
                }
            });
        } else {
            if (wasPlaying) {
                //console.log("millicast - play");
                videos.forEach((media) => {
                    media.muted = muted; // Unmute when coming back
                    // media.play().catch(e => {
                    //   //console.warn('Play failed:', e);
                    // });
                });
                wasPlaying = false;
            }
        }
    });
}
