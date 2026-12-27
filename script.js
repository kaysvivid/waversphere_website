const btn = document.getElementById("music-btn");
const audio = document.getElementById("bg-music");

function updateMusicButton() {
    btn.textContent = audio.paused ? '▷' : '❚❚'; //damit wir es nicht unten tausendmal erwähnen müssen
}

btn.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
            } else {
                audio.pause();
            }
            updateMusicButton();
        });

        // Versucht es sofort zu starten
        window.addEventListener('load', () => {
            audio.play().then(updateMusicButton).catch(() => {
                // wenn browser naughty war wird es durch klick ausgelöst
                document.addEventListener('click', function startOnFirstClick(e) {
                    if (e.target !== btn) {
                        audio.play().then(updateMusicButton);
                    }
                }, { once: true });
            });
        });

document.addEventListener("DOMContentLoaded", () => { //DOMContentLoaded wartet bis HTML syncrhonisiert ist und nicht ob Elemente geladet sind
    const introSection = document.querySelector(".intro");
    const canvas = document.getElementById("waversphere-canvas"); 
    const context = canvas.getContext("2d");
    const infoBoxes = document.querySelectorAll(".info-box");
    const boxRanges = [
        [0.03, 0.12], //abstand wo die infoboxen auftauchen
        [0.16, 0.24], 
        [0.28, 0.34], 
        [0.38, 0.44], 
        [0.48, 0.55], 
        [0.60, 0.69],
        [0.75, 0.82],
        [0.87, 1.00] 
    ];

//alles hier runter ist damit die Bildersequenz so gut wie geht funktioniert

const frameCount = 477;
const currentFrame = index => `pic/TDMovieOut.0.${index}.png`;
const images = [];
let currentFrameIndex = 0;

for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
}

const endSection = document.querySelector(".end");
const endCanvas = document.getElementById("end-canvas");
const endContext = endCanvas.getContext("2d");

const endStartFrame = 0;
const endEndFrame = 61;
let currentEndFrameIndex = endStartFrame;

function renderImage( targetCanvas, targetContext, index) {

    const img = images[index];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const canvasRatio = targetCanvas.width / targetCanvas.height;
    const imgRatio = img.naturalWidth / img.naturalHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        drawWidth = targetCanvas.width;
        drawHeight = targetCanvas.width / imgRatio;
        offsetX = 0;
        offsetY = (targetCanvas.height - drawHeight) / 2;
    }
    else {
        drawHeight = targetCanvas.height;
        drawWidth = targetCanvas.height * imgRatio;
        offsetX = (targetCanvas.width - drawWidth) / 2;
        offsetY = 0;
    }

    targetContext.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    targetContext.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    renderImage(canvas, context, currentFrameIndex);

    endCanvas.width = window.innerWidth;
    endCanvas.height = window.innerHeight;
    renderImage(endCanvas, endContext, currentEndFrameIndex);
}

images[0].onload = () => {
    resizeCanvas();
};

window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function updateAnimationOnScroll() {
    const rect = introSection.getBoundingClientRect();
    const scrolledPixels = -rect.top;
    const maxScrollPixels = introSection.offsetHeight - window.innerHeight;

        if (scrolledPixels >= 0 && scrolledPixels <= maxScrollPixels) {
            const progress = maxScrollPixels > 0 ? scrolledPixels / maxScrollPixels : 0;

            const targetIndex = Math.min(
                frameCount - 1,
                Math.floor(progress * frameCount)
            );

            if (targetIndex !== currentFrameIndex) {
                currentFrameIndex = targetIndex;
                renderImage(canvas, context, currentFrameIndex);
            }

            infoBoxes.forEach((box, index) => {
                const [start, end] = boxRanges[index];
                box.classList.toggle("active", progress >= start && progress <= end)
            });
        } 
        
        else {
            const targetIndex = scrolledPixels < 0 ? 0 : frameCount - 1;
                if (targetIndex !== currentFrameIndex) {
                    currentFrameIndex = targetIndex;
                    renderImage(canvas, context, currentFrameIndex);
                }
                infoBoxes.forEach((box) => box.classList.remove("active"));
        }
}

function updateEndAnimationOnScroll() {
    const rect = endSection.getBoundingClientRect();
    const scrolledPixels = -rect.top;
    const maxScrollPixels = endSection.offsetHeight - window.innerHeight;
    const totalEndFrames = endEndFrame - endStartFrame + 1;

    if (scrolledPixels >= 0 && scrolledPixels <= maxScrollPixels) {
        const progress = maxScrollPixels > 0 ? scrolledPixels / maxScrollPixels : 0;
        const targetIndex = Math.min(
            endEndFrame,
            endStartFrame + Math.floor(progress * totalEndFrames)
        );

        if (targetIndex !== currentEndFrameIndex) {
            currentEndFrameIndex = targetIndex;
            renderImage(endCanvas, endContext, currentEndFrameIndex);
        }
    }
}

//ende der Bildersequenz

    function wrapWords(element) {
        Array.from(element.childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const parts = node.textContent.split(/(\s+)/);
                const fragment = document.createDocumentFragment();
                parts.forEach((part) => {
                    if (part.trim().length > 0) {
                        const span = document.createElement("span");
                        span.className = "word";
                        span.textContent = part;
                        fragment.appendChild(span);
                    } else if (part.length > 0) {
                        fragment.appendChild(document.createTextNode(part));
                    }
                });
                node.replaceWith(fragment);
            } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName !== "BR") {
                wrapWords(node);
            }
        });
    }

    const beforeIntro = document.querySelector(".before-intro");
    if (beforeIntro) {
        wrapWords(beforeIntro);
        beforeIntro.querySelectorAll(".word").forEach((word, i) => {
            word.style.setProperty("--i", i);
        });
    }

    const scrollTextSections = document.querySelectorAll(
        ".h1waversphere, .after-intro, .text-section:not(.end)"
    );
    scrollTextSections.forEach(wrapWords);

    const endsection = document.querySelector(".end");
    if (endsection) wrapWords(endsection);

    function updateTextReveal() {
       const triggerStart = window.innerHeight * 0.9; // Startet, sobald Abschnitt unten ins Bild kommt
        

        scrollTextSections.forEach((section) => {
            const rect = section.getBoundingClientRect();
            const scrollDistance = rect.height * 0.8 + window.innerHeight * 0.4;
            const progress = Math.min(1, Math.max(0, (triggerStart - rect.top) / scrollDistance));
            const words = section.querySelectorAll(".word");
            const visibleCount = progress * words.length;

            words.forEach((word, i) => {
                word.classList.toggle("show", i < visibleCount);
            });
        });

        if (endsection && endsection.getBoundingClientRect().top < triggerStart) {
            endsection.querySelectorAll(".word").forEach((word, i) => {
                word.style.transitionDelay = `${i * 0.08}s`;
                word.classList.add("show");
            })
        }
    }

    window.addEventListener("scroll", () => {
        window.requestAnimationFrame(() => { //durch requestAnimationsframe kommen 60fps apparently
            updateAnimationOnScroll();
            updateEndAnimationOnScroll();
            updateTextReveal();
        });
    });

    updateAnimationOnScroll();
    updateTextReveal();
});
