document.addEventListener("DOMContentLoaded", () => { //DOMContentLoaded wartet bis HTML syncrhonisiert ist und nicht ob Elemente geladet sind
    const introSection = document.querySelector(".intro");
    const angryFrames = document.querySelectorAll(".angry");
    const totalFrames = angryFrames.length; //alle bilder sind unter angry, is einfacher unbd zu spät gemerkt um es zu ändern

    const infoBoxes = document.querySelectorAll(".info-box");
    const boxRanges = [
        [6, 17],    // angry1–22 (Index 0–21) -> STOP
        [27, 38],   // annoyed23–44 (Index 22–43) -> HALT
        [49, 59],   // bluey45–65 (Index 44–64) -> YOU MAKE ME NERVOUS
        [70, 79],   // happy66–85 (Index 65–84) -> DO YOU WANT TO KNOW ME?
        [90, 99],   // lovey86–105 (Index 85–104) -> YOU'RE LOVELY
        [109, 117]  // neutral106–126 (Index 105–125) -> I FEEL WHOLE
    ];

    function updateAnimationOnScroll() {

        const rect = introSection.getBoundingClientRect(); //damit das intro auch am anfang anfängt mit pixel
        
        const scrolledPixels = -rect.top; //wenn rect.top negativ ist, hat die animaton angefangen und es wurde in intro reigescrolled

        const maxScrollPixels = introSection.offsetHeight - window.innerHeight; //Gesamthöhe - Bildschirmhöhe

        if (scrolledPixels >= 0 && scrolledPixels <= maxScrollPixels) { //guckt ob noch gezählt werden muss; inwiefern die animierten frames nötig sind
            
            const pixelsPerFrame = maxScrollPixels / totalFrames; // wieviel pixel pro bild
            
            let currentIndex = Math.floor(scrolledPixels / pixelsPerFrame);

            if (currentIndex >= totalFrames) {
                currentIndex = totalFrames - 1; //damit es nicht unendlich scrolled
            }

            angryFrames.forEach((frame, index) => {

                if (index === currentIndex) {
                    frame.classList.add("active");

                } else {
                    frame.classList.remove("active");
                }
            });

            infoBoxes.forEach((box, index) => { //Infobox bleibt in der Mitte des jeweiligen Abschnittes stehen
                const [start, end] = boxRanges[index];
                if (currentIndex >= start && currentIndex <= end) {
                    box.classList.add("active");
                } else {
                    box.classList.remove("active");
                }
            });
        } else {
            infoBoxes.forEach((box) => box.classList.remove("active")); //boxen werden außerhalb von intro ausgelendet
        }
    }

    // NEU: Wörter in <span> verpacken (behält alle <br>-Tags bei)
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

    const beforeIntro = document.querySelector(".before-intro"); //Before Intro animation ohne scrollen
    if (beforeIntro) {
        wrapWords(beforeIntro);
        beforeIntro.querySelectorAll(".word").forEach((word, i) => {
            word.style.setProperty("--i", i);
        });
    }

    const scrollTextSections = document.querySelectorAll( //welche divs gescrolled eingeblendet werden sollen
        ".h1waversphere, .after-intro, .about-project, .installation, .wip"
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