"use strict";

const $ = id => document.getElementById(id);
const KEY = "nawfix_online_beta_memory";
const MAX_AGE = 7 * 24 * 60 * 60 * 1000;

let messages = [];
let controller = null;
let busy = false;

function status(text) {
    $("status").textContent = text;
}

function save() {
    try {
        if (!$("memory").checked) {
            localStorage.removeItem(KEY);
            return;
        }

        localStorage.setItem(KEY,JSON.stringify({
            expires:Date.now()+MAX_AGE,
            messages:messages.slice(-40)
        }));
    } catch {
        status("Stockage local indisponible.");
    }
}

function restore() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));

        if (saved && saved.expires > Date.now() &&
            Array.isArray(saved.messages)) {

            messages = saved.messages.filter(m =>
                m &&
                ["user","assistant"].includes(m.role) &&
                typeof m.content === "string"
            ).slice(-40);

            $("memory").checked = true;

        } else {
            localStorage.removeItem(KEY);
        }
    } catch {
        status("Historique indisponible.");
    }
}

function render() {

    const chat = $("chat");
    chat.replaceChildren();

    if (!messages.length) {
        const welcome = document.createElement("p");
        welcome.textContent =
            "Bonjour ! Je suis NAWFIX AI V9. Comment puis-je vous aider ?";
        chat.append(welcome);
    }

    for (const msg of messages) {

        const box = document.createElement("div");
        box.className = "message "+msg.role;
        box.dir = "auto";

        const content = document.createElement("div");
        content.textContent = msg.content;
        box.append(content);

        if (msg.role === "assistant") {

            const copy = document.createElement("button");
            copy.type = "button";
            copy.textContent = "Copier";

            copy.onclick = async () => {
                try {
                    await navigator.clipboard.writeText(msg.content);
                    copy.textContent = "Copie !";
                } catch {
                    status("Selectionnez le texte pour le copier.");
                }
            };

            box.append(copy);
        }

        chat.append(box);
    }

    chat.scrollTop = chat.scrollHeight;
}

function setBusy(value) {
    busy = value;
    $("send").disabled = value;
    $("clear").disabled = value;
    $("mode").disabled = value;
    $("stop").disabled = !value;
}

$("memory").addEventListener("change",save);

$("clear").onclick = () => {

    if (busy) return;

    if (!confirm("Effacer la conversation et sa memoire locale ?")) {
        return;
    }

    messages = [];
    $("memory").checked = false;
    save();
    render();
    status("Nouvelle discussion.");
};

$("export").onclick = () => {

    const text = messages.map(m =>
        `${m.role.toUpperCase()}: ${m.content}`
    ).join("\n\n");

    const blob = new Blob([text],{
        type:"text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "nawfix-conversation.txt";
    link.click();

    setTimeout(()=>URL.revokeObjectURL(url),1000);
};

$("stop").onclick = () => {
    controller?.abort();
};

$("form").addEventListener("submit",async event => {

    event.preventDefault();

    const question = $("question").value.trim();

    if (!question || busy) return;

    const history = messages.slice(-12);

    messages.push({role:"user",content:question});
    $("question").value = "";

    render();
    save();
    setBusy(true);

    controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),310000);

    status("NAWFIX AI reflechit...");

    try {
        const response = await fetch("/api/chat",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            signal:controller.signal,
            body:JSON.stringify({
                question,
                history,
                mode:$("mode").value, stream:false
            })
        });

        const data = await response.json();

        if (!response.ok || typeof data.reply !== "string") {
            throw new Error(data.error || "Erreur IA");
        }

        messages.push({
            role:"assistant",
            content:data.reply
        });

        messages = messages.slice(-40);

        status("NAWFIX Online - Disponible");

    } catch (error) {

        status(error.name === "AbortError"
            ? "Requete arretee."
            : error.message);

        if (!$("question").value) {
            $("question").value = question;
        }

        if (messages.at(-1)?.role === "user") {
            messages.pop();
        }

    } finally {

        clearTimeout(timer);
        controller = null;

        save();
        render();
        setBusy(false);
        $("question").focus();
    }
});

restore();
render();

status("NAWFIX Online Beta");

