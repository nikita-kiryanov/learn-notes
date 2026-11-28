// One exercise: a sequence of notes to name in order. Exercises are plain objects; this class
// groups the functions that create and update them. No page access. Depends on Music (letterAt).
class Exercise {
    static #lastLetter = null;

    // `clef` is a clef object from Music.CLEFS; `ledgers` is how many ledger lines notes may use
    // above and below the staff.
    static create(clef, ledgers, noteCount) {
        // Positions count half-spaces up from the bottom line (0 = bottom line, 8 = top line).
        // With no ledger lines, stay strictly on the staff. Otherwise also allow the space just
        // past the outermost ledger line.
        const minPosition = ledgers === 0 ? 0 : -2 * ledgers - 1;
        const maxPosition = ledgers === 0 ? 8 : 9 + 2 * ledgers;

        const notes = [];
        for (let i = 0; i < noteCount; i++) {
            let position;
            let letter;
            // Never put the same letter twice in a row, even across exersices.
            do {
                position = Exercise.#randomInt(minPosition, maxPosition);
                letter = Music.letterAt(clef, position);
            } while (letter === Exercise.#lastLetter);
            Exercise.#lastLetter = letter;
            notes.push({ position, letter, status: 'pending', missed: false });
        }

        return { clef, ledgers, notes, index: 0 };
    }

    // Records a guess for the current note and returns whether it was right. A wrong guess stays
    // on the same note; a right one moves to the next.
    static answer(exercise, letter) {
        const note = exercise.notes[exercise.index];
        if (note.letter !== letter) {
            note.missed = true;
            return false;
        }
        note.status = note.missed ? 'corrected' : 'correct';
        exercise.index++;
        return true;
    }

    static isFinished(exercise) {
        return exercise.index >= exercise.notes.length;
    }

    // A random whole number from min to max, both included.
    static #randomInt(min, max) {
        return min + Math.floor(Math.random() * (max - min + 1));
    }
}
