// ! <=====( CONFIGURACIÓN DE RESPALDO Y CATÁLOGO )=====>
const FALLBACK_CONFIG = {
    brand: {
        pageTitle: "Cintia y Vale",
        metaDescription: "Tus cajeras de confianza | 24 horas",
        name: "Cintia y Vale",
        subtitle: "Tus cajeras de confianza",
        quote: "¡Nunca dejes de probar suerte! ✨<br>¿Quién te dice que hoy es tu gran día? 🍀<br>Vení con toda la ilusión y disfrutá de la mejor atención de tus cajeras<br>Cintia y Vale.",
        availabilityTitle: "En Línea 24hs",
        availabilitySubtitle: "Elegí un WhatsApp para comunicarte:",
        platformTitle: "Plataforma",
        platformSubtitle: "Ingresá para jugar directamente:",
        platformLabel: "Entrar a CeluApuestas",
        platformUrl: "https://celuapuestas.fans/",
        rouletteTitle: "Probá tu suerte",
        spinLabel: "¡GIRAR RULETA!",
        modalTitle: "¡Este es tu próximo destino!",
        modalCloseLabel: "Cerrar",
        disclaimer: "Jugá con responsabilidad. <br> ¡Mayores de 18 años!"
    },
    contacts: [
        {
            label: "WhatsApp Principal",
            url: "https://wa.link/xlmlp7",
            icon: "fa-brands fa-whatsapp"
        },
        {
            label: "WhatsApp Alternativo",
            url: "https://wa.link/rjdrdn",
            icon: "fa-brands fa-whatsapp"
        }
    ],
    games: [
        { name: "5 Lions Gold", image: "img/5-Lions-Gold.jpg" },
        { name: "Big Bass Bonanza", image: "img/Big-Bass-Bonanza.jpg" },
        { name: "Coin Volcano", image: "img/Coin-Volcano.jpg" },
        { name: "Congo Cash", image: "img/Congo-Cash.jpg" },
        { name: "Diamond Strike", image: "img/Diamond-Strike.jpg" },
        { name: "Egyptian Fortunes", image: "img/Egyptian-Fortunes.jpg" },
        { name: "Fire Portals", image: "img/Fire-Portals.jpg" },
        { name: "Gates Of Olympus", image: "img/Gates-Of-Olympus.jpg" },
        { name: "Gold Party", image: "img/Gold-Party.jpg" },
        { name: "Great Rhino", image: "img/Great-Rhino.jpg" },
        { name: "Joker's Jewels", image: "img/Joker-Jewels.jpg" },
        { name: "Mayan Cache", image: "img/Mayan-Cache.jpg" },
        { name: "Medusas Stones", image: "img/Medusas-Stones.jpg" },
        { name: "Mustang Gold", image: "img/Mustang-Gold.jpg" },
        { name: "Rush Fever 7s", image: "img/Rush-Fever-7s.jpg" },
        { name: "Shake Shake Money Tree", image: "img/Shake-Shake-Money-Tree.jpg" },
        { name: "Sugar Rush", image: "img/Sugar-Rush.jpg" },
        { name: "Sweet Bonanza 1000", image: "img/Sweet-Bonanza-1000.jpg" },
        { name: "Super Hot Chilli", "image": "img/Super-Hot-Chilli.jpg" },
        { name: "Tree Of Riches", image: "img/Tree-Of-Riches.jpg" }
    ]
};

// ! <=====( REFERENCIAS AL DOM Y ESTADO )=====>
const canvas = document.getElementById('rouletteCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spinBtn');
const rouletteWheelWrapper = document.querySelector('.roulette-wheel-wrapper');

const modal = document.getElementById('resultModal');
const modalGameText = document.getElementById('modalGameText');
const modalGameImg = document.getElementById('modalGameImg');
const closeModalBtn = document.getElementById('closeModalBtn');

const baseLogicalSize = 300;
let activeConfig = FALLBACK_CONFIG;
let games = activeConfig.games;
let numSegments = games.length;
let arcSize = (2 * Math.PI) / numSegments;
let loadedImages = [];
let currentAngle = 0;
let isSpinning = false;

// /* ------ CARGA DE CONFIGURACIÓN JSON ------ */
async function loadConfig() {
    try {
        const response = await fetch('config.json', { cache: 'no-store' });
        if (!response.ok) throw new Error('No se pudo leer config.json');
        const parsed = await response.json();
        activeConfig = {
            brand: { ...FALLBACK_CONFIG.brand, ...(parsed.brand || {}) },
            contacts: Array.isArray(parsed.contacts) && parsed.contacts.length
                ? parsed.contacts
                : FALLBACK_CONFIG.contacts,
            games: Array.isArray(parsed.games) && parsed.games.length
                ? parsed.games
                : FALLBACK_CONFIG.games
        };
    } catch (_) {
        // * Si se abre desde file:// o falla el fetch, usa el respaldo interno sin romperse
        activeConfig = FALLBACK_CONFIG;
    }

    games = activeConfig.games;
    numSegments = games.length;
    arcSize = (2 * Math.PI) / numSegments;
    applyBrandToDOM(activeConfig);
    preloadGameImages();
}

// /* ------ APLICAR DATOS AL DOM ------ */
function applyBrandToDOM(cfg) {
    const { brand, contacts } = cfg;

    document.title = brand.pageTitle;
    const metaDesc = document.getElementById('metaDescription');
    if (metaDesc) metaDesc.setAttribute('content', brand.metaDescription);

    document.getElementById('brandName').textContent = brand.name;
    document.getElementById('brandSubtitle').textContent = brand.subtitle;
    document.getElementById('quoteText').innerHTML = brand.quote;

    document.getElementById('availabilityTitle').innerHTML =
        `<i class="fa-solid fa-headset" aria-hidden="true"></i>${brand.availabilityTitle}`;
    document.getElementById('availabilitySubtitle').textContent = brand.availabilitySubtitle;

    const linksContainer = document.getElementById('whatsappLinks');
    linksContainer.innerHTML = '';
    contacts.forEach((contact) => {
        const link = document.createElement('a');
        link.href = contact.url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.className = 'btn';
        link.innerHTML = `<i class="${contact.icon || 'fa-brands fa-whatsapp'}" aria-hidden="true"></i> ${contact.label}`;
        linksContainer.appendChild(link);
    });

    document.getElementById('platformTitle').innerHTML =
        `<i class="fa-solid fa-gamepad" aria-hidden="true"></i> ${brand.platformTitle}`;
    document.getElementById('platformSubtitle').textContent = brand.platformSubtitle;

    const platformLink = document.getElementById('platformLink');
    platformLink.href = brand.platformUrl;
    platformLink.innerHTML =
        `<i class="fa-solid fa-arrow-right-to-bracket" aria-hidden="true"></i> ${brand.platformLabel}`;

    document.getElementById('rouletteTitle').innerHTML =
        `<i class="fa-solid fa-clover" aria-hidden="true"></i> ${brand.rouletteTitle}`;
    spinBtn.innerHTML =
        `<i class="fa-solid fa-rotate" aria-hidden="true"></i> ${brand.spinLabel}`;

    document.getElementById('modalTitle').textContent = brand.modalTitle;
    closeModalBtn.textContent = brand.modalCloseLabel;

    document.getElementById('disclaimerText').innerHTML = brand.disclaimer;
}

// * Escala interna para nitidez en iPhone/Retina con tope 2x por rendimiento
function configureCanvasResolution() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = baseLogicalSize * dpr;
    canvas.height = baseLogicalSize * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// ! <=====( CARGA DE IMÁGENES DE RULETA )=====>
function preloadGameImages() {
    loadedImages = [];
    let imagesLoadedCount = 0;

    games.forEach((game, index) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = game.image;
        img.onload = () => onAssetSettled();
        img.onerror = () => onAssetSettled();
        loadedImages[index] = img;
    });

    function onAssetSettled() {
        imagesLoadedCount++;
        if (imagesLoadedCount === numSegments) {
            drawRoulette();
        }
    }
}

// ! <=====( RENDERIZADO DEL CANVAS )=====>
function drawRoulette() {
    const radius = baseLogicalSize / 2;
    ctx.clearRect(0, 0, baseLogicalSize, baseLogicalSize);

    for (let i = 0; i < numSegments; i++) {
        const angle = currentAngle + i * arcSize;
        const isEven = i % 2 === 0;
        const img = loadedImages[i];

        ctx.save();

        ctx.beginPath();
        ctx.moveTo(radius, radius);
        ctx.arc(radius, radius, radius, angle, angle + arcSize);
        ctx.lineTo(radius, radius);
        ctx.closePath();

        if (img && img.complete && img.naturalWidth !== 0) {
            ctx.save();
            ctx.clip();

            ctx.translate(radius, radius);
            ctx.rotate(angle + arcSize / 2);

            const imgSize = radius * 1.2;
            ctx.drawImage(img, 0, -imgSize / 2, radius, imgSize);

            ctx.restore();
        } else {
            ctx.fillStyle = isEven ? '#5a189a' : '#850854';
            ctx.fill();
        }

        ctx.strokeStyle = isEven ? '#e6b8ff' : '#ff77d4';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
    }
}

// /* ------ SINCRONIZACIÓN DE ÁNGULO ------ */
function getCurrentRotation(element) {
    const st = window.getComputedStyle(element);
    const tr = st.getPropertyValue("transform") || st.getPropertyValue("-webkit-transform");
    if (tr && tr !== "none") {
        const values = tr.split('(')[1].split(')')[0].split(',');
        const a = parseFloat(values[0]);
        const b = parseFloat(values[1]);
        let angle = Math.round(Math.atan2(b, a) * (180 / Math.PI));
        if (angle < 0) angle += 360;
        return angle * (Math.PI / 180);
    }
    return 0;
}

// ! <=====( FÍSICA Y ANIMACIÓN DEL GIRO )=====>
function spin() {
    if (isSpinning || !numSegments) return;

    currentAngle = getCurrentRotation(rouletteWheelWrapper);

    rouletteWheelWrapper.classList.remove('idle-spinning');
    rouletteWheelWrapper.style.transform = 'none';
    drawRoulette();

    isSpinning = true;
    spinBtn.disabled = true;

    const startAngle = currentAngle;
    const windUpDistance = 0.25;
    const windUpDuration = 600;

    const spinRounds = 4 + Math.floor(Math.random() * 3);
    const randomOffset = Math.random() * 2 * Math.PI;
    const mainSpinDistance = spinRounds * 2 * Math.PI + randomOffset;
    const mainSpinDuration = 5500;

    let startTime = null;

    function animateWindUp(now) {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / windUpDuration, 1);

        const easeWindUp = Math.sin((progress * Math.PI) / 2);
        currentAngle = startAngle - (windUpDistance * easeWindUp);

        drawRoulette();

        if (progress < 1) {
            requestAnimationFrame(animateWindUp);
        } else {
            startTime = null;
            requestAnimationFrame(animateMainSpin);
        }
    }

    function animateMainSpin(now) {
        if (!startTime) startTime = now;
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / mainSpinDuration, 1);

        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentAngle = (startAngle - windUpDistance) + (mainSpinDistance + windUpDistance) * easeOut;

        drawRoulette();

        if (progress < 1) {
            requestAnimationFrame(animateMainSpin);
        } else {
            isSpinning = false;
            spinBtn.disabled = false;
            calculateResult();
        }
    }

    requestAnimationFrame(animateWindUp);
}

// ! <=====( CÁLCULO DEL GANADOR Y MODAL )=====>
function calculateResult() {
    const pointerAngle = (3 * Math.PI) / 2;
    const normalizedAngle = (currentAngle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);

    let relativeAngle = (pointerAngle - normalizedAngle) % (2 * Math.PI);
    if (relativeAngle < 0) relativeAngle += 2 * Math.PI;

    const selectedIndex = Math.floor(relativeAngle / arcSize) % numSegments;
    const selectedGame = games[selectedIndex];

    modalGameText.textContent = selectedGame.name;
    modalGameImg.src = selectedGame.image;
    modalGameImg.alt = selectedGame.name;
    modal.classList.add('active');
}

function closeModal() {
    modal.classList.remove('active');
    rouletteWheelWrapper.style.transform = 'none';
    rouletteWheelWrapper.classList.add('idle-spinning');
}

// ! <=====( EVENT LISTENERS )=====>
spinBtn.addEventListener('click', spin);
closeModalBtn.addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

window.addEventListener('load', async () => {
    configureCanvasResolution();
    drawRoulette();
    rouletteWheelWrapper.classList.add('idle-spinning');
    await loadConfig();
});
