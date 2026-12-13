(function () {
    function installStudio() {
        if (document.querySelector(".nw-studio-panel")) return;

        const h1 = document.querySelector("h1");
        if (!h1) return;

        const hero = h1.closest(".hero, #home, section");
        if (!hero) {
            console.warn("NAWFIX: hero section not found");
            return;
        }

        hero.classList.add("nw-studio-hero");

        const panel = document.createElement("div");
        panel.className = "nw-studio-panel";
        panel.setAttribute("aria-hidden", "true");

        panel.innerHTML = `
            <div class="nw-studio-head">
                <b>NAWFIX STUDIO</b>
                <span>V11.2</span>
            </div>

            <div class="nw-studio-orbit">
                <div class="nw-studio-core">N</div>
            </div>

            <div class="nw-studio-item">
                <i></i> WEB DEVELOPMENT
            </div>

            <div class="nw-studio-item">
                <i></i> AI AUTOMATION
            </div>

            <div class="nw-studio-item">
                <i></i> E-COMMERCE
            </div>
        `;

        hero.appendChild(panel);
        console.log("NAWFIX V11.2 Studio ready");
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded", installStudio
        );
    } else {
        installStudio();
    }
})();