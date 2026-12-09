const track = (name, params = {}) => {
    if (typeof window.gtag === "function") {
        window.gtag("event", name, params);
    }
};

document.getElementById("year").textContent = new Date().getFullYear();

const menuToggle = document.getElementById("menuToggle");
const primaryNav = document.getElementById("primaryNav");

const setMenu = (open) => {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    primaryNav.classList.toggle("is-open", open);
};

menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
});

primaryNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 820) setMenu(false);
});

document.querySelectorAll(".nav a, .hero-actions a, .site-footer a").forEach((link) => {
    link.addEventListener("click", () => {
        track("navigation_click", {
            link_text: link.textContent.trim(),
            link_url: link.getAttribute("href"),
        });
    });
});

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );

    revealElements.forEach((element) => observer.observe(element));
} else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
}

const showMoreButton = document.getElementById("showMore");
const extraCards = Array.from(document.querySelectorAll(".card.is-extra"));

showMoreButton.addEventListener("click", () => {
    const shouldShow = extraCards.some((card) => card.hidden);

    extraCards.forEach((card) => {
        card.hidden = !shouldShow;
    });

    showMoreButton.textContent = shouldShow ? "Скрыть" : "Показать ещё";
    track("show_more", { expanded: shouldShow });
});

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const modalPrice = document.getElementById("modalPrice");
const modalImg = document.getElementById("modalImg");
const bookButton = document.getElementById("bookBtn");
const modalClose = modal.querySelector(".modal-close");

let lastFocused = null;
let currentDestination = "";

const openModal = (data) => {
    lastFocused = document.activeElement;
    currentDestination = data.title;
    modalTitle.textContent = data.title;
    modalText.textContent = data.text;
    modalPrice.textContent = data.price;
    modalImg.src = data.img;
    modalImg.alt = data.title;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modalClose.focus();
};

const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocused) lastFocused.focus();
};

document.querySelectorAll(".details-btn").forEach((button) => {
    button.addEventListener("click", () => {
        openModal(button.dataset);
        track("view_destination", {
            destination: button.dataset.title,
            price: button.dataset.price,
        });
    });
});

modal.querySelectorAll("[data-close]").forEach((element) => {
    element.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
    }
});

bookButton.addEventListener("click", () => {
    track("booking_intent", { destination: currentDestination });
    closeModal();
    document.getElementById("contacts").scrollIntoView({ behavior: "smooth" });
    window.setTimeout(() => document.getElementById("email").focus(), 500);
});

const subscribeForm = document.getElementById("subscribeForm");
const formMessage = document.getElementById("formMessage");

subscribeForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const emailInput = document.getElementById("email");
    const destination = document.getElementById("destination").value;
    const email = emailInput.value.trim();
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!isValid) {
        formMessage.textContent = "Проверьте адрес почты — кажется, в нём ошибка.";
        formMessage.classList.add("is-error");
        emailInput.focus();
        return;
    }

    formMessage.textContent = "Спасибо! Гид по направлению отправим на указанную почту.";
    formMessage.classList.remove("is-error");
    track("newsletter_signup", { destination });
    subscribeForm.reset();
});

const scrollMilestones = [50, 90];
const reachedMilestones = new Set();

window.addEventListener(
    "scroll",
    () => {
        const documentElement = document.documentElement;
        const scrollPercent =
            ((documentElement.scrollTop + window.innerHeight) / documentElement.scrollHeight) * 100;

        scrollMilestones.forEach((milestone) => {
            if (scrollPercent >= milestone && !reachedMilestones.has(milestone)) {
                reachedMilestones.add(milestone);
                track("scroll_depth", { percent: milestone });
            }
        });
    },
    { passive: true }
);
