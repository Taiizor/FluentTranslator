// Codes that Google and speech voices spell differently
const VOICE_LANGUAGE_ALIASES = { iw: 'he', jw: 'jv', no: 'nb', tl: 'fil' };

// Text to speech for listen buttons. The active button has aria-pressed="true".
const speech = {
    button: null,
    utterance: null,

    reset() {
        if (this.button) {
            this.button.setAttribute('aria-pressed', 'false');
        }
        this.button = null;
        this.utterance = null;
    },

    stop() {
        window.speechSynthesis.cancel();
        this.reset();
    },

    findVoice(lang) {
        const base = lang.split('-')[0];
        const voices = window.speechSynthesis.getVoices();
        return voices.find(voice => voice.lang.toLowerCase() === lang)
            || voices.find(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === base);
    },

    // Start reading the text, or stop if this button is already reading
    toggle(button, text, lang) {
        const wasActive = this.button === button;
        this.stop();
        if (wasActive || !text) return;

        const code = (VOICE_LANGUAGE_ALIASES[lang] || lang).toLowerCase();
        const utterance = new SpeechSynthesisUtterance(text);
        const voice = this.findVoice(code);
        if (voice) {
            utterance.voice = voice;
        }
        utterance.lang = voice ? voice.lang : code;
        utterance.rate = 0.9; // A bit slower

        // A cancelled utterance reports back late, so ignore it once another one started
        const finish = () => {
            if (this.utterance === utterance) this.reset();
        };
        utterance.onend = finish;
        utterance.onerror = finish;

        this.button = button;
        this.utterance = utterance;
        button.setAttribute('aria-pressed', 'true');
        window.speechSynthesis.speak(utterance);
    }
};
