const translations = {
    fr: {
        logo: "",
        nav: ["Accueil", "Services", "À propos", "Contact"],
        start: "Démarrer un projet ↗",
        tag: "✦ NAWFIX Digital & AI Agency · MAROC",
        hero: "Nous créons des<br><span>expériences digitales.</span>",
        intro: "Nous aidons les entreprises à se développer grâce à des sites web performants, à l'automatisation intelligente et aux solutions digitales.",
        primary: "Démarrer votre projet ↗",
        explore: "Découvrir nos services",
        note: "Disponible pour vos projets partout au Maroc",
        what: "NOS SERVICES",
        heading: "Solutions digitales.<br><span>Résultats concrets.</span>",
        services: [
            ["01 / WEB", "Création de sites web", "Des sites modernes et adaptés à tous les écrans."],
            ["02 / E-COMMERCE", "Boutiques en ligne", "Des expériences e-commerce pour développer vos ventes."],
            ["03 / IA", "Automatisation IA", "Des automatisations intelligentes pour gagner du temps."],
            ["04 / BRANDING", "Identité visuelle", "Une identité distinctive pour votre marque."],
            ["05 / MARKETING", "Marketing digital", "Des stratégies créatives pour toucher votre audience."]
        ],
        approach: "NOTRE APPROCHE",
        about: "Votre vision.<br><span>Notre expertise digitale.</span>",
        aboutText: "Nous combinons créativité, technologie et intelligence artificielle pour faire avancer les entreprises.",
        together: "TRAVAILLONS ENSEMBLE",
        contact: "Prêt à créer<br><span>quelque chose de grand ?</span>",
        contactButton: "Contacter notre agence ↗",
        footer: "© 2026 Digital Agency. Tous droits réservés.",
        country: "Maroc · Innovation digitale"
    },

    en: {
        logo: "DIGITAL",
        nav: ["Home", "Services", "About", "Contact"],
        start: "Start a project ↗",
        tag: "✦ DIGITAL INNOVATION AGENCY · MOROCCO",
        hero: "We Build<br><span>Digital Experiences.</span>",
        intro: "We help businesses grow through powerful websites, intelligent AI automation and creative digital solutions.",
        primary: "Start Your Project ↗",
        explore: "Explore Services",
        note: "Available for projects across Morocco",
        what: "WHAT WE DO",
        heading: "Digital solutions.<br><span>Real results.</span>",
        services: [
            ["01 / WEB", "Website Development", "Modern, responsive websites designed to grow your business."],
            ["02 / E-COMMERCE", "Online Stores", "Powerful e-commerce experiences that turn visitors into customers."],
            ["03 / AI", "AI Automation", "Smart automation to save time and simplify daily operations."],
            ["04 / BRANDING", "Brand Identity", "Distinctive visual identities that make your brand stand out."],
            ["05 / MARKETING", "Digital Marketing", "Creative digital strategies to connect with your audience."]
        ],
        approach: "OUR APPROACH",
        about: "Your vision.<br><span>Our digital expertise.</span>",
        aboutText: "We combine creativity, technology and artificial intelligence to help businesses move forward.",
        together: "LET'S WORK TOGETHER",
        contact: "Ready to build<br><span>something great?</span>",
        contactButton: "Contact Our Agency ↗",
        footer: "© 2026 Digital Agency. All rights reserved.",
        country: "Morocco · Digital Innovation"
    },

    ar: {
        logo: "ديجيتال",
        nav: ["الرئيسية", "خدماتنا", "من نحن", "اتصل بنا"],
        start: "ابدأ مشروعك ↗",
        tag: "✦ وكالة الابتكار الرقمي · المغرب",
        hero: "نصنع<br><span>تجارب رقمية مميزة.</span>",
        intro: "نساعد الشركات على النمو من خلال المواقع الإلكترونية، وحلول الذكاء الاصطناعي، والخدمات الرقمية المبتكرة.",
        primary: "ابدأ مشروعك ↗",
        explore: "اكتشف خدماتنا",
        note: "متاحون لإنجاز مشاريعكم في جميع أنحاء المغرب",
        what: "ماذا نقدم؟",
        heading: "حلول رقمية.<br><span>نتائج حقيقية.</span>",
        services: [
            ["01 / WEB", "إنشاء المواقع الإلكترونية", "مواقع عصرية ومتجاوبة تساعد على تطوير أعمالك."],
            ["02 / E-COMMERCE", "المتاجر الإلكترونية", "حلول تجارة إلكترونية لتوسيع مبيعاتك."],
            ["03 / AI", "أتمتة الذكاء الاصطناعي", "حلول ذكية توفر الوقت وتسهل العمل اليومي."],
            ["04 / BRANDING", "الهوية البصرية", "هوية مميزة تمنح علامتك التجارية حضوراً قوياً."],
            ["05 / MARKETING", "التسويق الرقمي", "استراتيجيات إبداعية للوصول إلى جمهورك."]
        ],
        approach: "طريقتنا في العمل",
        about: "رؤيتك.<br><span>خبرتنا الرقمية.</span>",
        aboutText: "نجمع بين الإبداع والتكنولوجيا والذكاء الاصطناعي لمساعدة الشركات على التطور.",
        together: "لنعمل معاً",
        contact: "هل أنت مستعد لبناء<br><span>شيء مميز؟</span>",
        contactButton: "تواصل مع وكالتنا ↗",
        footer: "© 2026 ديجيتال. جميع الحقوق محفوظة.",
        country: "المغرب · الابتكار الرقمي"
    }
};

function changeLanguage(lang) {
    const t = translations[lang];
    if (!t) return;

    const set = (selector, value) => {
        const el = document.querySelector(selector);
        if (el) el.innerHTML = value;
    };

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    set(".logo", t.logo);

    document.querySelectorAll("nav a").forEach((el, i) => {
        if (t.nav[i]) el.textContent = t.nav[i];
    });

    set(".nav-button", t.start);
    set(".tag", t.tag);
    set(".hero h1", t.hero);
    set(".hero-content > p", t.intro);
    set(".primary-button", t.primary);
    set(".secondary-button", t.explore);
    set(".hero-note", '<span class="online-dot"></span>' + t.note);

    const tags = document.querySelectorAll(".section-heading .tag, .about .tag, .contact .tag");
    [t.what, t.approach, t.together].forEach((value, i) => {
        if (tags[i]) tags[i].textContent = value;
    });

    set(".section-heading h2", t.heading);

    document.querySelectorAll(".service-card").forEach((card, i) => {
        if (!t.services[i]) return;
        const [tag, title, description] = t.services[i];
        card.querySelector("span").textContent = tag;
        card.querySelector("h3").textContent = title;
        card.querySelector("p").textContent = description;
    });

    set(".about h2", t.about);
    set(".about p", t.aboutText);
    set(".contact h2", t.contact);
    set(".contact .primary-button", t.contactButton);

    const footer = document.querySelectorAll("footer p");
    if (footer[0]) footer[0].textContent = t.footer;
    if (footer[1]) footer[1].textContent = t.country;

    document.querySelectorAll(".language-switcher button").forEach(button => {
        button.style.opacity = button.textContent.toLowerCase() === lang ? "1" : "0.55";
    });
}

// Default language
changeLanguage("fr");
// NAWFIX AI - Chat connected to local backend
document.addEventListener("DOMContentLoaded", function () {
    const input = document.querySelector(".ai-input input");
    const sendButton = document.querySelector(".ai-input button");
    const aiBox = document.querySelector(".ai-box");

    if (!input || !sendButton || !aiBox) return;
function saveChatMessage(role, text) {
    try {
        const history = JSON.parse(
            localStorage.getItem("nawfix_chat") || "[]"
        );

        history.push({ role, text });

        localStorage.setItem(
            "nawfix_chat",
            JSON.stringify(history)
        );
    } catch (error) {
        console.warn("Chat history error", error);
    }
}try {
    const history = JSON.parse(
        localStorage.getItem("nawfix_chat") || "[]"
    );

    history.forEach(item => {
        const message = document.createElement("div");
        message.className = "ai-message";
        message.textContent = item.text;

        if (item.role === "user") {
            message.style.background = "#4338ca";
            message.style.marginTop = "12px";
        }

        aiBox.insertBefore(
            message,
            aiBox.querySelector(".ai-input")
        );
    });
} catch (error) {
    console.warn("History error", error);
}const clearButton = document.createElement("button");
clearButton.type = "button";
clearButton.textContent = "Clear Chat 🗑️";
clearButton.style.cssText = "background:#374151;color:white;padding:10px 15px;border:0;border-radius:8px;cursor:pointer;margin-bottom:15px;";

aiBox.insertBefore(clearButton, aiBox.querySelector(".ai-input"));

clearButton.addEventListener("click", function () {
    if (sendButton.disabled) return;

    if (confirm("Delete chat history?")) {
        localStorage.removeItem("nawfix_chat");
        location.reload();
    }
});
    async function sendQuestion() {
        const question = input.value.trim();
        if (!question) return;

        const userMessage = document.createElement("div");
        userMessage.className = "ai-message";
        userMessage.textContent = question;
        saveChatMessage("user", question);
        userMessage.style.background = "#4338ca";
        userMessage.style.marginTop = "12px";
        aiBox.insertBefore(userMessage, aiBox.querySelector(".ai-input"));

        input.value = "";
        sendButton.disabled = true;

        const reply = document.createElement("div");
        reply.className = "ai-message";
        reply.textContent = "NAWFIX AI is thinking...";
        aiBox.insertBefore(reply, aiBox.querySelector(".ai-input"));

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ question })
            });

            if (!response.ok) throw new Error("Server error");

            const data = await response.json();
            reply.textContent = data.reply || "No reply received.";
            if (data.reply) saveChatMessage("assistant", data.reply);
        } catch (error) {
            reply.textContent = "Cannot connect to NAWFIX server. Please try again.";
        } finally {
            sendButton.disabled = false;
        }
    }

    sendButton.addEventListener("click", sendQuestion);

    input.addEventListener("keydown", function (event) {
        if (event.key === "Enter") sendQuestion();
    });
});