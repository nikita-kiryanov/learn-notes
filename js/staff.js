class Staff {
    static #SPACE = 10; // distance between staff lines, in SVG units
    static #SVG_NS = 'http://www.w3.org/2000/svg';

    // Staff positions: half-spaces up from the bottom line.
    static #BOTTOM_LINE = 0;
    static #MIDDLE_LINE = 4; // notes below it get stems up, the rest stems down
    static #TOP_LINE = 8;
    static #MARGIN_ABOVE = 2; // positions above the highest possible ledger line
    static #MARGIN_BELOW = 3; // positions below the lowest possible ledger line
    static #MIN_TOP_POSITION = 12; // keeps room above the staff for the tallest clef
    static #MAX_BOTTOM_POSITION = -5; // keeps room below the staff for the lowest clef

    // Lengths in staff spaces.
    static #CLEF_X = 0.8;
    static #FIRST_NOTE_X = 5.5;
    static #NOTE_SPACING = 4;
    static #END_PADDING = 3; // from the last note to the right edge
    static #STAFF_END_INSET = 0.1; // staff lines stop this far short of the right edge
    static #THICK_BAR_WIDTH = 0.5;
    static #BAR_GAP = 0.5; // between the thin and the thick final barline
    static #HIGHLIGHT_WIDTH = 3.4; // highlight behind the current note
    static #HIGHLIGHT_RADIUS = 0.6;
    static #LEDGER_HALF_LENGTH = 1.1;
    static #HEAD_RADIUS_X = 0.66;
    static #HEAD_RADIUS_Y = 0.44;
    static #HEAD_TILT = -20; // degrees
    static #STEM_OFFSET = 0.6; // from the note's centre to its stem
    static #STEM_INSET = 0.1; // how far the stem starts inside the notehead
    static #STEM_LENGTH = 3.5;
    static #LABEL_GAP = 1.6; // from the bottom of the drawing to the letter labels' baseline
    static #BOTTOM_PADDING = 0.6; // below the letter labels

    // Clef outlines from the Bravura font, keyed by clef symbol. Unlike the rest of the project
    // (MIT), these are under the SIL Open Font License 1.1; see assets/bravura-ofl.txt.
    // In font units: 250 per staff space, y pointing up, and the origin on the staff line the
    // clef marks.
    static #OUTLINE_UNITS_PER_SPACE = 250;
    static #CLEF_OUTLINES = {
        G: [
            'M376 415C374 427 376 428 382 434C398 449 419 470 438 491C522 583 572 702 572 815',
            'C572 902 548 988 507 1048C492 1070 466 1098 455 1098C441 1098 410 1072 390 1050',
            'C316 968 292 843 292 739C292 681 299 616 306 575C308 563 309 561 297 551',
            'C233 498 164 437 112 373C43 287 0 194 0 87C0 -87 119 -252 364 -252',
            'C387 -252 413 -250 433 -246C444 -244 446 -243 448 -255C460 -322 475 -409 475 -456',
            'C475 -604 375 -622 316 -622C262 -622 236 -606 236 -593C236 -586 245 -583 268 -576',
            'C299 -567 335 -540 335 -482C335 -427 300 -380 239 -380C172 -380 132 -433 132 -495',
            'C132 -560 171 -658 322 -658C389 -658 519 -628 519 -458C519 -401 501 -306 490 -244',
            'C488 -232 489 -233 503 -227C604 -187 671 -102 671 11C671 139 577 252 430 252',
            'C404 252 404 252 401 270ZM470 943C503 943 530 916 530 861C530 792 497 728 419 650',
            'C403 634 379 611 356 591C349 585 345 586 343 599C339 625 337 659 337 691',
            'C337 847 409 943 470 943ZM361 262C364 243 364 244 346 238C258 208 201 129 201 44',
            'C201 -46 248 -110 316 -133C324 -136 336 -139 343 -139C351 -139 355 -134 355 -128',
            'C355 -121 347 -118 340 -115C298 -97 268 -54 268 -8C268 49 307 92 368 109',
            'C384 113 386 112 388 101L438 -197C440 -208 439 -208 424 -211',
            'C408 -214 388 -216 368 -216C193 -216 80 -119 80 20C80 79 90 158 173 252',
            'C233 319 279 356 326 394C336 402 338 401 340 390ZM430 103C428 115 429 118 441 117',
            'C522 110 589 42 589 -46C589 -109 551 -160 495 -188C483 -194 481 -194 479 -182Z',
        ].join(''),
        F: [
            'M252 262C78 262 0 135 0 39C0 -41 42 -110 123 -110C186 -110 229 -66 229 -4',
            'C229 60 182 100 133 100C106 100 96 93 83 93C70 93 67 101 67 111',
            'C67 151 127 224 229 224C335 224 381 120 381 -37C381 -140 359 -260 297 -356',
            'C237 -449 134 -534 10 -605C1 -610 -5 -615 -5 -623C-5 -629 -1 -635 8 -635',
            'C13 -635 19 -633 25 -630C158 -565 286 -489 392 -375C479 -281 531 -159 531 -28',
            'C531 146 425 262 252 262ZM629 180C598 180 574 156 574 125C574 94 598 70 629 70',
            'C660 70 684 94 684 125C684 156 660 180 629 180ZM630 -71C599 -71 576 -94 576 -125',
            'C576 -156 599 -179 630 -179C661 -179 684 -156 684 -125C684 -94 661 -71 630 -71Z',
        ].join(''),
        C: [
            'M230 482C230 496 223 503 209 503H208C194 503 187 496 187 482V-482',
            'C187 -496 194 -503 208 -503H209C223 -503 230 -496 230 -482V-44',
            'C230 -36 235 -37 239 -38C265 -45 307 -71 328 -184C331 -200 337 -209 347 -209',
            'C358 -209 363 -199 368 -182C381 -138 404 -89 475 -89C540 -89 558 -153 558 -284',
            'C558 -415 535 -474 452 -474C430 -474 410 -471 394 -466C377 -461 367 -454 367 -447',
            'C367 -442 383 -436 394 -432C414 -425 434 -405 434 -367C434 -323 405 -298 366 -298',
            'C323 -298 289 -327 289 -380C289 -443 344 -506 463 -506C627 -506 699 -391 699 -287',
            'C699 -149 623 -53 490 -53C461 -53 442 -58 429 -62C424 -64 418 -65 413 -65',
            'C409 -65 404 -64 400 -61C386 -52 364 -20 364 0C364 20 386 52 400 61',
            'C404 64 409 65 413 65C418 65 424 64 429 62C442 58 461 53 490 53',
            'C623 53 699 149 699 287C699 391 627 506 463 506C344 506 289 443 289 380',
            'C289 327 323 298 366 298C405 298 434 323 434 367C434 405 414 425 394 432',
            'C383 436 367 442 367 447C367 454 377 461 394 466C410 471 430 474 452 474',
            'C535 474 558 415 558 284C558 153 540 89 475 89C404 89 381 138 368 182',
            'C363 199 358 209 347 209C337 209 331 200 328 184C307 71 265 45 239 38',
            'C235 37 230 36 230 44ZM21 503C7 503 0 496 0 482V-482C0 -496 7 -503 21 -503H107',
            'C121 -503 128 -496 128 -482V482C128 496 121 503 107 503Z',
        ].join(''),
    };

    // Returns an <svg> element for the exercise. `flash` marks the current note as just answered
    // wrongly.
    static draw(exercise, flash = false) {
        const space = Staff.#SPACE;
        const { clef, notes, ledgers } = exercise;
        // Staff positions at the top and bottom of the drawing.
        const topPosition = Math.max(
            Staff.#TOP_LINE + 2 * ledgers + Staff.#MARGIN_ABOVE, Staff.#MIN_TOP_POSITION);
        const bottomPosition = Math.min(
            Staff.#BOTTOM_LINE - 2 * ledgers - Staff.#MARGIN_BELOW, Staff.#MAX_BOTTOM_POSITION);
        const yOf = position => (topPosition - position) * space / 2;
        const labelY = yOf(bottomPosition) + Staff.#LABEL_GAP * space;
        const height = labelY + Staff.#BOTTOM_PADDING * space;
        const firstNoteX = Staff.#FIRST_NOTE_X * space;
        const noteSpacing = Staff.#NOTE_SPACING * space;
        const width = firstNoteX + (notes.length - 1) * noteSpacing + Staff.#END_PADDING * space;
        const staffEndX = width - Staff.#STAFF_END_INSET * space;
        const topLineY = yOf(Staff.#TOP_LINE);
        const bottomLineY = yOf(Staff.#BOTTOM_LINE);
        const parts = [];

        const currentNoteX = firstNoteX + exercise.index * noteSpacing;
        parts.push(Staff.#svg('rect', {
            class: 'cursor',
            x: currentNoteX - Staff.#HIGHLIGHT_WIDTH / 2 * space,
            y: yOf(topPosition),
            width: Staff.#HIGHLIGHT_WIDTH * space,
            height: yOf(bottomPosition) - yOf(topPosition),
            rx: Staff.#HIGHLIGHT_RADIUS * space,
        }));

        for (let position = Staff.#BOTTOM_LINE; position <= Staff.#TOP_LINE; position += 2) {
            const lineY = yOf(position);
            parts.push(Staff.#svg('line', {
                class: 'staff-line',
                x1: 0,
                x2: staffEndX,
                y1: lineY,
                y2: lineY,
            }));
        }

        const thickBarX = staffEndX - Staff.#THICK_BAR_WIDTH * space;
        const thinBarX = thickBarX - Staff.#BAR_GAP * space;
        parts.push(Staff.#svg('line', {
            class: 'bar',
            x1: thinBarX,
            x2: thinBarX,
            y1: topLineY,
            y2: bottomLineY,
        }));
        parts.push(Staff.#svg('rect', {
            class: 'bar-thick',
            x: thickBarX,
            y: topLineY,
            width: Staff.#THICK_BAR_WIDTH * space,
            height: bottomLineY - topLineY,
        }));
        parts.push(Staff.#clef(clef, yOf));

        notes.forEach((note, i) => {
            const isCurrent = i === exercise.index;
            const x = firstNoteX + i * noteSpacing;
            parts.push(Staff.#note(note, x, yOf, labelY, isCurrent, isCurrent && flash));
        });

        const label = `${clef.name} clef, ${notes.length} notes`;
        const viewBox = `0 0 ${width} ${height}`;
        return Staff.#svg('svg', { viewBox, role: 'img', 'aria-label': label }, parts);
    }

    // Places the clef outline with its origin on the staff line the clef marks, scaled from font
    // units to staff spaces and flipped (font y points up, SVG y points down).
    static #clef(clef, yOf) {
        const x = Staff.#CLEF_X * Staff.#SPACE;
        const lineY = yOf(Staff.#BOTTOM_LINE + 2 * (clef.line - 1));
        const scale = Staff.#SPACE / Staff.#OUTLINE_UNITS_PER_SPACE;
        return Staff.#svg('path', {
            class: 'clef',
            d: Staff.#CLEF_OUTLINES[clef.symbol],
            transform: `translate(${x} ${lineY}) scale(${scale} ${-scale})`,
        });
    }

    static #note(note, x, yOf, labelY, isCurrent, flash) {
        const space = Staff.#SPACE;
        const noteY = yOf(note.position);
        const parts = [];

        for (let position = Staff.#BOTTOM_LINE - 2; position >= note.position; position -= 2)
            parts.push(Staff.#ledger(x, yOf(position)));
        for (let position = Staff.#TOP_LINE + 2; position <= note.position; position += 2)
            parts.push(Staff.#ledger(x, yOf(position)));

        // Stems go up on the right of the head, or down on its left.
        const stemDirection = note.position < Staff.#MIDDLE_LINE ? -1 : 1;
        const stemX = x - stemDirection * Staff.#STEM_OFFSET * space;
        parts.push(Staff.#svg('line', {
            class: 'stem',
            x1: stemX,
            x2: stemX,
            y1: noteY + stemDirection * Staff.#STEM_INSET * space,
            y2: noteY + stemDirection * Staff.#STEM_LENGTH * space,
        }));
        parts.push(Staff.#svg('ellipse', {
            class: 'head',
            cx: x,
            cy: noteY,
            rx: Staff.#HEAD_RADIUS_X * space,
            ry: Staff.#HEAD_RADIUS_Y * space,
            transform: `rotate(${Staff.#HEAD_TILT} ${x} ${noteY})`,
        }));

        if (note.status !== 'pending') {
            const labelAttributes = { class: 'label', x, y: labelY, 'text-anchor': 'middle' };
            parts.push(Staff.#svg('text', labelAttributes, [note.letter]));
        }

        const classes = ['note', isCurrent ? 'current' : note.status];
        if (flash)
            classes.push('flash');
        return Staff.#svg('g', { class: classes.join(' ') }, parts);
    }

    static #ledger(x, ledgerY) {
        return Staff.#svg('line', {
            class: 'ledger',
            x1: x - Staff.#LEDGER_HALF_LENGTH * Staff.#SPACE,
            x2: x + Staff.#LEDGER_HALF_LENGTH * Staff.#SPACE,
            y1: ledgerY,
            y2: ledgerY,
        });
    }

    // Creates an SVG element with the given attributes; string children become text nodes.
    static #svg(tag, attributes = {}, children = []) {
        const element = document.createElementNS(Staff.#SVG_NS, tag);
        for (const [name, value] of Object.entries(attributes))
            element.setAttribute(name, value);
        element.append(...children);
        return element;
    }
}
