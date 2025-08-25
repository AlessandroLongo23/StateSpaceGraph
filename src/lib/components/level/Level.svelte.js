export class Level {
    constructor(level) {
        this.level = level;
        this.pieces = [];
    }

    addPiece(piece) {
        this.pieces.push(piece);
    }

    removePiece(piece) {
        this.pieces = this.pieces.filter(p => p !== piece);
    }

    movePiece(piece, newPosition) {

    }
}