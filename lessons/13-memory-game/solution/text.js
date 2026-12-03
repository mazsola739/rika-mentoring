export const TEXT = {
  hu: {
    title: 'Memóriajáték',
    moves: (n) => `Lépések: ${n}`,
    best: (n) => (n ? `Legjobb: ${n}` : 'Még nincs rekord'),
    pairs: 'Párok száma',
    newGame: 'Új játék',
    hidden: 'Fordított kártya',
    won: 'Nyertél!',
    wonIn: (n) => `${n} lépésből megtaláltad az összes párt.`,
  },
  en: {
    title: 'Memory Game',
    moves: (n) => `Moves: ${n}`,
    best: (n) => (n ? `Best: ${n}` : 'No record yet'),
    pairs: 'Number of pairs',
    newGame: 'New game',
    hidden: 'Face-down card',
    won: 'You won!',
    wonIn: (n) => `You found every pair in ${n} moves.`,
  },
}
