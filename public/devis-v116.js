(function () {
    const form = document.getElementById("quote-form");
    const service = document.getElementById("service");
    const value = new URLSearchParams(location.search).get("service");

    if (["starter","business","ai"].includes(value)) {
        service.value = value;
    }

    const local = location.protocol === "file:" ||
        ["localhost","127.0.0.1"].includes(location.hostname);

    if (local) {
        const status = document.getElementById("status");

        status.textContent =
            "Mode test local : aucun message ne sera envoye.";

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            status.textContent =
                "TEST OK - Formulaire valide. Aucune donnee envoyee.";
        });
    }
})();