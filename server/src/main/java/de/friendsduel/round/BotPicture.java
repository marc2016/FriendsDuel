package de.friendsduel.round;

import java.util.function.Supplier;

/**
 * A picture a bot shows the language model along with its question. It is drawn only when the
 * question goes out.
 *
 * @param key tells pictures apart: the same key stands for the same picture
 * @param mediaType {@code image/png} or {@code image/jpeg}
 * @param image draws the picture
 */
public record BotPicture(String key, String mediaType, Supplier<byte[]> image) {}
