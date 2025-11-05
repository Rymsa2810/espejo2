// Elementos
const publicidad = document.getElementById('publicidad');
const camara = document.getElementById('camara');
const videoCamara = document.getElementById('videoCamara');
const mensaje = document.getElementById('mensaje');
const mediaDisplay = document.getElementById('mediaDisplay');

// Archivos en la raíz
const mediaFiles = ["video1.mp4", "video2.mp4", "imagen1.jpg"];
let currentMedia = 0;

// Mensajes motivacionales
const mensajes = [
  "¡Tú puedes lograrlo!",
  "Este producto está hecho para ti.",
  "¡Luce increíble hoy!",
  "¡Atrévete a probar algo nuevo!",
  "Tu mejor versión empieza aquí.",
  "¡Siente la diferencia!"
];

// Cambiar entre videos e imágenes
function nextMedia() {
  currentMedia = (currentMedia + 1) % mediaFiles.length;
  const file = mediaFiles[currentMedia];

  if (file.endsWith('.mp4')) {
    const video = document.createElement('video');
    video.src = file;
    video.autoplay = true;
    video.loop = false;
    video.muted = true;
    video.playsInline = true;
    video.id = "mediaDisplay";
    video.style.width = "100%";
    video.style.height = "100%";
    video.style.objectFit = "cover";
    video.onended = nextMedia;
    publicidad.replaceChildren(video);
  } else {
    const img = document.createElement('img');
    img.src = file;
    img.id = "mediaDisplay";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    publicidad.replaceChildren(img);
    setTimeout(nextMedia, 8000); // Mostrar imagen 8 segundos
  }
}

// Iniciar loop de publicidad
nextMedia();

// Configurar MediaPipe
let lastDetection = Date.now();
let detecting = false;
let cameraFeed;

async function iniciarCamara() {
  try {
    cameraFeed = new Camera(videoCamara, {
      onFrame: async () => {
        await faceDetection.send({ image: videoCamara });
      },
      width: 640,
      height: 480,
    });
    cameraFeed.start();
  } catch (e) {
    console.error("Error iniciando cámara:", e);
  }
}

// Inicializar Face Detection
const faceDetection = new FaceDetection({
  locateFile: (file) =>
    `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`,
});

faceDetection.setOptions({
  modelSelection: 0,
  minDetectionConfidence: 0.6,
});

faceDetection.onResults((results) => {
  if (results.detections && results.detections.length > 0) {
    lastDetection = Date.now();
    if (!detecting) {
      mostrarCamara();
    }
  }
});

// Mostrar cámara y mensaje
function mostrarCamara() {
  detecting = true;
  publicidad.classList.add("oculto");
  camara.classList.remove("oculto");
  mensaje.textContent = mensajes[Math.floor(Math.random() * mensajes.length)];
  iniciarCamara();

  // Revisión constante para volver a publicidad
  const checkInterval = setInterval(() => {
    if (Date.now() - lastDetection > 3000) { // 3 segundos
      camara.classList.add("oculto");
      publicidad.classList.remove("oculto");
      detectar = false;
      clearInterval(checkInterval);
      if (cameraFeed) cameraFeed.stop();
    }
  }, 500);
}

// Iniciar detección
navigator.mediaDevices.getUserMedia({ video: true })
  .then(() => console.log("Permisos de cámara concedidos."))
  .catch(err => console.error("No se pudo acceder a la cámara:", err));
