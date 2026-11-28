class Music {
    static LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];

    // `symbol` and `line` say which clef symbol to draw and on which staff line
    // (counted from the bottom, 1-5); `bottomLetter` is the note on the bottom staff line.
    static CLEFS = {
        treble: { name: 'Treble', symbol: 'G', line: 2, bottomLetter: 'E' },
        bass: { name: 'Bass', symbol: 'F', line: 4, bottomLetter: 'G' },
        alto: { name: 'Alto', symbol: 'C', line: 3, bottomLetter: 'F' },
        tenor: { name: 'Tenor', symbol: 'C', line: 4, bottomLetter: 'D' },
        soprano: { name: 'Soprano', symbol: 'C', line: 1, bottomLetter: 'C' },
        mezzo: { name: 'Mezzo-soprano', symbol: 'C', line: 2, bottomLetter: 'A' },
        baritone: { name: 'Baritone', symbol: 'F', line: 3, bottomLetter: 'B' },
    };

    // The letter of the note at a staff position: half-spaces up from the bottom line, so each
    // step up is the next letter. Negative positions are below the staff.
    static letterAt(clef, position) {
        const index = Music.LETTERS.indexOf(clef.bottomLetter) + position;
        return Music.LETTERS[((index % 7) + 7) % 7];
    }
}
