// Loading, validating and saving settings. Depends on Music (CLEFS).
class Settings {
    static DEFAULTS = Object.freeze({ clef: 'treble', ledgers: 0, noteCount: 8 });
    static #KEY = 'learn-notes:settings';

    static load() {
        let stored = {};
        try {
            stored = JSON.parse(localStorage.getItem(Settings.#KEY)) ?? {};
        } catch {}
        return Settings.normalize({ ...Settings.DEFAULTS, ...stored });
    }

    static save(settings) {
        try {
            localStorage.setItem(Settings.#KEY, JSON.stringify(settings));
        } catch {}
    }

    // Turns raw values (from storage or the settings form) into valid settings. A clef that isn't
    // in Music.CLEFS falls back to the default.
    static normalize(raw) {
        const noteCount = Number(raw.noteCount) || Settings.DEFAULTS.noteCount;
        return {
            clef: Object.hasOwn(Music.CLEFS, raw.clef) ? raw.clef : Settings.DEFAULTS.clef,
            ledgers: Settings.#clamp(Number(raw.ledgers) || 0, 0, 4),
            noteCount: Settings.#clamp(noteCount, 1, 20),
        };
    }

    static #clamp(value, min, max) {
        return Math.min(max, Math.max(min, Math.round(value)));
    }
}
