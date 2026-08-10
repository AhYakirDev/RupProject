/* ============================================
   PAGES.JS - BASELINE v1 Implementation
   All core functionality: Countries, Journey, Community, Quizzes, Preferences, Admin
   ============================================ */

let allCountries = [];
let userCountries = { visited: [], wantToVisit: [] };
let userPreferences = [];
let allPosts = [];
let currentCountryDetail = null;
let countriesFilters = { search: '', region: '', language: '', currency: '' };

function showError(message) {
    console.error('Error:', message);
    alert(`❌ ${message}`);
}

function showSuccess(message) {
    console.log('Success:', message);
    // Simple success feedback
}

function formatNumber(num) {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toString();
}

/* ==================== TAB NAVIGATION ==================== */

function switchTab(tabName) {
    // Hide all tabs, remove active class from buttons
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn[data-tab]').forEach(b => b.classList.remove('active'));

    // Show selected tab
    const activeTab = document.getElementById(`${tabName}-tab`);
    if (activeTab) activeTab.classList.add('active');

    const activeBtn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
    if (activeBtn) activeBtn.classList.add('active');

    // Load content for specific tabs
    switch(tabName) {
        case 'countries': renderCountriesTab(); break;
        case 'journey': loadJourneyPage(); break;
        case 'community': loadCommunityPage(); break;
        case 'quizzes': loadQuizzesPage(); break;
        case 'profile': loadProfilePage(); break;
        case 'admin': loadAdminPage(); break;
        case 'advanced': initAdvancedGlobeGL(); break;
    }
}

/* ==================== COUNTRIES TAB ==================== */

function onCountriesLoaded(countries) {
    allCountries = countries;
    console.log('Countries loaded:', allCountries.length);
}

function renderCountriesTab() {
    const grid = document.getElementById('countriesGrid');
    if (!grid) return;

    if (!allCountries || allCountries.length === 0) {
        grid.innerHTML = '<div class="loading">טוען מדינות...</div>';
        return;
    }

    const regions = [...new Set(allCountries.map(c => c.region).filter(Boolean))].sort();
    const languages = [...new Set(allCountries.map(c => c.language).filter(Boolean))].sort();
    const currencies = [...new Set(allCountries.map(c => c.currency).filter(Boolean))].sort();

    // Filter countries
    const filtered = allCountries.filter(c => {
        const search = countriesFilters.search.toLowerCase();
        const matchesSearch = !search ||
            getHebrewCountryName(c.name).toLowerCase().includes(search) ||
            c.name.toLowerCase().includes(search) ||
            (c.capital && c.capital.toLowerCase().includes(search));
        const matchesRegion = !countriesFilters.region || c.region === countriesFilters.region;
        const matchesLanguage = !countriesFilters.language || c.language === countriesFilters.language;
        const matchesCurrency = !countriesFilters.currency || c.currency === countriesFilters.currency;
        return matchesSearch && matchesRegion && matchesLanguage && matchesCurrency;
    });

    // Render
    grid.innerHTML = `
        <div class="countries-controls">
            <input type="text" id="countriesSearchInput" class="search-input"
                   placeholder="חיפוש מדינה..." value="${countriesFilters.search}">
            <select id="countriesRegionFilter" class="filter-select">
                <option value="">כל האזורים</option>
                ${regions.map(r => `<option value="${r}" ${countriesFilters.region === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
            <select id="countriesLanguageFilter" class="filter-select">
                <option value="">כל השפות</option>
                ${languages.map(l => `<option value="${l}" ${countriesFilters.language === l ? 'selected' : ''}>${l}</option>`).join('')}
            </select>
            <select id="countriesCurrencyFilter" class="filter-select">
                <option value="">כל המטבעות</option>
                ${currencies.map(c => `<option value="${c}" ${countriesFilters.currency === c ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
        </div>
        <div class="countries-grid-inner">
            ${filtered.length ? filtered.map(c => `
                <div class="country-card" onclick="openModal(${c.id})">
                    <div class="country-header">
                        <span class="country-flag">${c.flag || getCountryFlag(c.name)}</span>
                        <div class="country-info">
                            <div class="country-name">${getHebrewCountryName(c.name)}</div>
                            <div class="country-capital">${c.capital || 'N/A'}</div>
                        </div>
                    </div>
                    <div class="country-details">
                        <div class="detail-row"><span>אזור:</span> ${c.region || 'N/A'}</div>
                        <div class="detail-row"><span>אוכלוסייה:</span> ${formatNumber(c.population)}</div>
                        <div class="detail-row"><span>שטח:</span> ${formatNumber(c.area)} km²</div>
                    </div>
                </div>
            `).join('') : '<div class="loading">לא נמצאו מדינות</div>'}
        </div>
    `;

    // Attach event listeners
    const searchInput = document.getElementById('countriesSearchInput');
    const regionFilter = document.getElementById('countriesRegionFilter');
    const languageFilter = document.getElementById('countriesLanguageFilter');
    const currencyFilter = document.getElementById('countriesCurrencyFilter');

    searchInput?.addEventListener('input', (e) => {
        countriesFilters.search = e.target.value;
        renderCountriesTab();
    });
    regionFilter?.addEventListener('change', (e) => {
        countriesFilters.region = e.target.value;
        renderCountriesTab();
    });
    languageFilter?.addEventListener('change', (e) => {
        countriesFilters.language = e.target.value;
        renderCountriesTab();
    });
    currencyFilter?.addEventListener('change', (e) => {
        countriesFilters.currency = e.target.value;
        renderCountriesTab();
    });
}

function renderCountries(countries) {
    // Legacy function - delegates to tab renderer
    allCountries = countries;
    renderCountriesTab();
}

/* ==================== JOURNEY PAGE ==================== */

async function loadJourneyPage() {
    const container = document.getElementById('journeyContent');
    if (!container) return;

    if (!currentUser) {
        container.innerHTML = '<p>עליך להתחבר כדי לראות את המסע שלך</p>';
        return;
    }

    try {
        const visited = await API.getUserCountries(currentUser.id) || [];
        userCountries.visited = visited;

        if (!visited.length) {
            container.innerHTML = '<p>עדיין לא הוספת מדינות למסע שלך</p>';
            return;
        }

        container.innerHTML = `
            <div class="journey-section">
                <h3>ביקרת ב-${visited.length} מדינות</h3>
                <div class="journey-list">
                    ${visited.map(uc => {
                        const country = allCountries.find(c => c.id === uc.countryId) || { name: uc.countryName || 'Unknown' };
                        return `
                            <div class="journey-item">
                                <span class="journey-flag">${getCountryFlag(country.name)}</span>
                                <div class="journey-info">
                                    <div class="journey-name">${getHebrewCountryName(country.name)}</div>
                                    <small>${country.region || ''}</small>
                                </div>
                                <div class="journey-actions">
                                    <button onclick="removeFromJourney(${country.id})" class="btn-small">הסר</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading journey:', error);
        container.innerHTML = '<p>שגיאה בטעינת המסע שלך</p>';
    }
}

async function removeFromJourney(countryId) {
    if (!currentUser) return;
    try {
        await API.removeCountryFromList(currentUser.id, countryId);
        showSuccess('הוסרה מהמסע');
        loadJourneyPage();
    } catch (error) {
        showError('לא ניתן להסיר את המדינה');
    }
}

async function addToJourney(countryId, status) {
    if (!currentUser) {
        showAuthModal();
        return;
    }
    try {
        await API.addCountryToList(currentUser.id, countryId, status || 'visited');
        showSuccess('נוספה למסע');
        loadJourneyPage();
    } catch (error) {
        showError('לא ניתן להוסיף את המדינה');
    }
}

/* ==================== COMMUNITY PAGE ==================== */

async function loadCommunityPage() {
    const container = document.getElementById('communityContent');
    if (!container) return;

    try {
        allPosts = await API.getAllPosts() || [];

        if (!allPosts.length) {
            container.innerHTML = '<p>אין עדיין פוסטים בקהילה</p>';
            return;
        }

        container.innerHTML = `
            <div class="posts-list">
                ${allPosts.map(post => `
                    <div class="post-card">
                        <div class="post-header">
                            <div class="post-user">${post.userName || post.username || 'משתמש'}</div>
                            <div class="post-country">${post.countryName || ''}</div>
                        </div>
                        <p class="post-content">${post.content || post.text || ''}</p>
                        <small class="post-date">${post.createdAt ? new Date(post.createdAt).toLocaleDateString('he-IL') : ''}</small>
                        ${currentUser && currentUser.id === post.userId ? `
                            <div class="post-actions">
                                <button onclick="editPost(${post.id})" class="btn-small">ערוך</button>
                                <button onclick="deletePost(${post.id})" class="btn-small">מחק</button>
                            </div>
                        ` : ''}
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Error loading community:', error);
        container.innerHTML = '<p>שגיאה בטעינת הקהילה</p>';
    }
}

async function createPost() {
    if (!currentUser) {
        showAuthModal();
        return;
    }

    const content = prompt('מה תרצה לשתף?');
    if (!content) return;

    try {
        await API.createPost(currentUser.id, null, content);
        showSuccess('הפוסט נוסף בהצלחה');
        loadCommunityPage();
    } catch (error) {
        showError('לא ניתן להוסיף את הפוסט');
    }
}

async function editPost(postId) {
    const post = allPosts.find(p => p.id === postId);
    if (!post) return;

    const newContent = prompt('ערוך את הפוסט:', post.content || post.text);
    if (!newContent) return;

    try {
        await API.updatePost(postId, currentUser.id, newContent);
        showSuccess('הפוסט עודכן');
        loadCommunityPage();
    } catch (error) {
        showError('לא ניתן לעדכן את הפוסט');
    }
}

async function deletePost(postId) {
    if (!confirm('האם אתה בטוח?')) return;

    try {
        await API.deletePost(postId, currentUser.id);
        showSuccess('הפוסט נמחק');
        loadCommunityPage();
    } catch (error) {
        showError('לא ניתן למחוק את הפוסט');
    }
}

/* ==================== QUIZZES PAGE ==================== */

const QUIZ_TYPES = [
    { key: 'Capitals', label: 'בירות', icon: '🏛️' },
    { key: 'Geography', label: 'גיאוגרפיה', icon: '🌍' },
    { key: 'Flags', label: 'דגלים', icon: '🚩' },
    { key: 'Facts', label: 'עובדות', icon: '💡' }
];

function loadQuizzesPage() {
    const container = document.getElementById('quizzesContent');
    if (!container) return;

    container.innerHTML = `
        <div class="quizzes-grid">
            ${QUIZ_TYPES.map(q => `
                <div class="quiz-card" onclick="startQuiz('${q.key}')">
                    <div class="quiz-icon">${q.icon}</div>
                    <div class="quiz-label">${q.label}</div>
                </div>
            `).join('')}
        </div>
    `;
}

let currentQuiz = { type: null, questions: [], index: 0, score: 0, startTime: null };

async function startQuiz(quizType) {
    if (!currentUser) {
        showAuthModal();
        return;
    }

    try {
        const questions = await API.getQuizByType(quizType);
        if (!questions || !questions.length) {
            showError('אין שאלות זמינות');
            return;
        }

        currentQuiz = { type: quizType, questions, index: 0, score: 0, startTime: Date.now() };
        await API.startQuiz(currentUser.id, quizType);
        renderQuizQuestion();
    } catch (error) {
        console.error('Error starting quiz:', error);
        showError('לא ניתן להתחיל את החידון');
    }
}

function renderQuizQuestion() {
    const modal = document.getElementById('quizModal');
    if (!modal) return;

    const question = currentQuiz.questions[currentQuiz.index];

    if (!question) {
        finishQuiz();
        return;
    }

    const options = [question.correctAnswer, question.option1, question.option2, question.option3]
        .filter(Boolean)
        .sort(() => Math.random() - 0.5);

    modal.style.display = 'flex';
    modal.innerHTML = `
        <div class="modal-backdrop" onclick="closeQuizModal()"></div>
        <div class="quiz-modal-content">
            <div class="quiz-header">
                <div class="quiz-progress">שאלה ${currentQuiz.index + 1}/${currentQuiz.questions.length}</div>
                <button class="quiz-close-btn" onclick="closeQuizModal()">✕</button>
            </div>
            <h2 class="quiz-question">${question.questionText}</h2>
            <div class="quiz-options">
                ${options.map(opt => `
                    <button class="quiz-option-btn" onclick="answerQuiz('${question.id}', '${opt.replace(/'/g, "\\'")}')">
                        ${opt}
                    </button>
                `).join('')}
            </div>
        </div>
    `;
}

async function answerQuiz(questionId, answer) {
    try {
        const result = await API.checkAnswer(questionId, currentUser.id, currentQuiz.type, answer);
        if (result && result.correct) {
            currentQuiz.score++;
        }
        currentQuiz.index++;
        renderQuizQuestion();
    } catch (error) {
        console.error('Error checking answer:', error);
        currentQuiz.index++;
        renderQuizQuestion();
    }
}

async function finishQuiz() {
    const modal = document.getElementById('quizModal');
    try {
        await API.completeQuiz(currentUser.id, currentQuiz.type);
    } catch (error) {
        console.error('Error completing quiz:', error);
    }

    if (modal) {
        modal.innerHTML = `
            <div class="modal-backdrop" onclick="closeQuizModal()"></div>
            <div class="quiz-modal-content">
                <h2>סיימת את החידון!</h2>
                <p>ניקוד: ${currentQuiz.score}/${currentQuiz.questions.length}</p>
                <button class="btn btn-primary" onclick="closeQuizModal(); switchTab('quizzes')">חזור</button>
            </div>
        `;
    }
}

function closeQuizModal() {
    const modal = document.getElementById('quizModal');
    if (modal) {
        modal.style.display = 'none';
        modal.innerHTML = '';
    }
}

/* ==================== PROFILE PAGE ==================== */

async function loadProfilePage() {
    if (!currentUser) return;

    const statValues = document.querySelectorAll('.profile-stats .stat-value');
    if (statValues.length >= 3) {
        statValues[0].textContent = currentUser.quizzesCompleted || 0;
        statValues[1].textContent = userCountries.visited?.length || 0;
        statValues[2].textContent = currentUser.points || 0;
    }

    const editBtn = document.getElementById('editBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    if (editBtn) editBtn.style.display = 'inline-block';
    if (logoutBtn) logoutBtn.style.display = 'inline-block';

    // Load preferences
    try {
        userPreferences = await API.getUserPreferences(currentUser.id) || [];
        console.log('User preferences loaded:', userPreferences);
    } catch (error) {
        console.error('Error loading preferences:', error);
    }
}

async function handleUpdateProfile() {
    if (!currentUser) return;

    const newUsername = prompt('שם משתמש חדש:', currentUser.name);
    if (!newUsername) return;

    const newEmail = prompt('דוא"ל חדש:', currentUser.email);
    if (!newEmail) return;

    try {
        await API.updateUser(currentUser.id, newUsername, newEmail);
        currentUser.name = newUsername;
        currentUser.email = newEmail;
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        updateAuthUI();
        showSuccess('הפרופיל עודכן');
    } catch (error) {
        showError('לא ניתן לעדכן את הפרופיל');
    }
}

/* ==================== ADMIN PAGE ==================== */

async function loadAdminPage() {
    const container = document.getElementById('adminContent');
    if (!container) return;

    if (!currentUser || currentUser.role !== 'Admin') {
        container.innerHTML = '<p>אין לך הרשאות גישה לעמוד זה</p>';
        return;
    }

    try {
        const [users, stats] = await Promise.all([
            API.getAllUsers(),
            API.getAdminStatistics()
        ]);

        container.innerHTML = `
            <div class="admin-section">
                <h2>📊 סטטיסטיקה</h2>
                <div class="admin-stats">
                    <div class="admin-stat-card">
                        <div class="admin-stat-value">${stats.totalUsers ?? users.length}</div>
                        <div class="admin-stat-label">משתמשים</div>
                    </div>
                    <div class="admin-stat-card">
                        <div class="admin-stat-value">${stats.totalCountries ?? 0}</div>
                        <div class="admin-stat-label">מדינות</div>
                    </div>
                    <div class="admin-stat-card">
                        <div class="admin-stat-value">${stats.totalPosts ?? 0}</div>
                        <div class="admin-stat-label">פוסטים</div>
                    </div>
                </div>
            </div>

            <div class="admin-section">
                <h2>👥 ניהול משתמשים</h2>
                <table class="admin-users-table">
                    <thead>
                        <tr>
                            <th>שם</th>
                            <th>דוא"ל</th>
                            <th>תפקיד</th>
                            <th>סטטוס</th>
                            <th>פעולות</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${users.map(u => `
                            <tr>
                                <td>${u.username || u.name}</td>
                                <td>${u.email}</td>
                                <td>${u.role}</td>
                                <td>${u.isLocked ? '🔒 חסום' : '✓ פעיל'}</td>
                                <td>
                                    ${u.isLocked
                                        ? `<button class="btn btn-secondary" onclick="adminUnlockUser(${u.id})">שחרר</button>`
                                        : `<button class="btn btn-secondary" onclick="adminLockUser(${u.id})">חסום</button>`}
                                    <button class="btn btn-danger" onclick="adminDeleteUser(${u.id})">מחק</button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    } catch (error) {
        console.error('Error loading admin page:', error);
        container.innerHTML = '<p>שגיאה בטעינת נתוני ניהול</p>';
    }
}

async function adminLockUser(userId) {
    try {
        await API.lockUser(userId);
        showSuccess('המשתמש חסום');
        loadAdminPage();
    } catch (error) {
        showError('לא ניתן לחסום את המשתמש');
    }
}

async function adminUnlockUser(userId) {
    try {
        await API.unlockUser(userId);
        showSuccess('המשתמש שוחרר');
        loadAdminPage();
    } catch (error) {
        showError('לא ניתן לשחרר את המשתמש');
    }
}

async function adminDeleteUser(userId) {
    if (!confirm('האם אתה בטוח?')) return;

    try {
        await API.deleteUser(userId);
        showSuccess('המשתמש נמחק');
        loadAdminPage();
    } catch (error) {
        showError('לא ניתן למחוק את המשתמש');
    }
}
