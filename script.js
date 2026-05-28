
const URL ="https://teachablemachine.withgoogle.com/models/_uTIDa5Zt/";

let model, webcam;
let port, writer;

let lastPredictionTime = 0;

async function connectArduino() {

  try {

    port = await navigator.serial.requestPort();

    await port.open({ baudRate: 9600 });

    writer = port.writable.getWriter();

    document.getElementById("prediction")
      .innerHTML = "Arduino Connected ✅";

  } catch (error) {

    console.log(error);

    document.getElementById("prediction")
      .innerHTML = "Arduino Connection Failed ❌";
  }
}

async function init() {

  // Load AI Model
  model = await tmImage.load(
    URL + "model.json",
    URL + "metadata.json"
  );

  // Webcam Setup
  webcam = new tmImage.Webcam(
    350,
    350,
    true
  );

  await webcam.setup();

  await webcam.play();

  document
    .getElementById("webcam-container")
    .appendChild(webcam.canvas);

  window.requestAnimationFrame(loop);

  document.getElementById("prediction")
    .innerHTML = "AI Model Loaded 🚀";
}

async function loop() {

  webcam.update();

  await predict();

  window.requestAnimationFrame(loop);
}

async function predict() {

  const prediction =
    await model.predict(webcam.canvas);

  // Prevent rapid repeated detections
  if (
    Date.now() - lastPredictionTime
    < 2000
  ) {
    return;
  }

  // CLASS A
  if (prediction[0].probability > 0.98) {

    document.getElementById("prediction")
      .innerHTML =
      "Class A Detected 🔵";

    if (writer) {

      await writer.write(
        new TextEncoder().encode("A")
      );
    }

    lastPredictionTime = Date.now();
  }

  // CLASS B
  else if (
    prediction[1].probability > 0.98
  ) {

    document.getElementById("prediction")
      .innerHTML =
      "Class B Detected 🟢";

    if (writer) {

      await writer.write(
        new TextEncoder().encode("B")
      );
    }

    lastPredictionTime = Date.now();
  }

  // EMPTY
  else if (
    prediction[2].probability > 0.98
  ) {

    document.getElementById("prediction")
      .innerHTML =
      "No Object Detected ⚪";
  }
}

init();

