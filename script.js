document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const filterButtons = document.querySelectorAll('.filter-chip');
    const cards = Array.from(document.querySelectorAll('.app-card'));
    const emptyMessage = document.getElementById('emptyMsg');
    const categoryTitle = document.getElementById('categoryTitle');
    const qrModal = document.getElementById('qrModal');
    const qrModalImage = document.getElementById('qrModalImg');
    const qrAppName = document.getElementById('qrAppName');
    const lightbox = document.getElementById('imageLightbox');
    const lightboxImage = document.getElementById('lightboxImg');
    const lightboxCounter = document.getElementById('lightboxCounter');
    const toast = document.getElementById('toast');

    let activeView = 'all';
    let activeCategory = 'all';
    let activeGallery = [];
    let activeImageIndex = 0;
    let toastTimer;

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add('show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
    }

    function getApkUrl(card) {
        return new URL(card.getAttribute('data-apk'), window.location.href).href;
    }

    function createQrUrl(apkUrl, size) {
        return `https://quickchart.io/qr?text=${encodeURIComponent(apkUrl)}&size=${size}`;
    }

    cards.forEach(card => {
        const apkUrl = getApkUrl(card);
        const qrImage = card.querySelector('.card-qr-img');
        qrImage.src = createQrUrl(apkUrl, 150);

        const track = card.querySelector('.screenshots-track');
        for (let index = 1; index <= 7; index += 1) {
            const imageUrl = card.getAttribute(`data-img${index}`);
            if (!imageUrl) continue;

            const image = document.createElement('img');
            image.src = imageUrl;
            image.alt = `${card.getAttribute('data-title')} - captura ${index}`;
            image.className = 'screenshot-item';
            image.addEventListener('click', () => {
                activeGallery = Array.from(track.querySelectorAll('.screenshot-item'));
                activeImageIndex = activeGallery.indexOf(image);
                updateLightbox();
                lightbox.classList.add('open');
            });
            track.appendChild(image);
        }

        card.querySelector('.carousel-arrow.prev').addEventListener('click', () => {
            track.scrollBy({ left: -track.clientWidth * 0.75, behavior: 'smooth' });
        });
        card.querySelector('.carousel-arrow.next').addEventListener('click', () => {
            track.scrollBy({ left: track.clientWidth * 0.75, behavior: 'smooth' });
        });

        const moreButton = card.querySelector('.more-btn');
        const description = card.querySelector('.description-text');
        moreButton.addEventListener('click', () => {
            const expanded = description.classList.toggle('expanded');
            moreButton.textContent = expanded ? 'Ver menos' : 'Ver más';
        });

        card.querySelector('.download-btn').addEventListener('click', event => {
            const button = event.currentTarget;
            const icon = button.querySelector('i');
            const originalIcon = icon.className;
            icon.className = 'fa-solid fa-spinner fa-spin';
            button.classList.add('is-downloading');
            showToast(`Iniciando descarga de ${card.getAttribute('data-title')}…`);
            window.setTimeout(() => {
                icon.className = originalIcon;
                button.classList.remove('is-downloading');
            }, 1400);
        });

        card.querySelector('.share-btn').addEventListener('click', async () => {
            const shareUrl = new URL(window.location.href);
            shareUrl.hash = card.id;
            try {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(shareUrl.href);
                } else {
                    const input = document.createElement('textarea');
                    input.value = shareUrl.href;
                    input.style.position = 'fixed';
                    input.style.opacity = '0';
                    document.body.appendChild(input);
                    input.select();
                    const copied = document.execCommand('copy');
                    input.remove();
                    if (!copied) throw new Error('El navegador no permitió copiar el enlace.');
                }
                showToast('Enlace copiado al portapapeles');
            } catch (error) {
                console.error('No se pudo copiar el enlace de la aplicación.', error);
                showToast('No se pudo copiar el enlace. Inténtalo de nuevo.');
            }
        });

        card.querySelector('.qr-open-btn').addEventListener('click', () => {
            qrModalImage.src = createQrUrl(apkUrl, 350);
            qrModalImage.alt = `Código QR para descargar ${card.getAttribute('data-title')}`;
            qrAppName.textContent = card.getAttribute('data-title');
            qrModal.classList.add('open');
            qrModal.setAttribute('aria-hidden', 'false');
        });
    });

    function filterApps() {
        const searchTerm = searchInput.value.trim().toLocaleLowerCase();
        let visibleCount = 0;

        cards.forEach(card => {
            const title = card.getAttribute('data-title').toLocaleLowerCase();
            const category = card.getAttribute('data-category').toLocaleLowerCase();
            const description = card.getAttribute('data-description').toLocaleLowerCase();
            const matchesSearch = `${title} ${category} ${description}`.includes(searchTerm);
            const matchesCategory = activeCategory === 'all' || category === activeCategory;
            const matchesView = activeView !== 'featured' || card.getAttribute('data-featured') === 'true';
            const isVisible = matchesSearch && matchesCategory && matchesView;

            card.hidden = !isVisible;
            if (isVisible) visibleCount += 1;
        });

        emptyMessage.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(item => item.classList.remove('active'));
            button.classList.add('active');
            activeView = button.getAttribute('data-view');
            categoryTitle.textContent = activeView === 'featured' ? 'Aplicaciones destacadas' : 'Aplicaciones';
            filterApps();
        });
    });

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(item => item.classList.remove('active'));
            button.classList.add('active');
            activeCategory = button.getAttribute('data-filter');
            filterApps();
        });
    });

    searchInput.addEventListener('input', filterApps);

    function updateLightbox() {
        if (!activeGallery.length) return;
        lightboxImage.src = activeGallery[activeImageIndex].src;
        lightboxImage.alt = activeGallery[activeImageIndex].alt;
        lightboxCounter.textContent = `${activeImageIndex + 1} / ${activeGallery.length}`;
    }

    function closeLightbox() {
        lightbox.classList.remove('open');
    }

    function moveLightbox(direction) {
        if (!activeGallery.length) return;
        activeImageIndex = (activeImageIndex + direction + activeGallery.length) % activeGallery.length;
        updateLightbox();
    }

    document.getElementById('lightboxPrev').addEventListener('click', () => moveLightbox(-1));
    document.getElementById('lightboxNext').addEventListener('click', () => moveLightbox(1));
    document.getElementById('closeLightbox').addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', event => {
        if (event.target === lightbox) closeLightbox();
    });

    document.getElementById('closeQrModal').addEventListener('click', () => {
        qrModal.classList.remove('open');
        qrModal.setAttribute('aria-hidden', 'true');
    });
    qrModal.addEventListener('click', event => {
        if (event.target === qrModal) {
            qrModal.classList.remove('open');
            qrModal.setAttribute('aria-hidden', 'true');
        }
    });

    window.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeLightbox();
            qrModal.classList.remove('open');
            qrModal.setAttribute('aria-hidden', 'true');
        } else if (lightbox.classList.contains('open') && event.key === 'ArrowLeft') {
            moveLightbox(-1);
        } else if (lightbox.classList.contains('open') && event.key === 'ArrowRight') {
            moveLightbox(1);
        }
    });

    filterApps();
});
