// Code, form data and content marked as not translatable stay as they are
const SKIPPED_ELEMENTS = 'script, style, noscript, template, textarea, code, pre, kbd, samp, svg, math, option:not([value]), [translate="no"], .notranslate';
const MAX_BATCH_LENGTH = 4000;
const MAX_PARALLEL_REQUESTS = 4;

const normalizeText = (text) => text.trim().replace(/\s+/g, ' ');

// Translates the text nodes of the page in place and can put the originals back
const pageTranslator = {
    nodes: new Map(), // text node -> { original, translated }
    controller: null,
    originalLang: undefined,

    get isRunning() {
        return this.controller !== null;
    },

    get hasTranslations() {
        return this.nodes.size > 0;
    },

    // Group text nodes by their text, so repeated labels are only sent once
    collectTexts() {
        const groups = new Map();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    const skipped = node.isContentEditable || node.matches(SKIPPED_ELEMENTS);
                    return skipped ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_SKIP;
                }

                const known = this.nodes.get(node);
                const isDone = known && known.translated === node.nodeValue;
                return !isDone && /\p{L}/u.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
            }
        });

        while (walker.nextNode()) {
            const text = normalizeText(walker.currentNode.nodeValue);
            if (!groups.has(text)) groups.set(text, []);
            groups.get(text).push(walker.currentNode);
        }
        return groups;
    },

    createBatches(texts) {
        const batches = [];
        let length = Infinity;
        for (const text of texts) {
            if (length + text.length > MAX_BATCH_LENGTH) {
                batches.push([]);
                length = 0;
            }
            batches[batches.length - 1].push(text);
            length += text.length;
        }
        return batches;
    },

    // One text per line. If the service merges or splits lines, retry with smaller batches.
    async translateBatch(texts, targetLang, signal) {
        const result = await requestTranslation(texts.join('\n'), 'auto', targetLang, signal);
        const lines = result.text.split('\n');
        if (texts.length === 1) {
            return { lines: [lines.join(' ')], sourceLang: result.sourceLang };
        }
        if (lines.length === texts.length) {
            return { lines, sourceLang: result.sourceLang };
        }

        const middle = Math.ceil(texts.length / 2);
        const first = await this.translateBatch(texts.slice(0, middle), targetLang, signal);
        const second = await this.translateBatch(texts.slice(middle), targetLang, signal);
        return { lines: [...first.lines, ...second.lines], sourceLang: result.sourceLang };
    },

    applyTranslation(node, text, translation) {
        const original = node.nodeValue;
        if (normalizeText(original) !== text) return; // The page changed it in the meantime

        const translated = original.match(/^\s*/)[0] + translation.trim() + original.match(/\s*$/)[0];
        node.nodeValue = translated;
        this.nodes.set(node, { original, translated });
    },

    // The lang attribute drives hyphenation, screen readers and casing such as i/İ
    setPageLanguage(lang) {
        if (this.originalLang !== undefined) return;
        this.originalLang = document.documentElement.getAttribute('lang');
        document.documentElement.setAttribute('lang', lang);
    },

    // Resolves to the detected source language, or null if there was nothing new to translate
    async translate(targetLang, onProgress) {
        const controller = new AbortController();
        const { signal } = controller;
        this.controller = controller;

        const groups = this.collectTexts();
        const batches = this.createBatches(groups.keys());
        const total = batches.length;
        let finished = 0;
        let sourceLang = null;

        const work = async () => {
            while (batches.length > 0 && !signal.aborted) {
                const texts = batches.shift();
                const result = await this.translateBatch(texts, targetLang, signal);
                if (signal.aborted) return;

                this.setPageLanguage(targetLang);
                texts.forEach((text, index) => {
                    groups.get(text).forEach(node => this.applyTranslation(node, text, result.lines[index]));
                });
                sourceLang = sourceLang || result.sourceLang;
                finished++;
                onProgress(finished / total);
            }
        };

        try {
            await Promise.all(Array.from({ length: MAX_PARALLEL_REQUESTS }, work));
            return sourceLang;
        } catch (error) {
            controller.abort(); // Stop the other requests as well
            throw error;
        } finally {
            if (this.controller === controller) this.controller = null;
        }
    },

    restore() {
        if (this.controller) {
            this.controller.abort();
            this.controller = null;
        }

        this.nodes.forEach(({ original, translated }, node) => {
            if (node.nodeValue === translated) node.nodeValue = original;
        });
        this.nodes.clear();

        if (this.originalLang === null) {
            document.documentElement.removeAttribute('lang');
        } else if (this.originalLang !== undefined) {
            document.documentElement.setAttribute('lang', this.originalLang);
        }
        this.originalLang = undefined;
    }
};
