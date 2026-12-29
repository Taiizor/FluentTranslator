const getMessage = (key) => chrome.i18n.getMessage(key);
const UI_LANGUAGE = chrome.i18n.getUILanguage();

// Input types whose selection can be read. Password fields are left out on purpose.
const TEXT_INPUT_TYPES = ['text', 'search', 'url', 'tel'];

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

const createIcon = (className, path) =>
    `<svg class="${className}" width="16" height="16" viewBox="0 0 24 24"><path fill="currentColor" d="${path}"/></svg>`;

const CLOSE_ICON = createIcon('', 'M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z');
const COPY_ICONS = createIcon('fluent-translator-copy-icon', 'M16 1H4C2.9 1 2 1.9 2 3V17H4V3H16V1ZM19 5H8C6.9 5 6 5.9 6 7V21C6 22.1 6.9 23 8 23H19C20.1 23 21 22.1 21 21V7C21 5.9 20.1 5 19 5ZM19 21H8V7H19V21Z')
    + createIcon('fluent-translator-check-icon', 'M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z');
const LISTEN_ICONS = createIcon('fluent-translator-play-icon', 'M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z')
    + createIcon('fluent-translator-stop-icon', 'M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M9,9H15V15H9');
const ARROW_ICON = createIcon('', 'M9.6,13.5h2.1v-2H9.6v2m6.3-2h-2.1v2h2.1v-2m-6.3-2h2.1v-2H9.6v2m6.3-2h-2.1v2h2.1v-2M12,3A9,9,0,0,0,3,12a9,9,0,0,0,9,9,9,9,0,0,0,9-9A9,9,0,0,0,12,3Z');

const createActionButton = (className, title, icons, attributes = '') =>
    `<button type="button" class="fluent-translator-action-btn ${className}" title="${title}" aria-label="${title}"${attributes}>${icons}</button>`;

// Everything is drawn inside a shadow root, so page styles and extension styles cannot affect each other
const host = document.createElement('fluent-translator-root');
const shadow = host.attachShadow({ mode: 'open' });
shadow.innerHTML = `
    <div id="fluent-translator-popup" hidden>
        ${createActionButton('fluent-translator-close-btn', getMessage('closeButton'), CLOSE_ICON)}
        <div class="fluent-translator-translator-content">
            <div class="fluent-translator-translator-header">
                <div class="fluent-translator-source-text"></div>
                <div class="fluent-translator-translator-actions">
                    ${createActionButton('copy-source', getMessage('copySourceButton'), COPY_ICONS)}
                    ${createActionButton('listen-source', getMessage('listenSourceButton'), LISTEN_ICONS, ' aria-pressed="false"')}
                </div>
            </div>
            <div class="fluent-translator-translator-divider">
                <span class="fluent-translator-source-lang"></span>
                <span class="fluent-translator-arrow">${ARROW_ICON}</span>
                <span class="fluent-translator-target-lang"></span>
            </div>
            <div class="fluent-translator-translator-result">
                <div class="fluent-translator-translated-text"></div>
                <div class="fluent-translator-translator-actions">
                    ${createActionButton('copy-translation', getMessage('copyTranslationButton'), COPY_ICONS)}
                    ${createActionButton('listen-translation', getMessage('listenTranslationButton'), LISTEN_ICONS, ' aria-pressed="false"')}
                </div>
            </div>
        </div>
    </div>
    <div id="fluent-translator-selection-icon" hidden><div class="fluent-translator-translate-icon"></div></div>
    <div id="fluent-translator-page-bar" hidden>
        <span class="fluent-translator-page-status" role="status"></span>
        <button type="button" class="fluent-translator-page-restore" hidden>${getMessage('showOriginal')}</button>
        ${createActionButton('fluent-translator-page-close', getMessage('closeButton'), CLOSE_ICON)}
    </div>
`;

const styleElement = document.createElement('style');
styleElement.textContent = CONTENT_STYLES;
shadow.prepend(styleElement);

const popup = shadow.getElementById('fluent-translator-popup');
const sourceText = popup.querySelector('.fluent-translator-source-text');
const translatedText = popup.querySelector('.fluent-translator-translated-text');
const sourceLangLabel = popup.querySelector('.fluent-translator-source-lang');
const targetLangLabel = popup.querySelector('.fluent-translator-target-lang');
const selectionIcon = shadow.getElementById('fluent-translator-selection-icon');
const pageBar = shadow.getElementById('fluent-translator-page-bar');
const pageStatus = pageBar.querySelector('.fluent-translator-page-status');
const pageRestoreButton = pageBar.querySelector('.fluent-translator-page-restore');

let lastSelection = null; // { text, rect }
let detectedLanguage = null;
let isTranslating = false;

// The page stays untouched until there is something to show
const mountHost = () => {
    if (!host.isConnected) {
        document.documentElement.appendChild(host);
    }
};

// Place an element above or below a rect of the viewport, on the side with more room
const showNear = (element, rect, gap) => {
    mountHost();

    // Make the element temporarily invisible to calculate its dimensions
    element.style.visibility = 'hidden';
    element.style.transform = 'none';
    element.hidden = false;
    const { offsetWidth: width, offsetHeight: height } = element;

    const halfWidth = width / 2;
    const centerX = clamp(rect.left + rect.width / 2, halfWidth, Math.max(halfWidth, window.innerWidth - halfWidth));
    const spaceAbove = rect.top;
    const spaceBelow = window.innerHeight - rect.bottom;
    const showAbove = spaceAbove > spaceBelow && spaceAbove > height + gap;

    // Coordinates are relative to the host, wherever the page layout puts it
    const origin = host.getBoundingClientRect();
    element.style.left = `${centerX - origin.left}px`;
    element.style.top = `${(showAbove ? rect.top - gap : rect.bottom + gap) - origin.top}px`;
    element.style.transform = showAbove ? 'translate(-50%, -100%)' : 'translate(-50%, 0)';
    element.style.visibility = 'visible';
};

// Make popup draggable
const makeDraggable = (popup) => {
    let isDragging = false;
    let currentX;
    let currentY;
    let initialX;
    let initialY;
    let xOffset = 0;
    let yOffset = 0;
    let wasDragged = false;

    const getInitialTransform = () => {
        const style = window.getComputedStyle(popup);
        const matrix = new WebKitCSSMatrix(style.transform);
        return {
            x: matrix.m41,
            y: matrix.m42
        };
    };

    const dragStart = (e) => {
        if (e.target.closest('.fluent-translator-action-btn') || e.target.closest('.fluent-translator-translator-actions')) return;

        const initialTransform = getInitialTransform();
        xOffset = initialTransform.x;
        yOffset = initialTransform.y;
        
        initialX = e.clientX - xOffset;
        initialY = e.clientY - yOffset;

        if (e.target === popup || e.target.closest('.fluent-translator-translator-content')) {
            isDragging = true;
            wasDragged = false;
            popup.style.cursor = 'grabbing';
        }
    };

    const dragEnd = (e) => {
        if (!isDragging) return;
        
        initialX = currentX;
        initialY = currentY;
        isDragging = false;
        popup.style.cursor = 'grab';

        // Prevent click event if dragged
        if (wasDragged) {
            e.stopPropagation();
        }
    };

    const drag = (e) => {
        if (!isDragging) return;

        e.preventDefault();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;
        xOffset = currentX;
        yOffset = currentY;

        wasDragged = true;
        popup.style.transform = `translate(${currentX}px, ${currentY}px)`;
    };

    popup.addEventListener('mousedown', dragStart);
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', dragEnd);
    
    // Set cursor style
    popup.style.cursor = 'grab';

    // Prevent clicks outside popup
    popup.addEventListener('click', (e) => {
        if (wasDragged) {
            e.stopPropagation();
            wasDragged = false;
        }
    });
};

// Get full language name from language code
function getLanguageName(code) {
    const languages = {
        'af': 'Afrikaans',
        'sq': 'Albanian',
        'am': 'Amharic',
        'ar': 'Arabic',
        'hy': 'Armenian',
        'az': 'Azerbaijani',
        'eu': 'Basque',
        'be': 'Belarusian',
        'bn': 'Bengali',
        'bs': 'Bosnian',
        'bg': 'Bulgarian',
        'ca': 'Catalan',
        'ceb': 'Cebuano',
        'ny': 'Chichewa',
        'zh': 'Chinese',
        'zh-CN': 'Chinese (Simplified)',
        'zh-TW': 'Chinese (Traditional)',
        'co': 'Corsican',
        'hr': 'Croatian',
        'cs': 'Czech',
        'da': 'Danish',
        'nl': 'Dutch',
        'en': 'English',
        'eo': 'Esperanto',
        'et': 'Estonian',
        'tl': 'Filipino',
        'fi': 'Finnish',
        'fr': 'French',
        'fy': 'Frisian',
        'gl': 'Galician',
        'ka': 'Georgian',
        'de': 'German',
        'el': 'Greek',
        'gu': 'Gujarati',
        'ht': 'Haitian Creole',
        'ha': 'Hausa',
        'haw': 'Hawaiian',
        'iw': 'Hebrew',
        'hi': 'Hindi',
        'hmn': 'Hmong',
        'hu': 'Hungarian',
        'is': 'Icelandic',
        'ig': 'Igbo',
        'id': 'Indonesian',
        'ga': 'Irish',
        'it': 'Italian',
        'ja': 'Japanese',
        'jw': 'Javanese',
        'kn': 'Kannada',
        'kk': 'Kazakh',
        'km': 'Khmer',
        'ko': 'Korean',
        'ku': 'Kurdish',
        'ky': 'Kyrgyz',
        'lo': 'Lao',
        'la': 'Latin',
        'lv': 'Latvian',
        'lt': 'Lithuanian',
        'lb': 'Luxembourgish',
        'mk': 'Macedonian',
        'mg': 'Malagasy',
        'ms': 'Malay',
        'ml': 'Malayalam',
        'mt': 'Maltese',
        'mi': 'Maori',
        'mr': 'Marathi',
        'mn': 'Mongolian',
        'my': 'Myanmar (Burmese)',
        'ne': 'Nepali',
        'no': 'Norwegian',
        'ps': 'Pashto',
        'fa': 'Persian',
        'pl': 'Polish',
        'pt': 'Portuguese',
        'pa': 'Punjabi',
        'ro': 'Romanian',
        'ru': 'Russian',
        'sm': 'Samoan',
        'gd': 'Scots Gaelic',
        'sr': 'Serbian',
        'st': 'Sesotho',
        'sn': 'Shona',
        'sd': 'Sindhi',
        'si': 'Sinhala',
        'sk': 'Slovak',
        'sl': 'Slovenian',
        'so': 'Somali',
        'es': 'Spanish',
        'su': 'Sundanese',
        'sw': 'Swahili',
        'sv': 'Swedish',
        'tg': 'Tajik',
        'ta': 'Tamil',
        'te': 'Telugu',
        'th': 'Thai',
        'tr': 'Turkish',
        'uk': 'Ukrainian',
        'ur': 'Urdu',
        'uz': 'Uzbek',
        'vi': 'Vietnamese',
        'cy': 'Welsh',
        'xh': 'Xhosa',
        'yi': 'Yiddish',
        'yo': 'Yoruba',
        'zu': 'Zulu',
        'fil': 'Filipino',
        'he': 'Hebrew',
        'jv': 'Javanese',
        'nb': 'Norwegian',
        'nn': 'Norwegian',
        'or': 'Odia',
        'tk': 'Turkmen',
        'tt': 'Tatar',
        'ug': 'Uyghur'
    };

    if (languages[code] && languages[code].length > 0) {
        return languages[code];
    } else if (code.includes("-")) {
        return getLanguageName(code.split("-")[0]);
    }
    else if (code.includes("_")) {
        return getLanguageName(code.split("_")[0]);
    } else {
        return code;
    }
}

// Language name in the browser language if a translation exists, otherwise in English
const getLocalizedLanguageName = (code) => {
    const name = getLanguageName(code);
    return getMessage('lang' + name.replace(/[^A-Za-z]/g, '')) || name;
};

// ---- Reading the selection ----

const getActiveElement = (doc) => {
    let element = doc.activeElement;
    while (element && element.shadowRoot && element.shadowRoot.activeElement) {
        element = element.shadowRoot.activeElement;
    }
    return element;
};

const isTextField = (element) =>
    element.tagName === 'TEXTAREA' || (element.tagName === 'INPUT' && TEXT_INPUT_TYPES.includes(element.type));

// Browsers give no position for text selected inside a field, so follow the pointer within its box
const getFieldRect = (field, point) => {
    const box = field.getBoundingClientRect();
    if (!point) return box;

    const x = clamp(point.x, box.left, box.right);
    if (field.tagName === 'INPUT') return new DOMRect(x, box.top, 0, box.height);

    const y = clamp(point.y, box.top, box.bottom);
    return new DOMRect(x, y - 10, 0, 20);
};

// Selected text of a document and its position in that document's viewport
const getSelectionInfo = (doc, point) => {
    const active = getActiveElement(doc);
    if (active && active.tagName === 'INPUT' && active.type === 'password') return null;

    if (active && isTextField(active) && active.selectionStart !== active.selectionEnd) {
        const text = active.value.slice(active.selectionStart, active.selectionEnd).trim();
        return text ? { text, rect: getFieldRect(active, point) } : null;
    }

    const selection = doc.getSelection();
    const text = selection ? selection.toString().trim() : '';
    if (!text || selection.rangeCount === 0) return null;

    const rect = selection.getRangeAt(0).getBoundingClientRect();
    const hasPosition = rect.width > 0 || rect.height > 0;
    return { text, rect: hasPosition || !point ? rect : new DOMRect(point.x, point.y, 0, 0) };
};

// Convert a position inside an iframe to a position in the page
const toPagePosition = (info, frame) => {
    if (!info || !frame) return info;
    const offset = frame.getBoundingClientRect();
    const { x, y, width, height } = info.rect;
    return { text: info.text, rect: new DOMRect(x + offset.x, y + offset.y, width, height) };
};

// Current selection of the page or of one of its same-origin iframes
const findSelection = () => {
    const selection = getSelectionInfo(document);
    if (selection) return selection;

    for (const frame of document.getElementsByTagName('iframe')) {
        // contentDocument is null for cross-origin iframes
        const info = frame.contentDocument && getSelectionInfo(frame.contentDocument);
        if (info) return toPagePosition(info, frame);
    }
    return null;
};

// ---- Selection translation ----

const closePopup = () => {
    popup.hidden = true;
    selectionIcon.hidden = true;
    speech.stop();
};

const showTranslation = async ({ text, rect }, targetLang) => {
    if (isTranslating) return;
    isTranslating = true;

    speech.stop();
    selectionIcon.hidden = true;
    detectedLanguage = null;
    sourceText.textContent = text;
    translatedText.textContent = getMessage('translating');
    sourceLangLabel.textContent = '';
    targetLangLabel.textContent = getLocalizedLanguageName(targetLang);
    showNear(popup, rect, 10);

    try {
        const result = await requestTranslation(text, 'auto', targetLang);
        detectedLanguage = result.sourceLang;
        sourceLangLabel.textContent = getLocalizedLanguageName(result.sourceLang);
        translatedText.textContent = result.text;
    } catch (error) {
        console.log('Translation error:', error);
        translatedText.textContent = getMessage('translationFailed');
    } finally {
        isTranslating = false;
    }
};

const copyText = async (text, button) => {
    await navigator.clipboard.writeText(text);
    button.classList.add('fluent-translator-copied');
    setTimeout(() => button.classList.remove('fluent-translator-copied'), 1500);
};

makeDraggable(popup);

popup.querySelector('.fluent-translator-close-btn').addEventListener('click', closePopup);
popup.querySelector('.copy-source').addEventListener('click', (e) => copyText(sourceText.textContent, e.currentTarget));
popup.querySelector('.copy-translation').addEventListener('click', (e) => copyText(translatedText.textContent, e.currentTarget));
popup.querySelector('.listen-source').addEventListener('click', (e) => {
    speech.toggle(e.currentTarget, sourceText.textContent, detectedLanguage || UI_LANGUAGE);
});
popup.querySelector('.listen-translation').addEventListener('click', (e) => {
    speech.toggle(e.currentTarget, translatedText.textContent, UI_LANGUAGE);
});

selectionIcon.addEventListener('click', () => {
    if (lastSelection) showTranslation(lastSelection, UI_LANGUAGE);
});

// Show the icon next to the text that was just selected
const handleMouseUp = (event, frame) => {
    if (event.target === host) return;
    const point = { x: event.clientX, y: event.clientY };

    // Clicking on selected text clears the selection only after mouseup, so read it in the next task
    setTimeout(() => {
        const doc = frame ? frame.contentDocument : document;
        const selection = doc && toPagePosition(getSelectionInfo(doc, point), frame);
        if (!selection) {
            selectionIcon.hidden = true;
        } else if (!isTranslating) {
            lastSelection = selection;
            showNear(selectionIcon, selection.rect, 0);
        }
    }, 0);
};

document.addEventListener('mouseup', (e) => handleMouseUp(e));

// Close when clicking outside
document.addEventListener('mousedown', (e) => {
    if (e.target !== host) closePopup();
}, true);

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !popup.hidden) closePopup();
});

// ---- Iframes ----

const watchedFrames = new WeakSet();
const watchedDocuments = new WeakSet();

const watchFrameDocument = (frame) => {
    const doc = frame.contentDocument;
    if (!doc || watchedDocuments.has(doc)) return;
    watchedDocuments.add(doc);
    doc.addEventListener('mouseup', (e) => handleMouseUp(e, frame));
};

const watchIframes = () => {
    for (const frame of document.getElementsByTagName('iframe')) {
        if (watchedFrames.has(frame)) continue;
        watchedFrames.add(frame);
        frame.addEventListener('load', () => watchFrameDocument(frame)); // Each navigation creates a new document
        watchFrameDocument(frame);
    }
};

watchIframes();
new MutationObserver((mutations) => {
    if (mutations.some(mutation => mutation.addedNodes.length > 0)) watchIframes();
}).observe(document.body, { childList: true, subtree: true });

// ---- Page translation ----

const translatePage = async (targetLang) => {
    mountHost();
    pageBar.hidden = false;
    if (pageTranslator.isRunning) return;

    const showProgress = (ratio) => {
        pageStatus.textContent = `${getMessage('translating')} ${Math.round(ratio * 100)}%`;
        pageRestoreButton.hidden = !pageTranslator.hasTranslations;
    };
    showProgress(0);

    try {
        const sourceLang = await pageTranslator.translate(targetLang, showProgress);
        const languages = [sourceLang, targetLang].filter(Boolean).map(getLocalizedLanguageName);
        pageStatus.textContent = languages.join(' → ');
    } catch (error) {
        if (error.name === 'AbortError') return; // The original page was restored
        console.log('Page translation error:', error);
        pageStatus.textContent = getMessage('translationFailed');
    }
    pageRestoreButton.hidden = !pageTranslator.hasTranslations;
};

pageRestoreButton.addEventListener('click', () => {
    pageTranslator.restore();
    pageBar.hidden = true;
});
pageBar.querySelector('.fluent-translator-page-close').addEventListener('click', () => {
    pageBar.hidden = true;
});

// ---- Messages ----

const setTheme = (theme) => {
    host.dataset.theme = theme;
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
        case 'getSelectedText': {
            const selection = findSelection();
            sendResponse({ text: selection ? selection.text : '' });
            break;
        }
        case 'setTheme':
            setTheme(request.theme);
            sendResponse({});
            break;
        case 'translate': {
            // Selections in cross-origin iframes cannot be located, so use the middle of the page
            const selection = findSelection();
            const rect = selection ? selection.rect : new DOMRect(window.innerWidth / 2, window.innerHeight / 3, 0, 0);
            showTranslation({ text: request.text, rect }, request.targetLang);
            sendResponse({});
            break;
        }
        case 'translatePage':
            translatePage(request.targetLang);
            sendResponse({});
            break;
    }
});

// Request initial theme
chrome.runtime.sendMessage({ action: "getTheme" }, (response) => {
    if (response && response.theme) {
        setTheme(response.theme);
    }
});

// Speech would otherwise keep going after the page is left
window.addEventListener('pagehide', () => speech.stop());
