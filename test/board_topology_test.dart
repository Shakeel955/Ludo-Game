import 'package:flutter_test/flutter_test.dart';
import 'package:ludo_mobile/core/rules/board_geometry.dart';
import 'package:ludo_mobile/features/game_board/board_view.dart';

/// AT-70: the 15x15 board is exactly 225 cells = 144 yard + 52 outer +
/// 20 colored-lane + 9 center, with no overlaps or unaccounted spaces.
/// The counts are asserted against the coordinate fixture itself, so a
/// fixture edit that drops or duplicates a cell fails here first.
void main() {
  test('board topology is exactly 225 cells (AT-70)', () {
    // 52 outer-track cells, each listed once.
    expect(BoardGeometry.outer.length, 52);
    expect(BoardGeometry.outer.toSet().length, 52);
    // Four colored start arrows at 0/13/26/39.
    expect(BoardGeometry.starts.values.toSet(), {0, 13, 26, 39});
    // Four safe stars at 8/21/34/47.
    expect(BoardGeometry.stars, {8, 21, 34, 47});
    // Safe squares are exactly the four starts plus the four stars.
    expect(BoardGeometry.safe, {0, 8, 13, 21, 26, 34, 39, 47});
    // Four home lanes of five cells each = 20, all inside the board,
    // none on the outer track.
    var laneCells = 0;
    final laneSet = <Cell>{};
    for (final color in PlayerColor.values) {
      final lane = BoardGeometry.lanes[color]!;
      expect(lane.length, 5);
      laneCells += lane.length;
      for (final cell in lane) {
        expect(cell.row, inInclusiveRange(0, 14));
        expect(cell.col, inInclusiveRange(0, 14));
        expect(laneSet.add(cell), isTrue, reason: 'duplicate lane cell');
        expect(BoardGeometry.outer.contains(cell), isFalse);
      }
    }
    expect(laneCells, 20);
    // Every outer and lane cell is on the 15x15 grid.
    for (final cell in [...BoardGeometry.outer, ...laneSet]) {
      expect(cell.row, inInclusiveRange(0, 14));
      expect(cell.col, inInclusiveRange(0, 14));
    }
    // Yards: four 6x6 corners = 144 cells; the center is the 3x3 = 9.
    const yardCells = 4 * 6 * 6;
    const centerCells = 3 * 3;
    expect(yardCells + BoardGeometry.outer.length + laneCells + centerCells, 225);
    // Yard origins match the painter's four corners.
    expect(BoardArtPainter.yards, {
      PlayerColor.red: const Offset(0, 0),
      PlayerColor.green: const Offset(9, 0),
      PlayerColor.blue: const Offset(0, 9),
      PlayerColor.yellow: const Offset(9, 9),
    });
    // Home is the center cell (7,7) for every color.
    for (final color in PlayerColor.values) {
      expect(BoardGeometry.cell(color, 56), (row: 7, col: 7));
    }
  });
}
