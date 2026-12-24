package de.friendsduel.bots;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.siteadmin.LanguageModel;
import org.junit.jupiter.api.Test;

class RoomAiKeysTest {

  private final InMemoryRoomAiKeyStore store = new InMemoryRoomAiKeyStore();
  private final RoomAiKeys keys = new RoomAiKeys(store, "");

  @Test
  void theKeySavedLastIsInUseAndGoesOnlyToItsProvider() {
    keys.save("ABCDE", AiProvider.OPENAI, "model-a", "key-a");
    keys.save("ABCDE", AiProvider.MISTRAL, "model-b", "key-b");

    assertThat(keys.modelInUse("ABCDE"))
        .contains(new LanguageModel("https://api.mistral.ai/v1", "model-b", "key-b"));
    assertThat(keys.of("ABCDE")).hasSize(2);
    assertThat(keys.modelInUse("FGHJK")).isEmpty();
  }

  @Test
  void anotherProviderWithAKeyCanBeChosen() {
    keys.save("ABCDE", AiProvider.OPENAI, "model-a", "key-a");
    keys.save("ABCDE", AiProvider.MISTRAL, "model-b", "key-b");

    assertThat(keys.use("ABCDE", AiProvider.OPENAI)).isTrue();
    assertThat(keys.use("ABCDE", AiProvider.GOOGLE)).isFalse();

    assertThat(keys.modelInUse("ABCDE").orElseThrow().apiKey()).isEqualTo("key-a");
  }

  @Test
  void removingTheKeyInUseGoesOnWithAnotherOneAndThenWithNone() {
    keys.save("ABCDE", AiProvider.OPENAI, "model-a", "key-a");
    keys.save("ABCDE", AiProvider.MISTRAL, "model-b", "key-b");

    keys.remove("ABCDE", AiProvider.MISTRAL);
    assertThat(keys.modelInUse("ABCDE").orElseThrow().apiKey()).isEqualTo("key-a");
    keys.remove("ABCDE", AiProvider.OPENAI);

    assertThat(keys.modelInUse("ABCDE")).isEmpty();
    assertThat(store.all()).isEmpty();
  }

  @Test
  void theKeysAreThereAgainAfterARestartAndGoneWithTheRoom() {
    keys.save("ABCDE", AiProvider.OPENAI, "model-a", "key-a");
    keys.save("ABCDE", AiProvider.MISTRAL, "model-b", "key-b");

    var restarted = new RoomAiKeys(store, "");
    assertThat(restarted.of("ABCDE")).hasSize(2);
    assertThat(restarted.modelInUse("ABCDE").orElseThrow().apiKey()).isEqualTo("key-b");

    restarted.forgetRoom("ABCDE");
    assertThat(restarted.modelInUse("ABCDE")).isEmpty();
  }

  @Test
  void aKeyIsNotPartOfTheTextOfARecord() {
    keys.save("ABCDE", AiProvider.OPENAI, "model-a", "key-a");

    assertThat(keys.of("ABCDE").toString()).contains("model-a").doesNotContain("key-a");
    assertThat(keys.modelInUse("ABCDE").toString()).doesNotContain("key-a");
  }
}
