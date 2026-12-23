package de.friendsduel.storage;

import com.fasterxml.jackson.annotation.JsonAutoDetect.Visibility;
import de.friendsduel.room.RoomLook;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypes;
import tools.jackson.core.JsonGenerator;
import tools.jackson.core.JsonParser;
import tools.jackson.databind.DeserializationContext;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.SerializationContext;
import tools.jackson.databind.deser.DeserializationProblemHandler;
import tools.jackson.databind.deser.std.StdDeserializer;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.module.SimpleModule;
import tools.jackson.databind.ser.std.StdSerializer;

// Rooms are saved as their records' fields; a round as the id of its type and its state.
final class RoomJson {

  private RoomJson() {}

  static JsonMapper mapperFrom(JsonMapper json, RoundTypes roundTypes) {
    return json.rebuild()
        .changeDefaultVisibility(visibility ->
            visibility
                .withFieldVisibility(Visibility.ANY)
                .withGetterVisibility(Visibility.NONE)
                .withIsGetterVisibility(Visibility.NONE))
        .addModule(
            new SimpleModule()
                .addSerializer(new RoundSerializer())
                .addDeserializer(Round.class, new RoundDeserializer(roundTypes)))
        .addHandler(new LookNoLongerOffered())
        .build();
  }

  // A saved room may hold a look that is no longer offered, such as Primetime or Comic-Pop; it is
  // read as none, which the room takes as the default look Pixel. A message asking for such a look
  // stays unreadable.
  private static final class LookNoLongerOffered extends DeserializationProblemHandler {

    @Override
    public Object handleWeirdStringValue(
        DeserializationContext context, Class<?> targetType, String value, String failure) {
      return targetType == RoomLook.class ? null : NOT_HANDLED;
    }
  }

  private static final class RoundSerializer extends StdSerializer<Round<?>> {

    RoundSerializer() {
      super(Round.class);
    }

    @Override
    public void serialize(Round<?> round, JsonGenerator generator, SerializationContext context) {
      generator.writeStartObject();
      generator.writeStringProperty("type", round.type().id());
      generator.writePOJOProperty("state", round.state());
      generator.writeEndObject();
    }
  }

  private static final class RoundDeserializer extends StdDeserializer<Round<?>> {

    private final RoundTypes roundTypes;

    RoundDeserializer(RoundTypes roundTypes) {
      super(Round.class);
      this.roundTypes = roundTypes;
    }

    @Override
    public Round<?> deserialize(JsonParser parser, DeserializationContext context) {
      JsonNode saved = context.readTree(parser);
      return roundOf(
          roundTypes.roundType(saved.get("type").asString()), saved.get("state"), context);
    }

    private static <R> Round<R> roundOf(
        RoundType<?, R> type, JsonNode state, DeserializationContext context) {
      return new Round<>(type, context.readTreeAsValue(state, type.stateType()));
    }
  }
}
