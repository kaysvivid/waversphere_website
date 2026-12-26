const btn = document.getElementById("music-btn");
const audio = document.getElementById("bg-music");

btn.addEventListener('click', () => {
            if (audio.paused) {
                audio.play();
                btn.textContent = '▷';
            } else {
                audio.pause();
                btn.textContent = '❚❚';
            }
        });

        // Versucht sofort zu starten (klappt, wenn der Browser es erlaubt)
        window.addEventListener('load', () => {
            audio.play().then(() => {
                btn.textContent = '▷';
            }).catch(() => {
                // Browser hat Autoplay blockiert -> startet beim ersten Klick irgendwo auf der Seite
                document.addEventListener('click', function startOnFirstClick(e) {
                    if (e.target !== btn) {
                        audio.play();
                        btn.textContent = '▷';
                    }
                }, { once: true });
            });
        });

document.addEventListener("DOMContentLoaded", () => { //DOMContentLoaded wartet bis HTML syncrhonisiert ist und nicht ob Elemente geladet sind
    const introSection = document.querySelector(".intro");
    const video = document.querySelector(".scroll-video"); 

    
    const infoBoxes = document.querySelectorAll(".info-box");
    const boxRanges = [
        [0.03, 0.12], 
        [0.16, 0.24], 
        [0.30, 0.37], 
        [0.42, 0.48], 
        [0.51, 0.62], 
        [0.65, 0.74],
        [0.79, 0.85],
        [0.89, 1.02] 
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
                if (progress >= start && progress <= end) {
                    box.classList.add("active");
                } else {
                    box.classList.remove("active");
                }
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

    // NEU: diese Bereiche beim Scrollen Wort für Wort einblenden
    const scrollTextSections = document.querySelectorAll(
        ".h1waversphere, .after-intro, .about-project, .infographic, .installation, .wip"
    );
    scrollTextSections.forEach(wrapWords);

    function updateTextReveal() {
        const start = window.innerHeight * 0.85; // Startet, sobald Abschnitt unten ins Bild kommt
        const end = window.innerHeight * 0.15;   // Fertig, bevor der Anfang oben verschwindet

        scrollTextSections.forEach((section) => {
            const rect = section.getBoundingClientRect();
            const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
            const words = section.querySelectorAll(".word");
            const visibleCount = progress * words.length;

            words.forEach((word, i) => {
                if (i < visibleCount) {
                    word.classList.add("show");
                } else {
                    word.classList.remove("show");
                }
            });
        });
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
