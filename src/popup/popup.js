tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                'dark': '#1a1d20',
                'darker': '#141618',
                'light': '#e9ecef',
                'primary': '#3b82f6'
            }
        }
    }
}

// Localization function
function localizeHtmlPage() {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
        const key = element.getAttribute('data-i18n');
        const message = chrome.i18n.getMessage(key);
        if (message) {
            if (element.tagName === 'INPUT' && element.type === 'placeholder') {
                element.placeholder = message;
            } else {
                element.textContent = message;
            }
        }
    });

    document.querySelectorAll('[data-i18n-title]').forEach(element => {
        const message = chrome.i18n.getMessage(element.getAttribute('data-i18n-title'));
        if (message) {
            element.title = message;
            element.setAttribute('aria-label', message);
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    // Initialize localization
    localizeHtmlPage();

    const sourceText = document.getElementById('sourceText');
    const translatedText = document.getElementById('translatedText');
    const translateBtn = document.getElementById('translateBtn');
    const copyBtn = document.getElementById('copyBtn');
    const sourceLanguage = document.getElementById('sourceLanguage');
    const targetLanguage = document.getElementById('targetLanguage');
    const swapLanguages = document.getElementById('swapLanguages');
    const themeSwitch = document.getElementById('theme-switch');
    const listenSourceBtn = document.getElementById('listenSourceBtn');
    const listenTranslationBtn = document.getElementById('listenTranslationBtn');
    const defaultLanguage = resolveLanguageCode(chrome.i18n.getUILanguage()) || 'en';

    sourceText.focus();

    // Check for selected text when popup opens
    chrome.tabs.query({active: true, currentWindow: true}, function(tabs) {
        if (tabs[0] && tabs[0].id) {
            chrome.tabs.sendMessage(tabs[0].id, {action: "getSelectedText"}, function(response) {
                if (chrome.runtime.lastError) {
                    console.log('Content script connection error:', chrome.runtime.lastError);
                    return;
                }
                if (response && response.text) {
                    sourceText.value = response.text;
                    translatedText.focus();
                    translate();
                }
            });
        }
    });

    // Theme handling
    const setTheme = (isDark) => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            document.documentElement.classList.remove('light');
            themeSwitch.checked = true;
            document.querySelector('.dot').classList.add('translate-x-6');
        } else {
            document.documentElement.classList.add('light');
            document.documentElement.classList.remove('dark');
            themeSwitch.checked = false;
            document.querySelector('.dot').classList.remove('translate-x-6');
        }
        
        const theme = isDark ? 'dark' : 'light';
        
        // Save theme to chrome.storage
        chrome.storage.local.set({ theme: theme }, () => {
            // Broadcast theme change to all tabs
            chrome.tabs.query({}, function(tabs) {
                tabs.forEach(tab => {
                    chrome.tabs.sendMessage(tab.id, {
                        action: "setTheme",
                        theme: theme
                    });
                });
            });
        });
    };

    // Initialize theme based on chrome.storage
    chrome.storage.local.get(['theme'], function(result) {
        setTheme(result.theme === 'dark');
    });

    // Theme switch click handler
    themeSwitch.addEventListener('change', (e) => {
        setTheme(e.target.checked);
    });

    // Populate language dropdowns
    const populateLanguages = () => {
        const languages = getLanguages(); // from languages.js
        
        // Sort languages alphabetically, but keep 'auto' at the top
        languages.sort((a, b) => {
            if (a.code === 'auto') return -1;
            if (b.code === 'auto') return 1;
            
            const nameA = chrome.i18n.getMessage(`lang${a.name}`) || a.name;
            const nameB = chrome.i18n.getMessage(`lang${b.name}`) || b.name;
            return nameA.localeCompare(nameB);
        });
        
        languages.forEach(lang => {
            // Translated language name, if not available use original name
            const translatedName = chrome.i18n.getMessage(`lang${lang.name}`) || lang.name;
            const sourceOption = new Option(translatedName, lang.code);
            const targetOption = new Option(translatedName, lang.code);
            
            sourceLanguage.add(sourceOption);
            targetLanguage.add(targetOption);
        });

        // Set default languages
        sourceLanguage.value = 'auto';
        targetLanguage.value = resolveLanguageCode(navigator.language) || defaultLanguage;
    };

    populateLanguages();

    // Show the detected language next to auto detect, e.g. "Auto Detect (English)"
    const autoOption = sourceLanguage.querySelector('option[value="auto"]');
    const autoLabel = autoOption.text;
    let detectedLanguage = null;

    const setDetectedLanguage = (code) => {
        detectedLanguage = code ? resolveLanguageCode(code) : null;
        const option = Array.from(sourceLanguage.options).find(item => item.value === detectedLanguage);
        autoOption.text = option ? `${autoLabel} (${option.text})` : autoLabel;
    };

    // Translation function
    let lastRequestId = 0;
    const translate = async () => {
        const text = sourceText.value;
        if (!text) return;

        const requestId = ++lastRequestId;
        const isAuto = sourceLanguage.value === 'auto';
        speech.stop();

        translateBtn.disabled = true;
        translatedText.textContent = chrome.i18n.getMessage("translating");

        try {
            const result = await requestTranslation(text, sourceLanguage.value, targetLanguage.value);
            if (requestId !== lastRequestId) return; // A newer translation is on its way

            translatedText.textContent = result.text;
            if (isAuto && sourceText.value === text) {
                setDetectedLanguage(result.sourceLang);
            }
        } catch (error) {
            if (requestId !== lastRequestId) return;
            console.log('Translation error:', error);
            translatedText.textContent = chrome.i18n.getMessage("translationFailed");
        } finally {
            if (requestId === lastRequestId) {
                translateBtn.disabled = false;
            }
        }
    };

    // Event listeners
    translateBtn.addEventListener('click', () => {
        if (!sourceText.value){
            sourceText.focus();
            return; 
        }

        translatedText.focus();
        translate();
    });

    sourceText.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            if (e.shiftKey) {
                return;
            } else {
                e.preventDefault();
                translate();
            }
        }
    });

    // The detected language only belongs to the text it was detected from
    sourceText.addEventListener('input', () => setDetectedLanguage(null));

    listenSourceBtn.addEventListener('click', () => {
        const language = sourceLanguage.value === 'auto' ? detectedLanguage || defaultLanguage : sourceLanguage.value;
        speech.toggle(listenSourceBtn, sourceText.value, language);
    });

    listenTranslationBtn.addEventListener('click', () => {
        speech.toggle(listenTranslationBtn, translatedText.textContent, targetLanguage.value);
    });

    copyBtn.addEventListener('click', () => {
        const text = translatedText.textContent;
        if (text) {
            navigator.clipboard.writeText(text);
            copyBtn.textContent = chrome.i18n.getMessage("copied");
            setTimeout(() => {
                copyBtn.textContent = chrome.i18n.getMessage("copyButton");
            }, 2000);
        }
    });

    swapLanguages.addEventListener('click', () => {
        if (translatedText.textContent !== chrome.i18n.getMessage("translating")) {
            // With auto detect, swap with the detected language if there is one
            const currentSource = sourceLanguage.value === 'auto' ? detectedLanguage : sourceLanguage.value;
            sourceLanguage.value = targetLanguage.value;
            targetLanguage.value = currentSource || defaultLanguage;
            setDetectedLanguage(null);
            speech.stop();

            const tempText = sourceText.value;
            sourceText.value = translatedText.textContent;
            translatedText.textContent = tempText;
        }
    });
});