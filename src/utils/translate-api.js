// Every translation goes through this unofficial Google endpoint.
// If it ever changes or gets blocked, this is the only place to update.
const TRANSLATE_ENDPOINT = 'https://translate.googleapis.com/translate_a/single?client=gtx&dt=t';

// Returns the translated text and the source language code reported by the service
async function requestTranslation(text, sourceLang, targetLang, signal) {
    const url = `${TRANSLATE_ENDPOINT}&sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(targetLang)}`;

    // POST keeps long texts out of the URL, which has a length limit
    const response = await fetch(url, { method: 'POST', body: new URLSearchParams({ q: text }), signal });
    if (!response.ok) {
        throw new Error(`Translation request failed with status ${response.status}`);
    }

    const data = await response.json();
    return {
        text: data[0].map(item => item[0]).join(''),
        sourceLang: data[2]
    };
}
