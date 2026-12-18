package de.friendsduel.round.musicquiz.deezer;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

/** MP3s of silence: MPEG-1 Layer III frames at 128 kbit/s and 44.1 kHz with empty side info. */
public final class SilentMp3 {

  public static final int FRAME_LENGTH = 417;
  public static final double FRAME_SECONDS = 1152.0 / 44100;

  private SilentMp3() {}

  public static byte[] of(int frames) {
    var mp3 = new ByteArrayOutputStream();
    for (int frame = 0; frame < frames; frame++) {
      mp3.writeBytes(frame());
    }
    return mp3.toByteArray();
  }

  /** With ID3 tags that name the song at both ends, and a leading Info frame. */
  public static byte[] tagged(int frames, String title) {
    var mp3 = new ByteArrayOutputStream();
    byte[] text = ("TIT2" + title).getBytes(StandardCharsets.ISO_8859_1);
    mp3.writeBytes(new byte[] {'I', 'D', '3', 4, 0, 0, 0, 0, 0, (byte) text.length});
    mp3.writeBytes(text);
    byte[] info = frame();
    System.arraycopy("Info".getBytes(StandardCharsets.ISO_8859_1), 0, info, 4 + 32, 4);
    mp3.writeBytes(info);
    mp3.writeBytes(of(frames));
    byte[] id3v1 = new byte[128];
    byte[] tag = ("TAG" + title).getBytes(StandardCharsets.ISO_8859_1);
    System.arraycopy(tag, 0, id3v1, 0, Math.min(tag.length, 128));
    mp3.writeBytes(id3v1);
    return mp3.toByteArray();
  }

  private static byte[] frame() {
    byte[] frame = new byte[FRAME_LENGTH];
    frame[0] = (byte) 0xff;
    frame[1] = (byte) 0xfb;
    frame[2] = (byte) 0x90;
    frame[3] = (byte) 0x44;
    return frame;
  }
}
