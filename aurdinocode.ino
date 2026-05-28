
#include <Servo.h>

Servo sorter;

char incomingData;

// Servo Positions
int centerPos = 90;

int vibrateLeft = 87;
int vibrateRight = 93;

int leftSort = 30;
int rightSort = 150;

bool isSorting = false;

void setup() {

  Serial.begin(9600);

  sorter.attach(9);

  sorter.write(centerPos);

  delay(1000);
}

// Vibrate only at center
void vibrateTray() {

  sorter.write(vibrateLeft);
  delay(35);

  sorter.write(vibrateRight);
  delay(35);
}

void loop() {

  // Vibrate continuously when empty
  if (!isSorting) {

    vibrateTray();
  }

  // Check AI Commands
  if (Serial.available() > 0) {

    incomingData = Serial.read();

    isSorting = true;

    // STOP vibration
    sorter.write(centerPos);

    delay(100);

    // CLASS A
    if (incomingData == 'A') {

      sorter.write(leftSort);

      delay(1200);
    }

    // CLASS B
    else if (incomingData == 'B') {

      sorter.write(rightSort);

      delay(1200);
    }

    // Return to center
    sorter.write(centerPos);

    delay(500);

    // Restart vibration
    isSorting = false;
  }
}
