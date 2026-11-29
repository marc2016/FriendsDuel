package de.friendsduel.room;

public class RejectionException extends RuntimeException {

  private static final long serialVersionUID = 1L;

  public RejectionException(String messageForVisitor) {
    super(messageForVisitor);
  }
}
