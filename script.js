document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const appCards = document.querySelectorAll('.app-card');
    const emptyMsg = document.getElementById('emptyMsg');
    const categoryTitle = document.getElementById('categoryTitle');
    const modal = document.getElementById('appModal');
    const closeModal = document.getElementById('closeModal');

    const lightbox = document.getElementById('imageLightbox');
    const lightboxImg = document.getElementById('lightboxImg');
    const closeLightbox = document.getElementById('closeLightbox');
    const modalQrImg = document.getElementById('modalQrImg');

    let currentCategory = 'apps';

    appCards.forEach(card => {
        const apkRelativePath = card.getAttribute('data-apk');
        const fullApkUrl = new URL(apkRelativePath, window.location.href).href;
        const qrApiUrl = `https://quickchart.io/qr?text=${encodeURIComponent(fullApkUrl)}&size=150`;

        const qrImg = card.querySelector('.card-qr-img');
        if (qrImg) {
            qrImg.src = qrApiUrl;
        }
    });

    function filterApps() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        let visibleCount = 0;

        if (currentCategory === 'studio') {
            document.body.classList.add('mode-studio');
        } else {
            document.body.classList.remove('mode-studio');
        }

        appCards.forEach(card => {
            const categories = card.getAttribute('data-category').split(' ');
            const title = card.getAttribute('data-title').toLowerCase();

            const matchesCategory = categories.includes(currentCategory);
            const matchesSearch = title.includes(searchTerm);

            if (matchesCategory && matchesSearch) {
                card.style.display = 'flex';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        emptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
    }

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            currentCategory = btn.getAttribute('data-category');
            categoryTitle.textContent = btn.textContent;
            filterApps();
        });
    });

    searchInput.addEventListener('input', filterApps);

    appCards.forEach(card => {
        card.addEventListener('click', () => {
            document.getElementById('modalTitle').textContent = card.getAttribute('data-title');
            document.getElementById('modalDev').textContent = card.getAttribute('data-dev');
            const rating = card.getAttribute('data-rating');
            document.getElementById('modalRating').innerHTML = rating === '—'
                ? 'Sin calificación'
                : `${rating} <i class="fa-solid fa-star" style="color:#fbbc04;"></i>`;
            const reviews = card.getAttribute('data-reviews');
            document.getElementById('modalReviews').textContent = reviews === '0' ? 'Sin reseñas' : `${reviews} reseñas`;
            document.getElementById('modalSize').textContent = card.getAttribute('data-size');
            document.getElementById('modalDesc').textContent = card.getAttribute('data-desc');

            const apkPath = card.getAttribute('data-apk');
            const modalDownloadBtn = document.getElementById('modalDownloadBtn');
            modalDownloadBtn.href = apkPath;
            modalDownloadBtn.setAttribute('download', apkPath.split('/').pop());

            const fullApkUrl = new URL(apkPath, window.location.href).href;
            modalQrImg.src = `https://quickchart.io/qr?text=${encodeURIComponent(fullApkUrl)}&size=300`;

            const repoUrl = card.getAttribute('data-repo');
            const modalGithubBtn = document.getElementById('modalGithubBtn');
            if (repoUrl) {
                modalGithubBtn.href = repoUrl;
                modalGithubBtn.style.display = '';
            } else {
                modalGithubBtn.style.display = 'none';
            }

            const logoUrl = card.getAttribute('data-logo');
            const iconBox = document.getElementById('modalIcon');
            iconBox.innerHTML = '';
            const logoImg = document.createElement('img');
            logoImg.src = logoUrl;
            logoImg.className = 'modal-icon-img';
            logoImg.alt = `${card.getAttribute('data-title')} icon`;
            logoImg.addEventListener('error', () => {
                logoImg.style.display = 'none';
            }, { once: true });
            iconBox.appendChild(logoImg);

            const screenshotsContainer = document.getElementById('modalScreenshots');
            screenshotsContainer.innerHTML = '';

            const screenshots = [
                card.getAttribute('data-img1'),
                card.getAttribute('data-img2'),
                card.getAttribute('data-img3'),
                card.getAttribute('data-img4')
            ];

            screenshots.forEach(imgUrl => {
                if (imgUrl) {
                    const imgEl = document.createElement('img');
                    imgEl.src = imgUrl;
                    imgEl.className = 'screenshot-item';

                    imgEl.addEventListener('click', (e) => {
                        e.stopPropagation();
                        lightboxImg.src = imgUrl;
                        lightbox.style.display = 'flex';
                    });

                    screenshotsContainer.appendChild(imgEl);
                }
            });
            document.getElementById('screenshotsTitle').style.display =
                screenshots.some(Boolean) ? '' : 'none';

            modal.style.display = 'flex';
        });
    });

    modalQrImg.addEventListener('click', (e) => {
        e.stopPropagation();
        lightboxImg.src = modalQrImg.src;
        lightbox.style.display = 'flex';
    });

    closeLightbox.addEventListener('click', () => lightbox.style.display = 'none');
    lightbox.addEventListener('click', (e) => {
        if (e.target !== lightboxImg) {
            lightbox.style.display = 'none';
        }
    });

    closeModal.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });

    filterApps();
});