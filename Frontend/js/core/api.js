class API {
static async request(endpoint, options = {}) {
const url = `${API_BASE_URL}${endpoint}`;
const headers = {
'Content-Type': 'application/json',
...options.headers
};

const token = localStorage.getItem('authToken');
if (token) {
headers['Authorization'] = `Bearer ${token}`;
}

try {
const response = await fetch(url, {
...options,
headers,
timeout: API_TIMEOUT
});

const contentType = response.headers.get('content-type');
let data;

if (contentType?.includes('application/json')) {
try {
data = await response.json();
} catch (e) {
console.warn(`Failed to parse JSON from ${endpoint}:`, e);
data = { success: false, message: `Invalid JSON response` };
}
} else {
const text = await response.text();
data = text ? { success: true, message: text } : { success: true };
}

if (!response.ok) {
console.error(`HTTP ${response.status} from ${endpoint}:`, data);
console.error('Full error details:', {
status: response.status,
data: data,
method: options.method || 'GET',
endpoint: endpoint
});
throw {
status: response.status,
message: data?.message || `HTTP ${response.status}`,
data: data
};
}return data;
} catch (error) {
console.error(`API Error [${endpoint}]:`, error);
throw error;
}
}

static async registerUser(username, email, password) {
return this.request('/auth/register', {
method: 'POST',
body: JSON.stringify({ username, email, password })
});
}

static async loginUser(email, password) {
return this.request('/auth/login', {
method: 'POST',
body: JSON.stringify({ email, password })
});
}

static async updateUser(userId, username, email) {
return this.request(`/auth/user/${userId}`, {
method: 'PUT',
body: JSON.stringify({ username, email })
});
}

static async changePassword(userId, oldPassword, newPassword) {
return this.request(`/auth/user/${userId}/password`, {
method: 'PUT',
body: JSON.stringify({ oldPassword, newPassword })
});
}

static async getAllCountries() {
return this.request('/countries');
}

static async getCountryById(id) {
return this.request(`/countries/${id}`);
}

static async searchCountries(name) {
return this.request(`/countries/search?name=${encodeURIComponent(name)}`);
}

static async filterByRegion(region) {
return this.request(`/countries/filter-by-region?region=${encodeURIComponent(region)}`);
}

static async filterByLanguage(language) {
return this.request(`/countries/filter-by-language?language=${encodeURIComponent(language)}`);
}

static async filterByCurrency(currency) {
return this.request(`/countries/filter-by-currency?currency=${encodeURIComponent(currency)}`);
}

static async sortByPopulation(descending = false) {
return this.request(`/countries/sort-by-population?descending=${descending}`);
}

static async sortByArea(descending = false) {
return this.request(`/countries/sort-by-area?descending=${descending}`);
}

static async createCountry(country) {
return this.request('/countries', {
method: 'POST',
body: JSON.stringify(country)
});
}

static async updateCountry(id, country) {
return this.request(`/countries/${id}`, {
method: 'PUT',
body: JSON.stringify(country)
});
}

static async deleteCountry(id) {
return this.request(`/countries/${id}`, {
method: 'DELETE'
});
}

static async importCountries() {
return this.request('/countries/import', {
method: 'POST'
});
}

static async getUserCountries(userId) {
return this.request(`/usercountries/${userId}`);
}

static async addCountryToList(userId, countryId, status) {const params = new URLSearchParams({ userId, countryId, status });
return await this.request(`/usercountries?${params.toString()}`, {
method: 'POST'
});
}

static async removeCountryFromList(userId, countryId) {const params = new URLSearchParams({ userId, countryId });
try {
return await this.request(`/usercountries?${params.toString()}`, {
method: 'DELETE'
});
} catch (error) {
console.error('ג Remove country error:', error);
throw error;
}
}

static async changeCountryStatus(userId, countryId, status) {const params = new URLSearchParams({ userId, countryId, status });
return await this.request(`/usercountries/status?${params.toString()}`, {
method: 'PUT'
});
}

static async getUserPreferences(userId) {
return this.request(`/userpreferences/${userId}`);
}

static async addUserPreference(userId, continent, language, languageLevel) {
return this.request('/userpreferences', {
method: 'POST',
body: JSON.stringify({ userId, continent, language, languageLevel })
});
}

static async deleteUserPreference(preferenceId) {
return this.request(`/userpreferences/${preferenceId}`, {
method: 'DELETE'
});
}

static async getAllPosts() {
return this.request('/posts');
}

static async getPostsByCountry(countryId) {
return this.request(`/posts/country/${countryId}`);
}

static async createPost(userId, countryId, content) {return this.request('/posts', {
method: 'POST',
body: JSON.stringify({ userId, countryId, content })
});
}

static async updatePost(postId, userId, content) {
return this.request(`/posts/${postId}`, {
method: 'PUT',
body: JSON.stringify({ postId, userId, content })
});
}

static async deletePost(postId, userId) {
return this.request(`/posts/${postId}?userId=${userId}`, {
method: 'DELETE'
});
}

static async startQuiz(userId, quizType) {
const params = new URLSearchParams({ userId, quizType });
return this.request(`/quiz/start?${params.toString()}`, {
method: 'POST'
});
}

static async getQuizByType(quizType) {
return this.request(`/quiz/${encodeURIComponent(quizType)}`);
}

static async checkAnswer(questionId, userId, quizType, answer) {
const params = new URLSearchParams({ questionId, userId, quizType, answer });
return this.request(`/quiz/check-answer?${params.toString()}`, {
method: 'POST'
});
}

static async completeQuiz(userId, quizType) {
const params = new URLSearchParams({ userId, quizType });
return this.request(`/quiz/complete?${params.toString()}`, {
method: 'PUT'
});
}

static async getAllUsers() {
return this.request('/admin/users');
}

static async lockUser(userId) {
return this.request(`/admin/users/${userId}/lock`, {
method: 'PUT'
});
}

static async unlockUser(userId) {
try {
return await this.request(`/admin/users/${userId}/unlock`, {
method: 'PUT'
});
} catch (error) {
console.error('Unlock user error:', { userId, error });
throw error;
}
}

static async deleteUser(userId) {
try {
return await this.request(`/admin/users/${userId}`, {
method: 'DELETE'
});
} catch (error) {
console.error('Delete user error:', { userId, error });
throw error;
}
}

static async getAdminStatistics() {
return this.request('/admin/statistics');
}

static async createCountry(name, capital, region, population, area, language, currency) {
return this.request('/countries', {
method: 'POST',
body: JSON.stringify({ name, capital, region, population, area, language, currency })
});
}

static async updateCountry(id, name, capital, region, population, area, language, currency) {
return this.request(`/countries/${id}`, {
method: 'PUT',
body: JSON.stringify({ name, capital, region, population, area, language, currency })
});
}

static async deleteCountry(id) {
return this.request(`/countries/${id}`, {
method: 'DELETE'
});
}
}


