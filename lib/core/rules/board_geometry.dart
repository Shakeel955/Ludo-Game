/// Exact coordinate fixture from the SRS v1.4 board, with OD-04/07 behavior.
/// Coordinates are zero-based (row, column); movement behavior lives in engine.
enum PlayerColor { red, green, yellow, blue }

typedef Cell = ({int row, int col});

abstract final class BoardGeometry {
  static const outer = <Cell>[
    (row: 6, col: 1),
    (row: 6, col: 2),
    (row: 6, col: 3),
    (row: 6, col: 4),
    (row: 6, col: 5),
    (row: 5, col: 6),
    (row: 4, col: 6),
    (row: 3, col: 6),
    (row: 2, col: 6),
    (row: 1, col: 6),
    (row: 0, col: 6),
    (row: 0, col: 7),
    (row: 0, col: 8),
    (row: 1, col: 8),
    (row: 2, col: 8),
    (row: 3, col: 8),
    (row: 4, col: 8),
    (row: 5, col: 8),
    (row: 6, col: 9),
    (row: 6, col: 10),
    (row: 6, col: 11),
    (row: 6, col: 12),
    (row: 6, col: 13),
    (row: 6, col: 14),
    (row: 7, col: 14),
    (row: 8, col: 14),
    (row: 8, col: 13),
    (row: 8, col: 12),
    (row: 8, col: 11),
    (row: 8, col: 10),
    (row: 8, col: 9),
    (row: 9, col: 8),
    (row: 10, col: 8),
    (row: 11, col: 8),
    (row: 12, col: 8),
    (row: 13, col: 8),
    (row: 14, col: 8),
    (row: 14, col: 7),
    (row: 14, col: 6),
    (row: 13, col: 6),
    (row: 12, col: 6),
    (row: 11, col: 6),
    (row: 10, col: 6),
    (row: 9, col: 6),
    (row: 8, col: 5),
    (row: 8, col: 4),
    (row: 8, col: 3),
    (row: 8, col: 2),
    (row: 8, col: 1),
    (row: 8, col: 0),
    (row: 7, col: 0),
    (row: 6, col: 0),
  ];
  static const starts = {
    PlayerColor.red: 0,
    PlayerColor.green: 13,
    PlayerColor.yellow: 26,
    PlayerColor.blue: 39,
  };
  static const safe = {0, 8, 13, 21, 26, 34, 39, 47};
  static const stars = {8, 21, 34, 47};
  static const lanes = <PlayerColor, List<Cell>>{
    PlayerColor.red: [
      (row: 7, col: 1),
      (row: 7, col: 2),
      (row: 7, col: 3),
      (row: 7, col: 4),
      (row: 7, col: 5),
    ],
    PlayerColor.green: [
      (row: 1, col: 7),
      (row: 2, col: 7),
      (row: 3, col: 7),
      (row: 4, col: 7),
      (row: 5, col: 7),
    ],
    PlayerColor.yellow: [
      (row: 7, col: 13),
      (row: 7, col: 12),
      (row: 7, col: 11),
      (row: 7, col: 10),
      (row: 7, col: 9),
    ],
    PlayerColor.blue: [
      (row: 13, col: 7),
      (row: 12, col: 7),
      (row: 11, col: 7),
      (row: 10, col: 7),
      (row: 9, col: 7),
    ],
  };
  static int outerIndex(PlayerColor color, int progress) =>
      (starts[color]! + progress) % 52;

  static Cell cell(PlayerColor color, int progress) {
    if (progress < 0 || progress > 56) {
      throw ArgumentError.value(progress, 'progress');
    }
    if (progress <= 50) return outer[outerIndex(color, progress)];
    if (progress <= 55) return lanes[color]![progress - 51];
    return (row: 7, col: 7);
  }
}
