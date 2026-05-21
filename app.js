document.addEventListener('DOMContentLoaded', () => {
    // Current date logic for defaults
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
        dateInput.min = today;
    }

    // Price & Amount calculation
    const qtyInput = document.getElementById('quantite');
    const montantInput = document.getElementById('montant');
    const subtotalDisplay = document.getElementById('subtotal-display');
    const totalPriceDisplay = document.getElementById('total-price');
    const ligneSelect = document.getElementById('ligne');

    // Define line prices
    const linePrices = {
        "Ligne 5": 6.00,
        "Ligne 6": 5.00,
        "Ligne 7": 5.00,
        "Ligne 8": 7.00,
        "Ligne 9": 6.00,
        "Ligne 11": 5.00,
        "Ligne 12": 7.00,
        "Ligne 15": 6.00,
        "Ligne 20": 4.00,
        "Ligne 22": 6.00,
        "Ligne 23": 4.50,
        "Ligne 26": 5.00,
        "Ligne 28": 7.00,
        "Ligne 31": 8.00,
        "Ligne 37": 10.00,
        "Ligne 40": 5.50,
        "Ligne 95": 6.50,
        "Ligne 97": 5.00,
        "Ligne 98": 4.00
    };

    function updatePriceFromQty() {
        if (!qtyInput) return;
        let qty = parseInt(qtyInput.value);
        if (isNaN(qty) || qty < 1) qty = 1;

        let basePrice = 4.00;
        if (ligneSelect && ligneSelect.value && linePrices[ligneSelect.value]) {
            basePrice = linePrices[ligneSelect.value];
        }

        const total = (qty * basePrice).toFixed(2);
        if (montantInput) montantInput.value = total;
        updateDisplays(total);
    }

    function updatePriceFromAmount() {
        if (!montantInput) return;
        let amount = parseFloat(montantInput.value);
        if (isNaN(amount) || amount < 0) amount = 0;
        updateDisplays(amount.toFixed(2));
    }

    function updateDisplays(amountStr) {
        if (subtotalDisplay) subtotalDisplay.textContent = `${amountStr} DHS`;
        if (totalPriceDisplay) totalPriceDisplay.textContent = `${amountStr} DHS`;
    }

    if (qtyInput) {
        qtyInput.addEventListener('input', updatePriceFromQty);
    }
    if (ligneSelect) {
        ligneSelect.addEventListener('change', updatePriceFromQty);
    }
    if (montantInput) {
        montantInput.addEventListener('input', updatePriceFromAmount);
    }

    // Toggle price summary visibility
    const priceSummary = document.querySelector('.price-summary');
    const bookingFields = ['ligne', 'depart', 'arrivee', 'date', 'heure'];
    
    function checkBookingCompletion() {
        if (!priceSummary) return;
        const allFilled = bookingFields.every(id => {
            const el = document.getElementById(id);
            return el && el.value && el.value !== "";
        });
        
        if (allFilled) {
            priceSummary.classList.add('active');
        } else {
            priceSummary.classList.remove('active');
        }
    }

    bookingFields.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('change', checkBookingCompletion);
            el.addEventListener('input', checkBookingCompletion);
        }
    });

    // Initial check
    checkBookingCompletion();

    // Form Submission
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Form Data
            const ligne = document.getElementById('ligne').value;
            const depart = document.getElementById('depart').value;
            const arrivee = document.getElementById('arrivee').value;
            const date = document.getElementById('date').value;
            const heure = document.getElementById('heure').value;
            const qty = document.getElementById('quantite').value;
            const siege = document.getElementById('siege') ? document.getElementById('siege').value : '';

            let basePrice = 4.00;
            if (linePrices && linePrices[ligne]) {
                basePrice = linePrices[ligne];
            }
            const total = (parseInt(qty) * basePrice).toFixed(2);

            const paymentMethodEl = document.querySelector('input[name="payment"]:checked');

            if (!ligne || !depart || !arrivee || !date || !heure || !paymentMethodEl) {
                alert("Veuillez remplir tous les champs !");
                return;
            }

            const paymentMethod = paymentMethodEl.value;
            const ticketData = { ligne, depart, arrivee, date, heure, qty, siege, paymentMethod, total };

            // All payment methods => show card info modal first
            openPaymentCardModal(ticketData);
        });
    }

    // (Ticket modal removed — PDF-only mode)

    // Close Payment Card Modal
    const closePayCardBtn = document.getElementById('close-payment-card-modal');
    if (closePayCardBtn) {
        closePayCardBtn.addEventListener('click', () => {
            document.getElementById('payment-card-modal').classList.remove('active');
        });
    }

    // Live card preview: number
    const cardNumberInput = document.getElementById('card-number');
    if (cardNumberInput) {
        cardNumberInput.addEventListener('input', () => {
            let v = cardNumberInput.value.replace(/\D/g, '').substring(0, 16);
            // format groups of 4
            v = v.replace(/(\d{4})(?=\d)/g, '$1 ');
            cardNumberInput.value = v;
            const preview = document.getElementById('preview-card-number');
            if (preview) {
                const raw = v.replace(/\s/g, '');
                const padded = raw.padEnd(16, '\u2022');
                preview.textContent = padded.replace(/(....)/g, '$1 ').trim();
            }
            // Detect brand
            const raw = cardNumberInput.value.replace(/\s/g, '');
            const icon = document.getElementById('card-type-icon');
            const brandIcon = document.getElementById('card-brand-icon');
            if (/^4/.test(raw)) {
                if (icon) { icon.className = 'fa-brands fa-cc-visa card-type-icon'; icon.style.color = '#1a1f71'; }
                if (brandIcon) brandIcon.innerHTML = '<i class="fa-brands fa-cc-visa"></i>';
            } else if (/^5/.test(raw)) {
                if (icon) { icon.className = 'fa-brands fa-cc-mastercard card-type-icon'; icon.style.color = '#eb001b'; }
                if (brandIcon) brandIcon.innerHTML = '<i class="fa-brands fa-cc-mastercard"></i>';
            } else {
                if (icon) { icon.className = 'fa-brands fa-cc-visa card-type-icon'; icon.style.color = '#1a1f71'; }
                if (brandIcon) brandIcon.innerHTML = '<i class="fa-brands fa-credit-card"></i>';
            }
        });
    }

    // Live card preview: name & Input Restriction (Letters only)
    const cardHolder = document.getElementById('card-holder');
    if (cardHolder) {
        cardHolder.addEventListener('input', () => {
            // Remove numbers and special characters, keep only letters and spaces
            cardHolder.value = cardHolder.value.replace(/[^a-zA-Z\sàâäéèêëïîôöùûüçÀÂÄÉÈÊËÏÎÔÖÙÛÜÇ]/g, '');
            const pn = document.getElementById('preview-card-name');
            if (pn) pn.textContent = cardHolder.value.toUpperCase() || 'NOM DU PORTEUR';
        });
    }

    // Also restrict student registration name fields
    ['reg-nom', 'reg-prenom'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('input', () => {
                el.value = el.value.replace(/[^a-zA-Z\sàâäéèêëïîôöùûüçÀÂÄÉÈÊËÏÎÔÖÙÛÜÇ]/g, '');
            });
        }
    });

    // Live card preview: expiry
    ['card-expiry-month', 'card-expiry-year'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', updateExpiryPreview);
    });
    function updateExpiryPreview() {
        const m = document.getElementById('card-expiry-month');
        const y = document.getElementById('card-expiry-year');
        const pe = document.getElementById('preview-card-expiry');
        if (m && y && pe) pe.textContent = `${m.value || 'MM'}/${y.value || 'AAAA'}`;
    }

    // Payment card form submit
    const paymentCardForm = document.getElementById('payment-card-form');
    if (paymentCardForm) {
        paymentCardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const holder = document.getElementById('card-holder').value.trim();
            const num = document.getElementById('card-number').value.replace(/\s/g, '');
            const month = document.getElementById('card-expiry-month').value;
            const year = document.getElementById('card-expiry-year').value;
            const cvv = document.getElementById('card-cvv').value.trim();
            const terms = document.getElementById('card-terms').checked;

            if (!holder || num.length < 16 || !month || !year || cvv.length < 3 || !terms) {
                alert('Veuillez remplir correctement tous les champs de paiement.');
                return;
            }

            // Close payment modal, proceed
            document.getElementById('payment-card-modal').classList.remove('active');

            // Capture card details for the receipt
            const cardLast4 = num.slice(-4);
            const cardBrand = /^4/.test(num) ? 'VISA' : (/^5/.test(num) ? 'MASTERCARD' : 'CARD');
            
            if (window._pendingTicketData) {
                window._pendingTicketData.cardLast4 = cardLast4;
                window._pendingTicketData.cardBrand = cardBrand;
                window._pendingTicketData.cardHolder = holder;
            }
            
            // Store temporarily for student callback if needed
            window._tempCardInfo = { cardLast4, cardBrand, holder };

            if (window._pendingStudentCallback) {
                // Student registration mode
                const cb = window._pendingStudentCallback;
                window._pendingStudentCallback = null;
                cb();
            } else if (window._pendingTicketData) {
                // Ticket booking mode
                simulatePaymentAndGenerateTicket(window._pendingTicketData);
            }
        });
    }

    // Mon Ticket Nav Link
    const myTicketBtn = document.getElementById('open-my-ticket-btn');
    if (myTicketBtn) {
        myTicketBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const savedTicketStr = localStorage.getItem('amal_user_ticket');
            if (savedTicketStr) {
                renderTicket(JSON.parse(savedTicketStr));
            } else {
                alert("Vous n'avez aucun ticket enregistré pour le moment.");
            }
        });
    }

    // Contact Modal Logic
    const contactBtn = document.getElementById('open-contact-modal-btn');
    const contactModal = document.getElementById('contact-modal');
    const closeContactBtn = document.getElementById('close-contact-modal-btn');
    const contactForm = document.getElementById('contact-form-submit');

    if (contactBtn && contactModal) {
        contactBtn.addEventListener('click', (e) => {
            e.preventDefault();
            contactModal.classList.add('active');
        });
    }
    if (closeContactBtn) {
        closeContactBtn.addEventListener('click', () => {
            contactModal.classList.remove('active');
        });
    }
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            alert("Merci ! Votre message a été envoyé avec succès. Nous vous répondrons dans les plus brefs délais.");
            contactModal.classList.remove('active');
            contactForm.reset();
        });
    }

    // Admin Modal Logic
    const adminBtn = document.getElementById('open-admin-modal-btn');
    const adminModal = document.getElementById('admin-modal');
    const closeAdminBtn = document.getElementById('close-admin-modal');

    if (adminBtn && adminModal) {
        adminBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminModal.classList.add('active');
        });
    }
    if (closeAdminBtn) {
        closeAdminBtn.addEventListener('click', () => {
            adminModal.classList.remove('active');
        });
    }

    // Student Modal Logic
    const studentBtn = document.getElementById('open-student-modal-btn');
    const studentModal = document.getElementById('student-reg-modal');
    const closeStudentBtn = document.getElementById('close-student-btn');
    const studentForm = document.getElementById('student-reg-form');


    if (studentBtn && studentModal) {
        studentBtn.addEventListener('click', (e) => {
            e.preventDefault();
            studentModal.classList.add('active');
            // Ensure form is visible when opening
            studentForm.style.display = 'block';
        });
    }

    if (closeStudentBtn) {
        closeStudentBtn.addEventListener('click', closeStudentModal);
    }

    if (studentForm) {
        studentForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const paymentMethodEl = document.querySelector('input[name="student-payment"]:checked');
            const paymentMethod = paymentMethodEl ? paymentMethodEl.value : 'visa';

            function proceedWithStudentRegistration() {
                const loadingOverlay = document.getElementById('loading-overlay');
                const loadingText = document.getElementById('loading-text');
                loadingOverlay.classList.add('active');

                let delay = 2000;
                if (paymentMethod === 'cmi') {
                    loadingText.textContent = "Validation CMI Maroc...";
                    delay = 2500;
                } else if (paymentMethod === 'stripe') {
                    loadingText.textContent = "Paiement sécurisé via Stripe...";
                    delay = 2200;
                } else if (paymentMethod === 'paypal') {
                    loadingText.textContent = "Redirection PayPal...";
                    delay = 2800;
                } else {
                    loadingText.textContent = "Traitement de votre carte...";
                }

                // Gather student data for receipt
                const studentData = {
                    nom: document.getElementById('reg-nom').value,
                    prenom: document.getElementById('reg-prenom').value,
                    carte: document.getElementById('reg-carte').value,
                    region: document.getElementById('reg-region').value,
                    sexe: document.getElementById('reg-sexe').value,
                    montant: document.getElementById('reg-montant').value,
                    date: new Date().toLocaleDateString('fr-FR'),
                    paymentMethod: paymentMethod,
                    // Inject card info if coming from card modal
                    ...(window._tempCardInfo || {})
                };
                window._tempCardInfo = null; // clear after use

                setTimeout(() => {
                    loadingOverlay.classList.remove('active');
                    closeStudentModal();
                    studentForm.reset();

                    // Generate PDF Receipt
                    generateStudentReceiptPDF(studentData);
                }, delay);
            }

            // All payment methods => show card info modal first
            window._pendingStudentCallback = proceedWithStudentRegistration;
            window._pendingTicketData = null; // no ticket, student mode
            openPaymentCardModal('student');
        });
    }

    // --- Live Tracking Initializer ---
    initLiveTracking();

    // ─── DRIVER INTERFACE ───────────────────────────────
    const DRIVERS_DB = {
        "AM101": { name: "Youssef K.", ligne: "Ligne 1",  debut: "06:00", fin: "14:00", rating: "4.9", photo: "https://ui-avatars.com/api/?name=Youssef+K&background=FF6B00&color=fff" },
        "AM102": { name: "Ahmed B.",   ligne: "Ligne 2",  debut: "07:00", fin: "15:00", rating: "4.7", photo: "https://ui-avatars.com/api/?name=Ahmed+B&background=10b981&color=fff" },
        "AM103": { name: "Hassan T.",  ligne: "Ligne 3",  debut: "08:00", fin: "16:00", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Hassan+T&background=3b82f6&color=fff" },
        "AM105": { name: "Karim L.",   ligne: "Ligne 5",  debut: "06:30", fin: "14:30", rating: "4.9", photo: "https://ui-avatars.com/api/?name=Karim+L&background=f59e0b&color=fff" },
        "AM106": { name: "Omar S.",    ligne: "Ligne 6",  debut: "10:00", fin: "18:00", rating: "4.6", photo: "https://ui-avatars.com/api/?name=Omar+S&background=8b5cf6&color=fff" },
        "AM107": { name: "Brahim R.",  ligne: "Ligne 7",  debut: "05:30", fin: "13:30", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Brahim+R&background=f59e0b&color=fff" },
        "AM108": { name: "Khalid M.",  ligne: "Ligne 8",  debut: "09:00", fin: "17:00", rating: "4.5", photo: "https://ui-avatars.com/api/?name=Khalid+M&background=14b8a6&color=fff" },
        "AM109": { name: "Rachid F.",  ligne: "Ligne 9",  debut: "08:00", fin: "16:00", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Rachid+F&background=ec4899&color=fff" },
        "AM111": { name: "Mustapha A.",ligne: "Ligne 11", debut: "06:00", fin: "14:00", rating: "4.5", photo: "https://ui-avatars.com/api/?name=Mustapha+A&background=6366f1&color=fff" },
        "AM112": { name: "Samir H.",   ligne: "Ligne 12", debut: "07:00", fin: "15:00", rating: "4.6", photo: "https://ui-avatars.com/api/?name=Samir+H&background=84cc16&color=fff" },
        "AM113": { name: "Nabil O.",   ligne: "Ligne 13", debut: "08:00", fin: "16:00", rating: "4.9", photo: "https://ui-avatars.com/api/?name=Nabil+O&background=06b6d4&color=fff" },
        "AM114": { name: "Aziz B.",    ligne: "Ligne 14", debut: "06:00", fin: "14:00", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Aziz+B&background=d946ef&color=fff" },
        "AM115": { name: "Hamza L.",   ligne: "Ligne 15", debut: "07:00", fin: "15:00", rating: "4.7", photo: "https://ui-avatars.com/api/?name=Hamza+L&background=f97316&color=fff" },
        "AM116": { name: "Fouad K.",   ligne: "Ligne 16", debut: "06:00", fin: "14:00", rating: "4.7", photo: "https://ui-avatars.com/api/?name=Fouad+K&background=059669&color=fff" },
        "AM120": { name: "Tarik N.",   ligne: "Ligne 20", debut: "07:00", fin: "15:00", rating: "4.9", photo: "https://ui-avatars.com/api/?name=Tarik+N&background=dc2626&color=fff" },
        "AM121": { name: "Amine D.",   ligne: "Ligne 21", debut: "08:00", fin: "16:00", rating: "4.6", photo: "https://ui-avatars.com/api/?name=Amine+D&background=4f46e5&color=fff" },
        "AM122": { name: "Yassine R.", ligne: "Ligne 22", debut: "06:00", fin: "14:00", rating: "4.9", photo: "https://ui-avatars.com/api/?name=Yassine+R&background=2563eb&color=fff" },
        "AM123": { name: "Driss M.",   ligne: "Ligne 23", debut: "07:00", fin: "15:00", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Driss+M&background=7c3aed&color=fff" },
        "AM126": { name: "Said A.",    ligne: "Ligne 26", debut: "08:00", fin: "16:00", rating: "4.5", photo: "https://ui-avatars.com/api/?name=Said+A&background=db2777&color=fff" },
        "AM128": { name: "Hicham J.",  ligne: "Ligne 28", debut: "06:00", fin: "14:00", rating: "4.6", photo: "https://ui-avatars.com/api/?name=Hicham+J&background=ea580c&color=fff" },
        "AM131": { name: "Lahcen B.",  ligne: "Ligne 31", debut: "07:00", fin: "15:00", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Lahcen+B&background=16a34a&color=fff" },
        "AM132": { name: "Mehdi C.",   ligne: "Ligne 32", debut: "08:00", fin: "16:00", rating: "4.7", photo: "https://ui-avatars.com/api/?name=Mehdi+C&background=2563eb&color=fff" },
        "AM136": { name: "Adil Z.",    ligne: "Ligne 36", debut: "06:00", fin: "14:00", rating: "4.9", photo: "https://ui-avatars.com/api/?name=Adil+Z&background=9333ea&color=fff" },
        "AM137": { name: "Jawad S.",   ligne: "Ligne 37", debut: "07:00", fin: "15:00", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Jawad+S&background=c026d3&color=fff" },
        "AM138": { name: "Zakaria P.", ligne: "Ligne 38", debut: "06:00", fin: "14:00", rating: "4.6", photo: "https://ui-avatars.com/api/?name=Zakaria+P&background=e11d48&color=fff" },
        "AM140": { name: "Bilal T.",   ligne: "Ligne 40", debut: "07:00", fin: "15:00", rating: "4.7", photo: "https://ui-avatars.com/api/?name=Bilal+T&background=f59e0b&color=fff" },
        "AM143": { name: "Redouane H.",ligne: "Ligne 43", debut: "08:00", fin: "16:00", rating: "4.9", photo: "https://ui-avatars.com/api/?name=Redouane+H&background=10b981&color=fff" },
        "AM195": { name: "Khalil F.",  ligne: "Ligne 95", debut: "06:00", fin: "14:00", rating: "4.5", photo: "https://ui-avatars.com/api/?name=Khalil+F&background=3b82f6&color=fff" },
        "AM197": { name: "Mouad L.",   ligne: "Ligne 97", debut: "07:00", fin: "15:00", rating: "4.8", photo: "https://ui-avatars.com/api/?name=Mouad+L&background=f43f5e&color=fff" },
        "AM198": { name: "Otmane K.",  ligne: "Ligne 98", debut: "08:00", fin: "16:00", rating: "4.7", photo: "https://ui-avatars.com/api/?name=Otmane+K&background=8b5cf6&color=fff" }
    };

    let driverInterval = null;
    let currentDriverId = null;

    const driverBtn = document.getElementById('open-driver-modal-btn');
    const driverModal = document.getElementById('driver-modal');
    const closeDriver = document.getElementById('close-driver-modal');
    const loginPanel = document.getElementById('driver-login-panel');
    const dashPanel = document.getElementById('driver-dashboard-panel');
    const loginBtn = document.getElementById('driver-login-btn');
    const matriculeInput = document.getElementById('driver-matricule-input');
    const loginError = document.getElementById('driver-login-error');
    const logoutBtn = document.getElementById('driver-logout-btn');
    const startBtn = document.getElementById('start-shift');
    const stopBtn = document.getElementById('stop-shift');
    const statutBadge = document.getElementById('d-statut');
    const driverCoords = document.getElementById('driver-coords');

    function openDriverModal() {
        driverModal.classList.add('active');
    }
    function closeDriverModal() {
        driverModal.classList.remove('active');
    }
    function showDriverLogin() {
        loginPanel.style.display = 'block';
        dashPanel.style.display = 'none';
        if (loginError) loginError.style.display = 'none';
        if (matriculeInput) { matriculeInput.value = ''; matriculeInput.focus(); }
    }
    function showDriverDashboard(id, data) {
        loginPanel.style.display = 'none';
        dashPanel.style.display = 'block';
        currentDriverId = id;

        document.getElementById('driver-welcome-name').textContent = data.name;
        document.getElementById('driver-badge-id').textContent = `#${id}`;
        document.getElementById('d-ligne').textContent = data.ligne;
        document.getElementById('d-debut').textContent = data.debut;
        document.getElementById('d-fin').textContent = data.fin;

        // Update profile picture and rating
        const profilePic = document.getElementById('driver-profile-pic');
        if (profilePic && data.photo && !data.photo.includes('ui-avatars')) {
            profilePic.innerHTML = `<img src="${data.photo}" alt="${data.name}">`;
            profilePic.classList.remove('generic-profile');
        } else if (profilePic) {
            profilePic.innerHTML = `<i class="fa-solid fa-user"></i>`;
            profilePic.classList.add('generic-profile');
        }
        const ratingSpan = document.querySelector('.driver-rating');
        if (ratingSpan) {
            ratingSpan.innerHTML = `<i class="fa-solid fa-star"></i> ${data.rating}`;
        }

        // Reset statut to inactif
        statutBadge.className = 'driver-statut-badge inactif';
        statutBadge.innerHTML = '<i class="fa-solid fa-circle"></i> Inactif';
        startBtn.style.display = 'flex';
        stopBtn.style.display = 'none';
        if (driverCoords) driverCoords.textContent = '30.4222, -9.5936';
        if (driverInterval) { clearInterval(driverInterval); driverInterval = null; }
    }

    if (driverBtn) driverBtn.onclick = openDriverModal;
    if (closeDriver) closeDriver.onclick = closeDriverModal;

    // Click outside → close
    if (driverModal) {
        driverModal.addEventListener('click', (e) => {
            if (e.target === driverModal) closeDriverModal();
        });
    }

    // LOGIN
    if (loginBtn) {
        loginBtn.onclick = () => {
            const id = matriculeInput.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
            if (DRIVERS_DB[id]) {
                loginError.style.display = 'none';
                showDriverDashboard(id, DRIVERS_DB[id]);
            } else {
                loginError.style.display = 'flex';
                matriculeInput.style.borderColor = '#ef4444';
                setTimeout(() => { matriculeInput.style.borderColor = ''; }, 1500);
            }
        };
    }
    // allow Enter key in login input
    if (matriculeInput) {
        matriculeInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') loginBtn.click();
        });
    }

    // DÉBUTER LE SERVICE
    if (startBtn) {
        startBtn.onclick = () => {
            statutBadge.className = 'driver-statut-badge actif';
            statutBadge.innerHTML = '<i class="fa-solid fa-circle"></i> Actif';
            startBtn.style.display = 'none';
            stopBtn.style.display = 'flex';

            // GPS simulation
            driverInterval = setInterval(() => {
                const lat = 30.4222 + (Math.random() - 0.5) * 0.01;
                const lng = -9.5936 + (Math.random() - 0.5) * 0.01;
                if (driverCoords) driverCoords.textContent = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
            }, 3000);
        };
    }

    // TERMINER LE SERVICE
    if (stopBtn) {
        stopBtn.onclick = () => {
            statutBadge.className = 'driver-statut-badge inactif';
            statutBadge.innerHTML = '<i class="fa-solid fa-circle"></i> Inactif';
            startBtn.style.display = 'flex';
            stopBtn.style.display = 'none';
            if (driverInterval) { clearInterval(driverInterval); driverInterval = null; }
        };
    }

    // LOGOUT
    if (logoutBtn) {
        logoutBtn.onclick = () => {
            if (driverInterval) { clearInterval(driverInterval); driverInterval = null; }
            currentDriverId = null;
            showDriverLogin();
        };
    }


});



function closeStudentModal() {
    const studentModal = document.getElementById('student-reg-modal');
    if (studentModal) studentModal.classList.remove('active');
}

// Smooth Scroll
function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
    }
}

// Simulate Payment and Generate Ticket Logic
function simulatePaymentAndGenerateTicket(data) {
    const loadingOverlay = document.getElementById('loading-overlay');
    const loadingText = document.getElementById('loading-text');

    loadingOverlay.classList.add('active');

    if (data.paymentMethod === 'paypal') {
        loadingText.textContent = "Connexion à PayPal sécurisée...";
        setTimeout(() => {
            loadingText.textContent = "Paiement validé avec succès !";
            proceedWithTicket(data);
        }, 2000);
    } else {
        loadingText.textContent = "Validation en cours...";
        setTimeout(() => {
            proceedWithTicket(data);
        }, 1000);
    }

    function proceedWithTicket(dt) {
        setTimeout(() => {
            loadingOverlay.classList.remove('active');
            loadingText.textContent = "Traitement en cours...";
            renderTicket(dt, true);
        }, 800);
    }
}

// Generate PDF ticket directly (no modal)
function renderTicket(data, autoDownload = false) {
    // Generate Barcode String and handle state
    const barcodeStr = data.barcode || `AB-${Math.floor(100000 + Math.random() * 900000)}`;

    // Save to user account if it's new
    if (!data.barcode) {
        data.barcode = barcodeStr;
        data.status = 'valid';
        localStorage.setItem('amal_user_ticket', JSON.stringify(data));
    }

    // Format date
    let formattedDate = data.date;
    if (data.date && data.date.includes('-')) {
        const parts = data.date.split('-');
        formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    // Generate QR code off-screen, then build PDF
    const qrContainer = document.getElementById('qrcode-hidden');
    if (qrContainer) {
        qrContainer.innerHTML = '';
        new QRCode(qrContainer, {
            text: barcodeStr,
            width: 200,
            height: 200,
            colorDark: "#000000",
            colorLight: "#ffffff",
            correctLevel: QRCode.CorrectLevel.H
        });
    }

    // Wait for QR code canvas to render, then build PDF
    setTimeout(() => {
        buildTicketPDF(data, barcodeStr, formattedDate, qrContainer);
    }, 600);
}

function buildTicketPDF(data, barcodeStr, formattedDate, qrContainer) {
    const { jsPDF } = window.jspdf;

    // Compact ticket size: 80mm x 180mm
    const pageW = 80;
    const pageH = 180;
    const doc = new jsPDF({ unit: 'mm', format: [pageW, pageH] });

    const margin = 5;
    const contentW = pageW - margin * 2;
    let y = 0;

    // ─── HEADER: Orange gradient bar ───
    doc.setFillColor(255, 107, 0);
    doc.rect(0, 0, pageW, 22, 'F');

    // Darker orange accent strip
    doc.setFillColor(232, 95, 0);
    doc.rect(0, 20, pageW, 2, 'F');

    // Logo text
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(255, 255, 255);
    doc.text('AmalBus', pageW / 2, 9, { align: 'center' });

    doc.setFontSize(6);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(255, 240, 220);
    doc.text('AGADIR MOBILITÉ • TICKET DE TRANSPORT', pageW / 2, 14, { align: 'center' });

    // Status badge
    if (data.status === 'used') {
        doc.setFillColor(239, 68, 68);
        doc.roundedRect(pageW / 2 - 10, 16, 20, 4, 1, 1, 'F');
        doc.setFontSize(5);
        doc.setTextColor(255, 255, 255);
        doc.text('UTILISÉ', pageW / 2, 18.8, { align: 'center' });
    } else {
        doc.setFillColor(16, 185, 129);
        doc.roundedRect(pageW / 2 - 8, 16, 16, 4, 1, 1, 'F');
        doc.setFontSize(5);
        doc.setTextColor(255, 255, 255);
        doc.text('VALIDE', pageW / 2, 18.8, { align: 'center' });
    }

    y = 26;

    // ─── LIGNE PILL ───
    doc.setFillColor(255, 107, 0);
    const ligneText = data.ligne || 'Ligne --';
    const pillW = doc.getTextWidth(ligneText) * 0.35 + 10;
    doc.roundedRect(pageW / 2 - pillW / 2, y, pillW, 6, 2, 2, 'F');
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text(ligneText, pageW / 2, y + 4.2, { align: 'center' });

    y += 10;

    // ─── ROUTE INFO TABLE ───
    doc.setDrawColor(230, 230, 230);

    const rows = [
        { label: 'Du', value: data.depart || '---' },
        { label: 'À', value: data.arrivee || '---' },
        { label: 'Date/Heure', value: `${formattedDate}  ${data.heure || ''}` },
        { label: 'Prix', value: `${data.total || '0.00'} DHS` },
        { label: 'Nombre de billets', value: `${data.qty || '1'}` },
    ];

    // Add Payment Info
    if (data.paymentMethod === 'paypal') {
        rows.push({ label: 'Paiement', value: 'PAYPAL' });
    } else if (data.cardLast4) {
        rows.push({ label: 'Paiement', value: `${data.cardBrand || 'CARTE'} (**** ${data.cardLast4})` });
        rows.push({ label: 'Titulaire', value: (data.cardHolder || '---').toUpperCase() });
    }

    if (data.siege) {
        rows.push({ label: 'Siège', value: `N° ${data.siege}` });
    }

    rows.forEach((row, i) => {
        // Alternate row background
        if (i % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, y, contentW, 7, 'F');
        }

        // Dotted bottom border
        doc.setDrawColor(235, 235, 235);
        doc.setLineDashPattern([0.5, 0.5], 0);
        doc.line(margin, y + 7, margin + contentW, y + 7);
        doc.setLineDashPattern([], 0);

        // Label
        doc.setFontSize(6);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(130, 130, 130);
        doc.text(row.label, margin + 2, y + 4.5);

        // Value
        doc.setFontSize(7);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(30, 30, 30);
        doc.text(row.value, margin + contentW - 2, y + 4.5, { align: 'right' });

        y += 7;
    });

    y += 4;

    // ─── DASHED SEPARATOR (tear line effect) ───
    doc.setDrawColor(200, 200, 200);
    doc.setLineDashPattern([1.5, 1], 0);
    doc.line(margin, y, margin + contentW, y);
    doc.setLineDashPattern([], 0);

    // Semicircle notches on edges
    doc.setFillColor(247, 249, 252);
    doc.circle(0, y, 3, 'F');
    doc.circle(pageW, y, 3, 'F');

    y += 5;

    // ─── BARCODE ID ───
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 107, 0);
    doc.text(barcodeStr, pageW / 2, y, { align: 'center' });

    y += 5;

    // ─── QR CODE ───
    const qrCanvas = qrContainer ? qrContainer.querySelector('canvas') : null;
    if (qrCanvas) {
        const qrDataUrl = qrCanvas.toDataURL('image/png');
        const qrSize = 28;
        const qrX = (pageW - qrSize) / 2;

        // White background for QR
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(230, 230, 230);
        doc.roundedRect(qrX - 2, y - 1, qrSize + 4, qrSize + 4, 2, 2, 'FD');

        doc.addImage(qrDataUrl, 'PNG', qrX, y, qrSize, qrSize);
        y += qrSize + 5;
    }

    // ─── FOOTER INSTRUCTION ───
    doc.setFontSize(5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(160, 160, 160);
    doc.text('Présentez ce QR code au contrôleur pour validation', pageW / 2, y, { align: 'center' });

    y += 3;
    doc.text('Billet enregistré dans votre compte • Non remboursable', pageW / 2, y, { align: 'center' });

    y += 5;

    // ─── BOTTOM BAR ───
    doc.setFillColor(26, 26, 26);
    doc.rect(0, y, pageW, 8, 'F');
    doc.setFontSize(4.5);
    doc.setTextColor(180, 180, 180);
    doc.text('© 2026 Amal Bus Agadir — Tous droits réservés', pageW / 2, y + 5, { align: 'center' });

    // ─── SAVE PDF ───
    doc.save(`Billet_AmalBus_${barcodeStr}.pdf`);

    // Show success toast
    showTicketToast(barcodeStr);
}

// Simple success toast notification
function showTicketToast(barcode, message = "Billet PDF téléchargé !") {
    const toast = document.createElement('div');
    toast.id = 'ticket-toast';
    toast.innerHTML = `
        <div style="
            position: fixed; bottom: 30px; right: 30px; z-index: 9999;
            background: linear-gradient(135deg, #065f46, #047857);
            color: white; padding: 16px 24px; border-radius: 12px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
            display: flex; align-items: center; gap: 12px;
            font-family: 'Inter', sans-serif;
            animation: slideInToast 0.4s ease-out;
            max-width: 380px;
        ">
            <i class="fa-solid fa-circle-check" style="font-size: 1.5rem;"></i>
            <div>
                <div style="font-weight: 700; font-size: 0.95rem;">${message}</div>
                <div style="font-size: 0.8rem; opacity: 0.85; margin-top: 2px;">${barcode} • Vérifiez vos téléchargements</div>
            </div>
        </div>
    `;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.4s ease';
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

function generateStudentReceiptPDF(data) {
    const { jsPDF } = window.jspdf;

    // Premium Vertical Card: 80mm x 160mm
    const pageW = 80;
    const pageH = 160;
    const doc = new jsPDF('p', 'mm', [pageW, pageH]);

    const margin = 8;
    
    // ─── BACKGROUND ───
    // Premium Deep Dark Navy
    doc.setFillColor(10, 18, 30); 
    doc.rect(0, 0, pageW, pageH, 'F');

    // Decorative "Hologram" Background Effect (Subtle mesh of lines)
    doc.setDrawColor(20, 30, 45);
    doc.setLineWidth(0.1);
    for(let i=0; i<pageH; i+=4) {
        doc.line(0, i, pageW, i + 10);
    }
    for(let i=0; i<pageW; i+=4) {
        doc.line(i, 0, i + 10, pageH);
    }

    // ─── TOP HEADER (Restored to Original Style) ───
    // Darkest Navy for logo area
    doc.setFillColor(10, 15, 25);
    doc.rect(0, 0, pageW, 15, 'F');
    
    // Build PDF directly (No delay needed since QR code was removed)
    buildStudentPDF(doc, data, pageW, pageH, margin);
}

function buildStudentPDF(doc, data, pageW, pageH, margin) {
    // ─── TOP HEADER ───
    // Thick Orange Separator
    doc.setFillColor(255, 107, 0); 
    doc.rect(0, 15, pageW, 1.2, 'F');

    // Logo & Identity
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text('AMAL BUS', pageW / 2, 10, { align: 'center' });
    
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(180, 185, 200);
    doc.text('AGADIR MOBILITÉ', pageW / 2, 14, { align: 'center' });

    // Subtitle: RECHARGE DE CARTE (Big & Thick Underline)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(255, 107, 0);
    doc.text('RECHARGE DE CARTE', pageW / 2, 24, { align: 'center' });
    doc.rect(pageW / 2 - 22, 26, 44, 1, 'F'); 


    // ─── USER INFORMATION ───
    const startY = 38;
    const labelColor = [100, 120, 150];
    const valueColor = [255, 255, 255];
    const lineSpacing = 12;

    const drawInfo = (label, value, y) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(6.5);
        doc.setTextColor(...labelColor);
        doc.text(label.toUpperCase() + ':', margin, y);
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(...valueColor);
        doc.text(value || '---', margin, y + 5);
    };

    drawInfo('Nom et prénom', `${data.prenom || ''} ${data.nom || ''}`.trim(), startY);
    drawInfo('Numéro de carte', data.carte || '0000000', startY + lineSpacing);
    drawInfo('Type', 'normal', startY + lineSpacing * 2);
    drawInfo('Date de début', '01/05/2026', startY + lineSpacing * 3);
    drawInfo('Date d\'expiration', '31/05/2026', startY + lineSpacing * 4);
    drawInfo('Montant réglé', `${data.montant || '90'} DHS`, startY + lineSpacing * 5);

    if (data.cardLast4) {
        drawInfo('Paiement', `${data.cardBrand || 'CARTE'} (**** ${data.cardLast4})`, startY + lineSpacing * 6);
    } else if (data.paymentMethod === 'paypal') {
        drawInfo('Paiement', 'PAYPAL', startY + lineSpacing * 6);
    }

    // ─── PREMIUM FOOTER ───
    const footerY = 135;

    // Bottom Decorative Bar
    doc.setFillColor(15, 25, 40);
    doc.rect(0, footerY, pageW, pageH - footerY, 'F');
    
    // Thin Orange Top Border for Footer
    doc.setFillColor(255, 107, 0);
    doc.rect(0, footerY, pageW, 0.5, 'F');

    // Serial Number
    const serial = `SN ${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(80, 100, 130);
    doc.text(serial, pageW - margin, footerY + 5, { align: 'right' });

    // Footer Info
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 107, 0);
    doc.text('VALIDITÉ: 2025/2026', margin, footerY + 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(6);
    doc.setTextColor(100, 115, 140);
    doc.text('Cette carte est strictement personnelle.', margin, footerY + 20);

    // ─── SAVE ───
    const safeCardNum = (data.carte || 'Card').replace(/[^a-z0-9]/gi, '_');
    doc.save(`Carte_Etudiant_AmalBus_${safeCardNum}.pdf`);
    showTicketToast(`ID-${data.carte}`, "Carte Étudiant Premium générée !");
}

function openPaymentCardModal(mode) {
    // mode = 'student' or a ticketData object
    if (mode !== 'student') {
        window._pendingTicketData = mode;
        window._pendingStudentCallback = null;
    }

    // Reset the card form
    const form = document.getElementById('payment-card-form');
    if (form) form.reset();

    // Reset previews
    const prevNum = document.getElementById('preview-card-number');
    if (prevNum) prevNum.textContent = '\u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022 \u2022\u2022\u2022\u2022';
    const prevName = document.getElementById('preview-card-name');
    if (prevName) prevName.textContent = 'NOM DU PORTEUR';
    const prevExp = document.getElementById('preview-card-expiry');
    if (prevExp) prevExp.textContent = 'MM/AAAA';
    const brandIcon = document.getElementById('card-brand-icon');
    if (brandIcon) brandIcon.innerHTML = '<i class="fa-brands fa-cc-visa"></i>';

    // Open modal
    document.getElementById('payment-card-modal').classList.add('active');
}

function initLiveTracking() {
    const mapContainer = document.getElementById('bus-map');
    const lineSelector = document.getElementById('tracking-line-selector');
    if (!mapContainer || !lineSelector) return;

    const agadirCenter = [30.4278, -9.5981];
    const map = L.map('bus-map').setView(agadirCenter, 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    const busIcon = L.divIcon({
        className: 'bus-marker-icon',
        html: '<div class="bus-marker-inner"><i class="fa-solid fa-bus"></i></div>',
        iconSize: [30, 30]
    });

    const routes = {
        L1: [[30.420, -9.590], [30.4175, -9.585], [30.415, -9.580]], // Hassan II to Al Batoir
        L2: [[30.416, -9.583], [30.423, -9.571], [30.430, -9.560]], // Wilaya to Hay Mohammadi
        L3: [[30.416, -9.583], [30.405, -9.569], [30.395, -9.555]], // Wilaya to Houda
        L5: [[30.416, -9.583], [30.410, -9.531], [30.405, -9.480]], // Wilaya to Drarga
        L6: [[30.407, -9.560], [30.386, -9.547], [30.365, -9.535]], // Université to Inezgane
        L7: [[30.407, -9.560], [30.393, -9.557], [30.380, -9.555]], // Université to Bensergao
        L8: [[30.409, -9.580], [30.427, -9.610], [30.446, -9.641]], // Souk El Had to Anza
        L9: [[30.365, -9.535], [30.385, -9.507], [30.405, -9.480]], // Inezgane to Drarga
        L11: [[30.416, -9.583], [30.390, -9.559], [30.365, -9.535]], // Wilaya to Inezgane
        L12: [[30.426, -9.616], [30.405, -9.565], [30.385, -9.515]], // Marina to Tikiouine
        L13: [[30.365, -9.535], [30.352, -9.517], [30.340, -9.500]], // Inezgane to Ait Melloul
        L14: [[30.365, -9.535], [30.355, -9.512], [30.345, -9.490]], // Inezgane to Kasbat Tahar
        L15: [[30.390, -9.520], [30.377, -9.527], [30.365, -9.535]], // Tilila to Inezgane
        L16: [[30.416, -9.583], [30.403, -9.551], [30.390, -9.520]], // Wilaya to Adrar
        L20: [[30.365, -9.535], [30.330, -9.482], [30.295, -9.430]], // Inezgane to El Klea
        L21: [[30.365, -9.535], [30.330, -9.482], [30.295, -9.430]], // Inezgane to El Klea
        L22: [[30.416, -9.583], [30.400, -9.549], [30.385, -9.515]], // Wilaya to Tikiouine
        L23: [[30.365, -9.535], [30.347, -9.502], [30.330, -9.470]], // Inezgane to Lamzar
        L26: [[30.416, -9.583], [30.390, -9.559], [30.365, -9.535]], // Wilaya to Inezgane
        L28: [[30.400, -9.590], [30.390, -9.545], [30.380, -9.500]], // Agadir Bay to Ait Taoukt
        L37: [[30.365, -9.535], [30.347, -9.467], [30.330, -9.400]], // Inezgane to Aéroport
        L95: [[30.416, -9.583], [30.378, -9.541], [30.340, -9.500]], // Wilaya to Ait Melloul
        L97: [[30.416, -9.583], [30.390, -9.559], [30.365, -9.535]], // Wilaya to Inezgane
        L98: [[30.426, -9.616], [30.395, -9.575], [30.365, -9.535]], // Port to Inezgane
        L31: [[30.409, -9.580], [30.454, -9.610], [30.500, -9.640]], // Souk El Had to Imimmiki
        L32: [[30.410, -9.585], [30.475, -9.647], [30.540, -9.710]], // Place Salam to Taghazout
        L33: [[30.410, -9.585], [30.555, -9.702], [30.700, -9.820]], // Place Salam to Tamri
        L36: [[30.365, -9.535], [30.380, -9.372], [30.395, -9.210]], // Inezgane to Oulad Teima
        L38: [[30.365, -9.535], [30.392, -9.487], [30.420, -9.440]], // Inezgane to Haliopolis
        L40: [[30.365, -9.535], [30.287, -9.452], [30.210, -9.370]], // Inezgane to Biougra
        L43: [[30.210, -9.370], [30.140, -9.260], [30.070, -9.150]]  // Biougra to Ait Baha
    };

    const lineColors = {
        L1: '#FF6B00', L2: '#10b981', L3: '#3b82f6', L5: '#f43f5e',
        L6: '#8b5cf6', L7: '#f59e0b', L8: '#14b8a6', L9: '#ec4899',
        L11: '#6366f1', L12: '#84cc16', L13: '#06b6d4', L14: '#d946ef',
        L15: '#f97316', L16: '#059669', L20: '#dc2626', L21: '#4f46e5',
        L22: '#2563eb', L23: '#7c3aed', L26: '#db2777', L28: '#ea580c',
        L31: '#16a34a', L32: '#2563eb', L33: '#4f46e5', L36: '#9333ea',
        L37: '#c026d3', L38: '#e11d48', L40: '#f59e0b', L43: '#10b981',
        L95: '#3b82f6', L97: '#f43f5e', L98: '#8b5cf6'
    };

    const busStatus = [
        { id: 'all', name: 'Toutes les Lignes', status: 'Total: 31 Bus', type: 'info' },
        { id: 'L1', name: 'Ligne 1: Hassan II - Al Batoir', status: 'En service', eta: '5 min', type: 'on-time' },
        { id: 'L2', name: 'Ligne 2: Wilaya - Hay Mohammadi', status: 'En service', eta: '8 min', type: 'on-time' },
        { id: 'L3', name: 'Ligne 3: Wilaya - Houda', status: 'En service', eta: '12 min', type: 'on-time' },
        { id: 'L5', name: 'Ligne 5: Wilaya - Drarga', status: 'En service', eta: '3 min', type: 'on-time' },
        { id: 'L6', name: 'Ligne 6: Université - Inezgane', status: 'En service', eta: '15 min', type: 'on-time' },
        { id: 'L7', name: 'Ligne 7: Université - Bensergao', status: 'En service', eta: '6 min', type: 'on-time' },
        { id: 'L8', name: 'Ligne 8: Souk El Had - Anza El Oulia', status: 'En service', eta: '10 min', type: 'on-time' },
        { id: 'L9', name: 'Ligne 9: Souk Inezgane - Drarga', status: 'En service', eta: '22 min', type: 'on-time' },
        { id: 'L11', name: 'Ligne 11: Wilaya - Inezgane (Tarrast)', status: 'En service', eta: '2 min', type: 'on-time' },
        { id: 'L12', name: 'Ligne 12: Marina - Tikiouine', status: 'En service', eta: '18 min', type: 'on-time' },
        { id: 'L13', name: 'Ligne 13: Gare Inezgane - Ait Melloul (Arkana)', status: 'En service', eta: '7 min', type: 'on-time' },
        { id: 'L14', name: 'Ligne 14: Gare Inezgane - Kasbat Tahar', status: 'En service', eta: '11 min', type: 'on-time' },
        { id: 'L15', name: 'Ligne 15: Tilila - Souk Inezgane', status: 'En service', eta: '4 min', type: 'on-time' },
        { id: 'L16', name: 'Ligne 16: Wilaya - Adrar', status: 'En service', eta: '14 min', type: 'on-time' },
        { id: 'L20', name: 'Ligne 20: Gare Inezgane - El Klea', status: 'En service', eta: '9 min', type: 'on-time' },
        { id: 'L21', name: 'Ligne 21: Gare Inezgane - El Klea', status: 'En service', eta: '16 min', type: 'on-time' },
        { id: 'L22', name: 'Ligne 22: Wilaya - Tikiouine', status: 'En service', eta: '13 min', type: 'on-time' },
        { id: 'L23', name: 'Ligne 23: Gare Inezgane - Lamzar', status: 'En service', eta: '25 min', type: 'on-time' },
        { id: 'L26', name: 'Ligne 26: Wilaya - Gare Inezgane', status: 'En service', eta: '5 min', type: 'on-time' },
        { id: 'L28', name: 'Ligne 28: Agadir Bay - Ait Taoukt', status: 'En service', eta: '20 min', type: 'on-time' },
        { id: 'L37', name: 'Ligne 37: Souk Inezgane - Aéroport Al Massira', status: 'En service', eta: '19 min', type: 'on-time' },
        { id: 'L95', name: 'Ligne 95: Wilaya - Ait Melloul', status: 'En service', eta: '6 min', type: 'on-time' },
        { id: 'L97', name: 'Ligne 97: Wilaya - Souk Inezgane', status: 'En service', eta: '8 min', type: 'on-time' },
        { id: 'L98', name: 'Ligne 98: Port - Gare Inezgane', status: 'En service', eta: '12 min', type: 'on-time' },
        { id: 'L31', name: 'Ligne 31: Souk El Had - Imimmiki', status: 'En service', eta: '2 min', type: 'on-time' },
        { id: 'L32', name: 'Ligne 32: Place Salam - Taghazout', status: 'En service', eta: '30 min', type: 'on-time' },
        { id: 'L33', name: 'Ligne 33: Place Salam - Tamri', status: 'En service', eta: '45 min', type: 'on-time' },
        { id: 'L36', name: 'Ligne 36: Inezgane - Oulad Teima', status: 'En service', eta: '22 min', type: 'on-time' },
        { id: 'L38', name: 'Ligne 38: Inezgane - Haliopolis', status: 'En service', eta: '28 min', type: 'on-time' },
        { id: 'L40', name: 'Ligne 40: Inezgane - Biougra', status: 'En service', eta: '35 min', type: 'on-time' },
        { id: 'L43', name: 'Ligne 43: Biougra - Ait Baha', status: 'En service', eta: '55 min', type: 'on-time' }
    ];

    // Clear and build sidebar
    lineSelector.innerHTML = '';
    busStatus.forEach(bus => {
        const btn = document.createElement('button');
        btn.className = `line-btn ${bus.id === 'all' ? 'active' : ''}`;
        btn.dataset.line = bus.id;
        
        let statusHtml = `<span class="v-status ${bus.type}">${bus.status}</span>`;
        if (bus.eta) {
            statusHtml = `<span class="v-status ${bus.type}">${bus.status} • <b style="color: var(--primary)">ETA: ${bus.eta}</b></span>`;
        }
        if (bus.id === 'all') {
            statusHtml = `<span class="v-status">${bus.status}</span>`;
        }

        btn.innerHTML = `
            <div class="btn-info">
                <b>${bus.name}</b>
                ${statusHtml}
            </div>
        `;
        lineSelector.appendChild(btn);
    });

    let activeItems = [];

    function draw(line, showLabels = false) {
        const coords = routes[line];
        if (!coords) return;
        
        const color = lineColors[line] || '#FF6B00';
        
        // Add a white casing for the polyline to make it pop
        const casing = L.polyline(coords, {
            color: 'white',
            weight: 8,
            opacity: 0.6,
            lineCap: 'round',
            lineJoin: 'round'
        }).addTo(map);

        const pl = L.polyline(coords, { 
            color: color, 
            weight: 5,
            opacity: 0.9,
            lineCap: 'round',
            lineJoin: 'round',
            smoothFactor: 1.5
        }).addTo(map);
        
        const bus = L.marker(coords[0], { icon: busIcon }).addTo(map);
        
        // Add specific color to the bus marker
        setTimeout(() => {
            const markerEl = bus.getElement();
            if (markerEl) {
                const inner = markerEl.querySelector('.bus-marker-inner');
                if (inner) inner.style.background = color;
            }
        }, 10);

        activeItems.push(casing, pl, bus);

        // Remove tooltips and instead place specific markers for the start and end of the route
        if (showLabels) {
            coords.forEach(coord => {
                const marker = L.marker(coord, { icon: busIcon }).addTo(map);
                activeItems.push(marker);
            });
        }

        let pos = 0;
        const interval = setInterval(() => {
            pos = (pos + 1) % coords.length;
            bus.setLatLng(coords[pos]);
        }, 3000);
        activeItems.push(interval);
    }

    const etaList = document.getElementById('eta-list');

    const buttons = lineSelector.querySelectorAll('.line-btn');
    buttons.forEach(btn => {
        btn.onclick = () => {
            buttons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeItems.forEach(item => {
                if (typeof item === 'number') clearInterval(item);
                else map.removeLayer(item);
            });
            activeItems = [];
            
            if (btn.dataset.line === 'all') {
                Object.keys(routes).forEach(r => draw(r, false));
                map.setView(agadirCenter, 12);
                if (etaList) {
                    etaList.innerHTML = `
                        <h4>Les Places Principales</h4>
                        <div class="eta-item"><span>Place Inezgane</span></div>
                        <div class="eta-item"><span>Wilaya Centre</span></div>
                        <div class="eta-item"><span>Place El Amal</span></div>
                        <div class="eta-item"><span>Université Ibn Zohr</span></div>
                    `;
                }
            } else {
                draw(btn.dataset.line, true);
                const coords = routes[btn.dataset.line];
                if (coords && coords.length > 0) {
                    const polylineBounds = L.polyline(coords).getBounds();
                    map.fitBounds(polylineBounds, { padding: [50, 50], maxZoom: 15 });
                }

                if (etaList) {
                    const busInfo = busStatus.find(b => b.id === btn.dataset.line);
                    if (busInfo && busInfo.name.includes(':')) {
                        const parts = busInfo.name.split(':')[1].split('-');
                        let html = `<h4>Trajet (${btn.dataset.line})</h4>`;
                        parts.forEach((p, idx) => {
                            let icon = idx === 0 ? '<i class="fa-solid fa-location-dot"></i>' : '<i class="fa-solid fa-flag-checkered"></i>';
                            html += `<div class="eta-item"><span>${icon} ${p.trim()}</span></div>`;
                        });
                        etaList.innerHTML = html;
                    }
                }
            }
        };
    });

    // Initial draw
    Object.keys(routes).forEach(r => draw(r, false));
    
    if (etaList) {
        etaList.innerHTML = `
            <h4>Les Places Principales</h4>
            <div class="eta-item"><span>Place Inezgane</span></div>
            <div class="eta-item"><span>Wilaya Centre</span></div>
            <div class="eta-item"><span>Place El Amal</span></div>
            <div class="eta-item"><span>Université Ibn Zohr</span></div>
        `;
    }

    setInterval(() => {
        const now = new Date();
        const liveTimeEl = document.getElementById('live-time');
        if (liveTimeEl) liveTimeEl.textContent = now.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    }, 1000);
}

