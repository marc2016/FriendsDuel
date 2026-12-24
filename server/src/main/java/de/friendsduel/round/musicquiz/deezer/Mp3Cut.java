package de.friendsduel.round.musicquiz.deezer;

import java.io.ByteArrayOutputStream;
import java.util.Arrays;

/**
 * Cuts an MP3 at a frame boundary after a number of seconds, without decoding it. It drops ID3 tags
 * (they name title and artist) and a leading Xing or Info frame (it states the length of the whole
 * file), so that the cut says nothing about the song but its sound.
 */
public final class Mp3Cut {

  private static final int ID3V1_LENGTH = 128;
  private static final int[][] BITRATES_KBPS = {
    // MPEG-1 Layer III
    {0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, -1},
    // MPEG-2 and 2.5 Layer III
    {0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, -1},
  };
  private static final int[] MPEG1_SAMPLE_RATES = {44100, 48000, 32000};

  private Mp3Cut() {}

  /** The frames that make up the first {@code seconds} of the MP3, or all of them. */
  public static byte[] firstSeconds(byte[] mp3, double seconds) {
    int end = withoutId3v1(mp3);
    int at = afterId3v2(mp3);
    var cut = new ByteArrayOutputStream();
    double played = 0;
    boolean first = true;
    while (played < seconds) {
      at = nextFrameAt(mp3, at, end);
      if (at < 0) {
        break;
      }
      Frame frame = frameAt(mp3, at);
      if (frame == null || at + frame.length() > end) {
        break;
      }
      if (!(first && isXingOrInfo(mp3, at, frame))) {
        cut.write(mp3, at, frame.length());
        played += frame.seconds();
      }
      first = false;
      at += frame.length();
    }
    return cut.toByteArray();
  }

  /** The playing time of the frames of the MP3. */
  public static double secondsOf(byte[] mp3) {
    int end = withoutId3v1(mp3);
    int at = afterId3v2(mp3);
    double seconds = 0;
    while ((at = nextFrameAt(mp3, at, end)) >= 0) {
      Frame frame = frameAt(mp3, at);
      if (frame == null || at + frame.length() > end) {
        break;
      }
      seconds += frame.seconds();
      at += frame.length();
    }
    return seconds;
  }

  private static int afterId3v2(byte[] mp3) {
    if (mp3.length < 10 || mp3[0] != 'I' || mp3[1] != 'D' || mp3[2] != '3') {
      return 0;
    }
    int size =
        (mp3[6] & 0x7f) << 21 | (mp3[7] & 0x7f) << 14 | (mp3[8] & 0x7f) << 7 | (mp3[9] & 0x7f);
    boolean footer = (mp3[5] & 0x10) != 0;
    return Math.min(mp3.length, 10 + size + (footer ? 10 : 0));
  }

  private static int withoutId3v1(byte[] mp3) {
    int at = mp3.length - ID3V1_LENGTH;
    return at >= 0 && mp3[at] == 'T' && mp3[at + 1] == 'A' && mp3[at + 2] == 'G' ? at : mp3.length;
  }

  private static int nextFrameAt(byte[] mp3, int from, int end) {
    for (int at = from; at + 4 <= end; at++) {
      if ((mp3[at] & 0xff) == 0xff && (mp3[at + 1] & 0xe0) == 0xe0 && frameAt(mp3, at) != null) {
        return at;
      }
    }
    return -1;
  }

  private record Frame(int length, double seconds, int sideInfoLength) {}

  private static Frame frameAt(byte[] mp3, int at) {
    int b1 = mp3[at + 1] & 0xff;
    int b2 = mp3[at + 2] & 0xff;
    int b3 = mp3[at + 3] & 0xff;
    int version = (b1 >> 3) & 0b11; // 0: MPEG-2.5, 2: MPEG-2, 3: MPEG-1
    int layer = (b1 >> 1) & 0b11; // 1: Layer III
    int bitrateIndex = b2 >> 4;
    int sampleRateIndex = (b2 >> 2) & 0b11;
    int padding = (b2 >> 1) & 1;
    if (version == 1
        || layer != 1
        || bitrateIndex == 0
        || bitrateIndex == 15
        || sampleRateIndex == 3) {
      return null;
    }
    boolean mpeg1 = version == 3;
    int bitrate = BITRATES_KBPS[mpeg1 ? 0 : 1][bitrateIndex] * 1000;
    int sampleRate = MPEG1_SAMPLE_RATES[sampleRateIndex] / (mpeg1 ? 1 : version == 2 ? 2 : 4);
    int samples = mpeg1 ? 1152 : 576;
    int length = (samples / 8) * bitrate / sampleRate + padding;
    boolean mono = (b3 >> 6) == 0b11;
    int sideInfo = mpeg1 ? (mono ? 17 : 32) : (mono ? 9 : 17);
    return length < 4 ? null : new Frame(length, (double) samples / sampleRate, sideInfo);
  }

  private static boolean isXingOrInfo(byte[] mp3, int at, Frame frame) {
    int tag = at + 4 + frame.sideInfoLength();
    if (tag + 4 > mp3.length) {
      return false;
    }
    byte[] name = Arrays.copyOfRange(mp3, tag, tag + 4);
    return Arrays.equals(name, "Xing".getBytes()) || Arrays.equals(name, "Info".getBytes());
  }
}
