const translations = {
    ur: {
        nav_home: "ہوم",
        nav_schemes: "اسکیمیں",
        nav_about: "ہمارے بارے میں",
        nav_contact: "رابطہ کریں",
        toggle_btn: "English Translator",
        hero_title: "پنجاب حکومت کی تمام فلاحی اسکیموں کا پورٹل",
        hero_subtitle: "پنجاب حکومت کی تمام فلاحی اسکیموں کی مکمل معلومات ایک جگہ",
        search_placeholder: "اسکیم کا نام تلاش کریں...",
        filter_all: "تمام اسکیمیں",
        filter_active: "فعال",
        filter_closed: "بند",
        view_details: "تفصیل دیکھیں",
        footer_about_title: "پنجاب اسکیم پورٹل",
        footer_about_text: "پنجاب حکومت کی جانب سے عوام کی فلاح و بہبود کے لیے شروع کیے گئے منصوبوں کی آگاہی کا سرکاری پلیٹ فارم۔",
        footer_links_title: "فوری روابط",
        footer_privacy: "پرائیویسی پالیسی",
        footer_disclaimer: "ڈس کلیمر",
        footer_contact_title: "رابطہ معلومات",
        launch_date_label: "تاریخ آغاز: ",
        status_active: "فعال",
        status_closed: "بند",
        eligibility_label: "اہلیت کا معیار",
        documents_label: "مطلوبہ دستاویزات",
        apply_label: "اپلائی کرنے کا طریقہ",
        back_btn: "واپس ہوم پیج",
        latest_update: "تازہ ترین اپ ڈیٹ:",
        syncing: "ڈیٹا سنکرونائز ہو رہا ہے...",
        synced: "ڈیٹا اپ ٹو ڈیٹ ہے"
    },
    en: {
        nav_home: "Home",
        nav_schemes: "Schemes",
        nav_about: "About Us",
        nav_contact: "Contact",
        toggle_btn: "اردو ٹرانسلیٹر",
        hero_title: "Punjab Government Welfare Schemes Portal",
        hero_subtitle: "Complete information about all Punjab Government welfare schemes in one place",
        search_placeholder: "Search schemes by name...",
        filter_all: "All Schemes",
        filter_active: "Active",
        filter_closed: "Closed",
        view_details: "View Details",
        footer_about_title: "Punjab Scheme Portal",
        footer_about_text: "Official platform for awareness of welfare projects initiated by the Government of Punjab.",
        footer_links_title: "Quick Links",
        footer_privacy: "Privacy Policy",
        footer_disclaimer: "Disclaimer",
        footer_contact_title: "Contact Info",
        launch_date_label: "Launch Date: ",
        status_active: "Active",
        status_closed: "Closed",
        eligibility_label: "Eligibility Criteria",
        documents_label: "Required Documents",
        apply_label: "How to Apply",
        back_btn: "Back to Home",
        latest_update: "Latest Update:",
        syncing: "Syncing data...",
        synced: "Data is up to date"
    }
};

let schemesData = [];
let currentLang = localStorage.getItem('site_lang') || 'ur';

document.addEventListener('DOMContentLoaded', () => {
    init();
});

async function init() {
    updateLanguageUI();
    await fetchSchemes();
    setupEventListeners();

    // Simulate periodic update check (e.g., every 60 seconds)
    setInterval(fetchSchemes, 60000);
}

async function fetchSchemes() {
    const syncEl = document.getElementById('sync-status');
    syncEl.classList.remove('synced');
    syncEl.innerHTML = `<i class="fas fa-circle-notch fa-spin"></i> <span>${translations[currentLang].syncing}</span>`;

    try {
        let data;
        // Check if data is already loaded via <script> tag (to bypass CORS on local files)
        if (window.allSchemesData) {
            data = window.allSchemesData;
        } else {
            // Fallback to fetch for environments that support it
            const response = await fetch('data/schemes.json');
            data = await response.json();
        }

        // If data has changed, re-render
        if (JSON.stringify(schemesData) !== JSON.stringify(data)) {
            schemesData = data;
            renderSchemes(getFilteredSchemes());
            updateTicker();
        }

        setTimeout(() => {
            syncEl.classList.add('synced');
            syncEl.innerHTML = `<i class="fas fa-check-circle"></i> <span>${translations[currentLang].synced}</span>`;
        }, 1000);

    } catch (error) {
        console.error("Error fetching schemes:", error);
        syncEl.innerHTML = `<i class="fas fa-exclamation-triangle"></i> <span style="color:red">Loading Error</span>`;

        // Final fallback to hardcoded list if everything fails
        if (schemesData.length === 0) {
            schemesData = getFallbackData();
            renderSchemes(getFilteredSchemes());
        }
    }
}

function getFallbackData() {
    return [
        {
            "id": 1,
            "status": "active",
            "date": "2024-03-15",
            "name": { "ur": "روشن گھرانہ پروگرام", "en": "Roshan Gharana Program" },
            "shortDesc": { "ur": "سولر پینلز کی فراہمی۔", "en": "Solar panel provision." },
            "details": { "ur": "تفصیلات جلد دستیاب ہوں گی۔", "en": "Details coming soon." },
            "eligibility": { "ur": "پنجاب کا ڈومیسائل۔", "en": "Punjab Domicile." },
            "documents": { "ur": "شناختی کارڈ۔", "en": "CNIC." },
            "applyMethod": { "ur": "آن لائن اپلائی کریں۔", "en": "Apply online." }
        }
    ];
}

function updateTicker() {
    const ticker = document.getElementById('update-ticker');
    const latestSchemes = [...schemesData].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 3);

    const tickerText = latestSchemes.map(s => {
        return `${s.name[currentLang]} (${s.status === 'active' ? translations[currentLang].status_active : translations[currentLang].status_closed})... `;
    }).join(' | ');

    ticker.textContent = tickerText;
}

function updateLanguageUI() {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ur' ? 'rtl' : 'ltr';
    document.body.className = `lang-${currentLang}`;

    // Update all translatable elements
    document.querySelectorAll('[data-translate]').forEach(el => {
        const key = el.getAttribute('data-translate');
        if (translations[currentLang][key]) {
            el.textContent = translations[currentLang][key];
        }
    });

    // Update placeholders
    document.querySelectorAll('[data-translate-placeholder]').forEach(el => {
        const key = el.getAttribute('data-translate-placeholder');
        if (translations[currentLang][key]) {
            el.placeholder = translations[currentLang][key];
        }
    });

    renderSchemes(getFilteredSchemes());
}

function setupEventListeners() {
    // Language Toggle
    document.getElementById('lang-toggle').addEventListener('click', () => {
        currentLang = currentLang === 'ur' ? 'en' : 'ur';
        localStorage.setItem('site_lang', currentLang);
        updateLanguageUI();
    });

    // Search
    document.getElementById('search-input').addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        renderSchemes(getFilteredSchemes(query));
    });

    // Filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderSchemes(getFilteredSchemes());
        });
    });
}

function getFilteredSchemes(searchQuery = '') {
    const activeFilter = document.querySelector('.filter-btn.active').getAttribute('data-filter');
    const query = searchQuery || document.getElementById('search-input').value.toLowerCase();

    return schemesData.filter(scheme => {
        const matchesFilter = activeFilter === 'all' || scheme.status === activeFilter;
        const nameMatch = scheme.name[currentLang].toLowerCase().includes(query);
        const descMatch = scheme.shortDesc[currentLang].toLowerCase().includes(query);
        return matchesFilter && (nameMatch || descMatch);
    });
}

function renderSchemes(data) {
    const grid = document.getElementById('schemes-grid');
    const template = document.getElementById('scheme-card-template');
    grid.innerHTML = '';

    data.forEach(scheme => {
        const clone = template.content.cloneNode(true);
        const card = clone.querySelector('.scheme-card');

        card.querySelector('.scheme-name').textContent = scheme.name[currentLang];
        card.querySelector('.scheme-desc').textContent = scheme.shortDesc[currentLang];

        const badge = card.querySelector('.status-badge');
        badge.textContent = translations[currentLang][`status_${scheme.status}`];
        badge.className = `status-badge status-${scheme.status}`;

        card.querySelector('.launch-date').textContent = `${translations[currentLang].launch_date_label} ${scheme.date}`;

        const viewBtn = card.querySelector('.view-btn');
        viewBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showSchemeDetails(scheme);
        });

        grid.appendChild(clone);
    });

    if (data.length === 0) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; padding: 2rem;">No schemes found.</p>`;
    }
}

function showSchemeDetails(scheme) {
    // Create a detail view overlay or navigate
    // For this requirement, we will dynamically replace the main content or show an overlay.
    // Let's create an overlay for a smooth UX as requested.

    const overlay = document.createElement('div');
    overlay.className = 'details-overlay';
    overlay.style = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: white; z-index: 2000; overflow-y: auto;
        padding: 2rem; animation: slideIn 0.4s ease forwards;
        direction: ${currentLang === 'ur' ? 'rtl' : 'ltr'};
    `;

    overlay.innerHTML = `
        <div class="container" style="max-width: 800px; margin: 0 auto;">
            <button id="close-details" class="view-btn" style="margin-bottom: 2rem; background: var(--navy-blue);">
                <i class="fas fa-${currentLang === 'ur' ? 'arrow-right' : 'arrow-left'}"></i> ${translations[currentLang].back_btn}
            </button>
            <div style="background: var(--light-blue); padding: 2rem; border-radius: 20px; box-shadow: var(--shadow); margin-bottom: 2rem;">
                <span class="status-badge status-${scheme.status}" style="display: inline-block; margin-bottom: 1rem;">
                    ${translations[currentLang][`status_${scheme.status}`]}
                </span>
                <h1 style="color: var(--primary-green); margin-bottom: 0.5rem;">${scheme.name[currentLang]}</h1>
                <p style="color: var(--text-muted);">${translations[currentLang].launch_date_label} ${scheme.date}</p>
            </div>

            <div class="accordion-section">
                <div class="accordion-item">
                    <h3 class="accordion-header active" onclick="toggleAccordion(this)">
                        ${currentLang === 'ur' ? 'تفصیل' : 'Full Details'}
                    </h3>
                    <div class="accordion-content show">
                        <p>${scheme.details[currentLang]}</p>
                    </div>
                </div>

                <div class="accordion-item">
                    <h3 class="accordion-header" onclick="toggleAccordion(this)">
                        ${translations[currentLang].eligibility_label}
                    </h3>
                    <div class="accordion-content">
                        <p>${scheme.eligibility[currentLang]}</p>
                    </div>
                </div>

                <div class="accordion-item">
                    <h3 class="accordion-header" onclick="toggleAccordion(this)">
                        ${translations[currentLang].documents_label}
                    </h3>
                    <div class="accordion-content">
                        <p>${scheme.documents[currentLang]}</p>
                    </div>
                </div>

                <div class="accordion-item">
                    <h3 class="accordion-header" onclick="toggleAccordion(this)">
                        ${translations[currentLang].apply_label}
                    </h3>
                    <div class="accordion-content">
                        <p>${scheme.applyMethod[currentLang]}</p>
                        <br>
                        ${scheme.status === 'active' ? `
                            <a href="https://punjab.gov.pk" target="_blank" class="view-btn" style="display: inline-block;">
                                ${currentLang === 'ur' ? 'سرکاری ویب سائٹ' : 'Official Website'}
                            </a>
                        ` : ''}
                    </div>
                </div>

                <div class="accordion-item">
                    <h3 class="accordion-header" onclick="toggleAccordion(this)">
                        ${currentLang === 'ur' ? 'رابطہ کی معلومات' : 'Contact Information'}
                    </h3>
                    <div class="accordion-content">
                        <p><strong>${currentLang === 'ur' ? 'ہیلپ لائن:' : 'Helpline:'}</strong> 0800-12345</p>
                        <p><strong>${currentLang === 'ur' ? 'ای میل:' : 'Email:'}</strong> schemes@punjab.gov.pk</p>
                    </div>
                </div>
            </div>
            
            <div style="margin-top: 3rem; text-align: center;">
                 <a href="https://wa.me/?text=Check this Punjab Scheme: ${scheme.name[currentLang]}" target="_blank" class="view-btn" style="background: #25D366; border: none;">
                    <i class="fab fa-whatsapp"></i> WhatsApp Share
                 </a>
            </div>
        </div>
        
        <style>
            @keyframes slideIn { from { transform: translateX(${currentLang === 'ur' ? '100%' : '-100%'}); } to { transform: translateX(0); } }
            .accordion-item { margin-bottom: 1rem; border: 1px solid var(--gray-medium); border-radius: 12px; overflow: hidden; }
            .accordion-header { background: var(--gray-light); padding: 1.25rem; font-size: 1.1rem; cursor: pointer; transition: 0.3s; color: var(--primary-green); display: flex; justify-content: space-between; align-items: center; }
            .accordion-header::after { content: '+'; font-size: 1.5rem; }
            .accordion-header.active::after { content: '-'; }
            .accordion-header:hover { background: #eee; }
            .accordion-content { padding: 0 1.5rem; max-height: 0; overflow: hidden; transition: max-height 0.3s ease-out; background: white; }
            .accordion-content.show { padding: 1.5rem; max-height: 1000px; }
        </style>
    `;

    document.body.style.overflow = 'hidden';
    document.body.appendChild(overlay);

    overlay.querySelector('#close-details').addEventListener('click', () => {
        overlay.style.animation = `slideOut 0.4s ease forwards`;
        setTimeout(() => {
            document.body.removeChild(overlay);
            document.body.style.overflow = 'auto';
        }, 400);
    });

    // Add slideOut keyframe
    const style = document.createElement('style');
    style.innerHTML = `@keyframes slideOut { from { transform: translateX(0); } to { transform: translateX(${currentLang === 'ur' ? '100%' : '-100%'}); } }`;
    document.head.appendChild(style);
}

// Global function for accordion
window.toggleAccordion = function (header) {
    header.classList.toggle('active');
    const content = header.nextElementSibling;
    content.classList.toggle('show');
};
