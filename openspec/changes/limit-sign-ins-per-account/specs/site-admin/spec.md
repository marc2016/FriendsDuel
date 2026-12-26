## ADDED Requirements

### Requirement: Herkunft hinter mehreren Proxys
Der Betreiber SHALL angeben können, wie viele weitere Proxys vor FriendsDuel stehen. Das System SHALL daraus die Netzadresse des Geräts bestimmen und MUST NOT Adressen glauben, die das Gerät selbst mitschickt.

#### Scenario: Zwei Geräte hinter einem HTTPS-Proxy
- **GIVEN** ein weiterer Proxy ist angegeben und ein Gerät dahinter ist gesperrt
- **WHEN** ein anderes Gerät über denselben Proxy das richtige Geheimnis eingibt
- **THEN** gelingt die Anmeldung
