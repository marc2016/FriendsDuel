package de.friendsduel.drawing;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.RejectionException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class SheetTest {

  @Test
  void readsAPieceWithStrokeToolAndPoints() {
    StrokePiece piece = StrokePiece.read("3:e:0a0brs0k");

    assertThat(piece).isEqualTo(new StrokePiece(3, "e", "0a0brs0k"));
    assertThat(piece.pointCount()).isEqualTo(2);
  }

  @ParameterizedTest
  @ValueSource(
      strings = {"", "0:0:0a0b", "1:6:0a0b", "1:0:", "1:0:0a0", "1:0:0A0B", "1:0:sa0b", "1:0:0akv"})
  void rejectsAnythingElseOrAPointOutsideTheSheet(String text) {
    assertThatThrownBy(() -> StrokePiece.read(text))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieser Strich ist ungültig.");
  }

  @Test
  void rejectsAPieceWithMoreThan400Points() {
    assertThatThrownBy(() -> StrokePiece.read("1:0:" + "0a0b".repeat(401)))
        .isInstanceOf(RejectionException.class);
    assertThat(StrokePiece.read("1:0:" + "0a0b".repeat(400)).pointCount()).isEqualTo(400);
  }

  @Test
  void aPieceOfTheSameStrokeContinuesItAndALaterStrokeStartsANewOne() {
    Sheet sheet =
        Sheet.empty()
            .with(StrokePiece.read("1:0:0a0b"))
            .with(StrokePiece.read("1:0:0c0d"))
            .with(StrokePiece.read("2:3:0e0f"));

    assertThat(sheet.texts()).containsExactly("1:0:0a0b0c0d", "2:3:0e0f");
    assertThat(sheet.pointCount()).isEqualTo(3);
  }

  @Test
  void anEarlierStrokeOrAnotherToolForTheSameStrokeIsInvalid() {
    Sheet sheet = Sheet.empty().with(StrokePiece.read("2:0:0a0b"));

    assertThatThrownBy(() -> sheet.requireRoomFor(StrokePiece.read("1:0:0a0b")))
        .hasMessage("Dieser Strich ist ungültig.");
    assertThatThrownBy(() -> sheet.requireRoomFor(StrokePiece.read("2:1:0a0b")))
        .hasMessage("Dieser Strich ist ungültig.");
  }

  @Test
  void aSheetWith20000PointsIsFull() {
    Sheet sheet = Sheet.empty();
    for (int stroke = 1; stroke <= 50; stroke++) {
      sheet = sheet.with(StrokePiece.read(stroke + ":0:" + "0a0b".repeat(400)));
    }

    Sheet full = sheet;
    assertThatThrownBy(() -> full.requireRoomFor(StrokePiece.read("51:0:0a0b")))
        .hasMessage("Das Bild ist voll.");
  }

  @Test
  void aSheetWith1000StrokesTakesNoNewStrokeButMayContinueTheLast() {
    Sheet sheet = Sheet.empty();
    for (int stroke = 1; stroke <= 1000; stroke++) {
      sheet = sheet.with(StrokePiece.read(stroke + ":0:0a0b"));
    }

    Sheet full = sheet;
    assertThatThrownBy(() -> full.requireRoomFor(StrokePiece.read("1001:0:0a0b")))
        .hasMessage("Das Bild ist voll.");
    full.requireRoomFor(StrokePiece.read("1000:0:0a0b"));
  }

  @Test
  void takingTheLastStrokeBackLeavesTheEarlierOnesAndAnEmptySheetEmpty() {
    Sheet sheet =
        Sheet.empty()
            .with(StrokePiece.read("1:0:0a0b"))
            .with(StrokePiece.read("2:3:0c0d"))
            .with(StrokePiece.read("2:3:0e0f"));

    assertThat(sheet.withoutLastStroke().texts()).containsExactly("1:0:0a0b");
    assertThat(Sheet.empty().withoutLastStroke()).isEqualTo(Sheet.empty());
  }
}
