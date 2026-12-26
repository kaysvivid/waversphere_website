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
    const video = document.querySelector(".scroll-video"); 
    const infoBoxes = document.querySelectorAll(".info-box");
    const boxRanges = [
        [0.03, 0.12], //abstand wo die infoboxen auftauchen
        [0.16, 0.24], 
        [0.30, 0.37], 
        [0.42, 0.48], 
        [0.51, 0.62], 
        [0.65, 0.74],
        [0.79, 0.85],
        [0.89, 1.12] 
    ];

    function updateAnimationOnScroll() {
        const rect = introSection.getBoundingClientRect(); //damit das intro auch am anfang anfängt mit pixel
        
        const scrolledPixels = -rect.top; //wenn rect.top negativ ist, hat die animaton angefangen und es wurde in intro reigescrolled

        const maxScrollPixels = introSection.offsetHeight - window.innerHeight; //Gesamthöhe - Bildschirmhöhe

        if (scrolledPixels >= 0 && scrolledPixels <= maxScrollPixels) { //guckt ob noch gezählt werden muss
            const progress = maxScrollPixels > 0 ? scrolledPixels / maxScrollPixels : 0; // Wert zwischen 0 und 1

            if (video.readyState >= 1 && isFinite(video.duration) && video.duration > 0) {
                const targetTime = progress * video.duration;
                if (Math.abs(video.currentTime - targetTime) > 0.01) {
                    video.currentTime = targetTime;
                }
            }

            infoBoxes.forEach((box, index) => {
                const [start, end] = boxRanges[index];
                box.classList.toggle("active", progress >= start && progress <= end);
            });
        } else {
            if (video.readyState >= 1 && isFinite(video.duration) && video.duration > 0) {
                video.currentTime = scrolledPixels < 0 ? 0 : video.duration;
            }
            infoBoxes.forEach((box) => box.classList.remove("active"));
        }
    }

    video.addEventListener("loadedmetadata", () => {
        video.pause();
        updateAnimationOnScroll();
    });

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
                word.style.transitionDelay = '${i * 0.08}s';
                word.classList.add("show");
            })
        }
    }

    window.addEventListener("scroll", () => {
        window.requestAnimationFrame(() => { //durch requestAnimationsframe kommen 60fps apparently
            updateAnimationOnScroll();
            updateTextReveal();
        });
    });

    updateAnimationOnScroll();
    updateTextReveal();
});
