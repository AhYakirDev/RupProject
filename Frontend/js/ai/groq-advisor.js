class GroqTravelAdvisor {
constructor(apiKey) {
this.apiKey = apiKey;
this.baseURL = 'https://api.groq.com/openai/v1/chat/completions';
this.model = 'llama-3.3-70b-versatile';
}

async getCountryAdvice(countryName, question) {
const prompt = `You are a knowledgeable travel advisor. Answer this question about ${countryName} in a helpful, engaging way. Keep the answer concise (2-3 sentences). Question: ${question}`;

try {
const response = await fetch(this.baseURL, {
method: 'POST',
headers: {
'Authorization': `Bearer ${this.apiKey}`,
'Content-Type': 'application/json'
},
body: JSON.stringify({
model: this.model,
messages: [
{
role: 'system',
content: 'You are a knowledgeable and friendly travel advisor who provides helpful tips about countries around the world.'
},
{
role: 'user',
content: prompt
}
],
temperature: 0.7,
max_tokens: 256
})
});

if (!response.ok) {
const error = await response.json();
console.error('GROQ API Error:', error);
throw new Error(error.error?.message || 'Failed to get advice from GROQ');
}

const data = await response.json();
return data.choices[0]?.message?.content || 'Unable to generate advice at the moment.';
} catch (error) {
console.error('Error fetching from GROQ:', error);
throw error;
}
}

async generateCountryNarrative(countryData) {
const prompt = `אתה מדריך תיור מקצועי. תן תיאור מרתק ומפורט של ${countryData.name} בעברית (3-4 משפטים).
כלול:
- מה מיוחד בהיסטוריה או תרבות
- נוף/אתרים טבעיים מפורסמים
- אווירה/רגשות כשמטיילים שם
דבור בצורה אישית וכן-חנונית.`;

try {
const response = await fetch(this.baseURL, {
method: 'POST',
headers: {
'Authorization': `Bearer ${this.apiKey}`,
'Content-Type': 'application/json'
},
body: JSON.stringify({
model: this.model,
messages: [
{
role: 'user',
content: prompt
}
],
temperature: 0.5,
max_tokens: 150
})
});

if (!response.ok) {
const error = await response.json();
throw new Error(error.error?.message || 'Failed to generate narrative');
}

const data = await response.json();
return data.choices[0]?.message?.content || 'A beautiful destination awaits...';
} catch (error) {
console.error('Error generating narrative:', error);
throw error;
}
}

async generateTravelTips(countryName) {
const prompt = `אתה מדריך תיור מנוסה. תן 5 טיפים מעשיים וחשובים לטיול ל-${countryName} בעברית.
לכל טיפ תן:
- כותרת קצרה (עד 5 מילים)
- הסבר מעשי (שורה אחת)

דוגמה:
🏖️ **תזמון הביקור**: בקיץ חם יותר אבל גם צפוף - חורף הוא המומלץ
⏰ **שעות פתיחה**: רוב האתרים סוגרים בשעה 17, אז התחל מוקדם

תן טיפים ספציפיים ל-${countryName} בלבד.`;

try {
const response = await fetch(this.baseURL, {
method: 'POST',
headers: {
'Authorization': `Bearer ${this.apiKey}`,
'Content-Type': 'application/json'
},
body: JSON.stringify({
model: this.model,
messages: [
{
role: 'user',
content: prompt
}
],
temperature: 0.5,
max_tokens: 200
})
});

if (!response.ok) {
const error = await response.json();
throw new Error(error.error?.message || 'Failed to generate tips');
}

const data = await response.json();
return data.choices[0]?.message?.content || 'Travel tips unavailable';
} catch (error) {
console.error('Error generating tips:', error);
throw error;
}
}
}

window.GroqTravelAdvisor = GroqTravelAdvisor;



