const video = document.getElementById("webcam");
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// elemen untuk update persentase
const class0 = document.getElementById("class0");
const class1 = document.getElementById("class1");
const class2 = document.getElementById("class2");

// beep sederhana
function beep(frequency, duration) {
    const ctxAudio = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctxAudio.createOscillator();
    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequency, ctxAudio.currentTime);
    oscillator.connect(ctxAudio.destination);
    oscillator.start();
    oscillator.stop(ctxAudio.currentTime + duration/1000);
}

// akses webcam
navigator.mediaDevices.getUserMedia({video:true})
.then(stream => {
    video.srcObject = stream;
});

// auto-download
function downloadImage(dataURL, filename) {
    const a = document.createElement("a");
    a.href = dataURL;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// interval capture tiap 2 detik
setInterval(() => {
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    const dataURL = canvas.toDataURL("image/png");

    fetch("/predict", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({image: dataURL})
    })
    .then(res => res.json())
    .then(data => {
        console.log(data);

        // update persentase realtime
        class0.innerText = Math.round(data.probabilities[0]*100) + "%";
        class1.innerText = Math.round(data.probabilities[1]*100) + "%";
        class2.innerText = Math.round(data.probabilities[2]*100) + "%";

        // auto-download + beep
        if(data.alert === "Common_Rust_Corn_Leaves") {
            beep(1000, 150);
            const filename = `Common_Rust_${Math.floor(data.probabilities[0]*100)}.png`;
            downloadImage(dataURL, filename);
        }
        if(data.alert === "Gray_Leaf_Spot_Corn_Leaves") {
            beep(600, 150);
            const filename = `Gray_Leaf_Spot_${Math.floor(data.probabilities[1]*100)}.png`;
            downloadImage(dataURL, filename);
        }
    });
}, 2000);
