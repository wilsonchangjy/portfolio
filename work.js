// Initialise
initialiseFilters();
initialiseWorkClips();

// Functions
function initialiseFilters() {
    const filters = document.getElementById("filters");
    if (!filters) return;

    const cards = document.querySelectorAll("#work .card");
    filters.addEventListener("click", function (e) {
        const selected = e.target.closest(".filter");
        if (!selected || selected.classList.contains("active")) return;

        const filter = selected.dataset.filter;
        filters.querySelectorAll(".filter").forEach(f => f.classList.remove("active"));
        selected.classList.add("active");

        filterCards(cards, filter);
    });
}

// Visible cards fade out, then the matching set rises in one after another. A click mid-animation
// starts over from wherever the cards are, so rapid clicks never leave a card half-faded.
let filterRun = 0;

function filterCards(cards, filter) {
    const run = ++filterRun;
    const leaving = [...cards].filter(card => !card.classList.contains("hide"));

    cards.forEach(card => card.classList.remove("fade-out", "rise-in"));

    const showMatching = () => {
        if (run !== filterRun) return;

        let i = 0;
        cards.forEach(card => {
            card.classList.remove("fade-out");
            card.classList.toggle("hide", filter !== "all" && card.dataset.category !== filter);
            if (card.classList.contains("hide")) return;

            card.style.setProperty("--i", i++);
            card.classList.add("rise-in");
            onAnimationEnd(card, "rise-in", () => card.classList.remove("rise-in"));
        });
    };

    if (!leaving.length) return showMatching();

    void leaving[0].offsetWidth; // restart the animation if this card was already mid-fade
    leaving.forEach(card => card.classList.add("fade-out"));
    onAnimationEnd(leaving[0], "fade-out", showMatching);
}

// Every card's fade-out ends in the same frame, so their animationend events arrive back to back.
// Matching on the animation's name (and on the card itself, not a child) stops a card's own late
// fade-out event from being mistaken for the end of the rise-in that has just replaced it.
function onAnimationEnd(card, name, callback) {
    card.addEventListener("animationend", function handler(e) {
        if (e.target !== card || e.animationName !== name) return;
        card.removeEventListener("animationend", handler);
        callback();
    });
}

function initialiseWorkClips() {
    const cards = document.querySelectorAll("#work .card[data-video]");
    if (!cards.length) return;

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        cards.forEach(card => {
            card.addEventListener("mouseenter", () => playWorkClip(card));
            card.addEventListener("mouseleave", () => stopWorkClip(card));
        });
        return;
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const card = entry.target.closest(".card");
            if (entry.isIntersecting) playWorkClip(card); else stopWorkClip(card);
        });
    }, { rootMargin: "-40% 0px -40% 0px" }); // observation band = middle 20% of the viewport

    cards.forEach(card => observer.observe(card.querySelector(".thumbnail")));
}

function playWorkClip(card) {
    const video = card.querySelector("video");
    if (!video) return;
    if (!video.src) video.src = `/resources/videos/${card.dataset.video}.mp4`;

    video.play().then(() => { if (!video.paused) video.classList.add("active"); }).catch(() => {});
}

function stopWorkClip(card) {
    const video = card.querySelector("video");
    if (!video) return;

    video.classList.remove("active");
    video.pause();
    video.currentTime = 0;
}
