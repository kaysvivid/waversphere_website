document.addEventListener("DOMContentLoaded", () => { //DOMContentLoaded wartet bis HTML syncrhonisiert ist und nicht ob Elemente geladet sind
    const introSection = document.querySelector(".intro");
    const angryFrames = document.querySelectorAll(".angry");
    const totalFrames = angryFrames.length; //alle bilder sind unter angry, is einfacher unbd zu spät gemerkt um es zu ändern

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
        }
    }

    window.addEventListener("scroll", () => {
    window.requestAnimationFrame(updateAnimationOnScroll); //durch requestAnimationsframe kommen 60fps apparently
    });

    updateAnimationOnScroll();
});
