let entidades = [];
let conexiones = [];

let sonidos = [];
let colaSonidos = [];
let sonidoActual = null;

function preload() {
  for (let i = 1; i <= 39; i++) {
    sonidos.push(loadSound("sound/" + i + ".wav"));
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  background(0);
}

function draw() {
  background(0);

  // ENTIDADES
  for (let e of entidades) {
    e.mover();
    e.dibujar();
  }

  // GENERAR CONEXIONES
  for (let i = 0; i < entidades.length; i++) {
    for (let j = i + 1; j < entidades.length; j++) {
      let a = entidades[i];
      let b = entidades[j];
      let d = dist(a.x, a.y, b.x, b.y);

      if (d < 130 && random() < 0.02) {
        let c = new Conexion(a, b, d);
        conexiones.push(c);

        // 🔊 agregar sonido a la cola
        if (random() < 0.4) {
          let s = random(sonidos);
          colaSonidos.push({ sonido: s, a: a, b: b, d: d });
        }
      }
    }
  }

  // REPRODUCCIÓN SECUENCIAL
  manejarAudio();

  // DIBUJAR CONEXIONES
  for (let c of conexiones) {
    c.dibujar();
  }
}

function manejarAudio() {
  // si no hay sonido sonando, reproducir siguiente
  if (!sonidoActual || !sonidoActual.isPlaying()) {
    if (colaSonidos.length > 0) {
      let item = colaSonidos.shift();
      let s = item.sonido;

      // paneo
      let pan = map((item.a.x + item.b.x) * 0.5, 0, width, -1, 1);
      s.pan(pan);

      // volumen
      let vol = map(item.d, 0, 130, 0.3, 0.05);
      s.setVolume(vol);

      s.play();
      sonidoActual = s;
    }
  }
}

function mousePressed() {
  userStartAudio();
  entidades.push(new Entidad(mouseX, mouseY));
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// ---------------- ENTIDAD ----------------

class Entidad {
  constructor(x, y) {
    this.x = x;
    this.y = y;

    this.vx = random(-0.5, 0.5);
    this.vy = random(-0.5, 0.5);

    this.tam = random(4, 8);
    this.seed = random(1000);
    this.velBase = random(0.3, 1.0);
  }

  mover() {
    let n = noise(this.x * 0.002, this.y * 0.002, frameCount * 0.001 + this.seed);
    let angulo = n * TWO_PI * 2;

    this.vx += cos(angulo) * 0.02;
    this.vy += sin(angulo) * 0.02;

    this.vx *= 0.97;
    this.vy *= 0.97;

    this.x += this.vx * this.velBase;
    this.y += this.vy * this.velBase;

    if (this.x < 0 || this.x > width) this.vx *= -1;
    if (this.y < 0 || this.y > height) this.vy *= -1;
  }

  dibujar() {
    noStroke();

    for (let i = 5; i > 0; i--) {
      fill(255, 6);
      ellipse(this.x, this.y, this.tam * i * 1.5);
    }

    fill(255, 20);
    ellipse(this.x, this.y, this.tam * 0.6);
  }
}

// ---------------- CONEXION ----------------

class Conexion {
  constructor(a, b, d) {
    this.a = a;
    this.b = b;
    this.distancia = d;
    this.seed = random(1000);
  }

  dibujar() {
    noFill();

    let alpha = map(this.distancia, 0, 130, 40, 5);
    stroke(255, alpha);
    strokeWeight(0.7);

    beginShape();

    let pasos = 12;

    for (let i = 0; i <= pasos; i++) {
      let t = i / pasos;

      let x = lerp(this.a.x, this.b.x, t);
      let y = lerp(this.a.y, this.b.y, t);

      let n = noise(
        x * 0.01,
        y * 0.01,
        frameCount * 0.01 + this.seed
      );

      let offset = map(n, 0, 1, -15, 15);

      let angle = atan2(this.b.y - this.a.y, this.b.x - this.a.x);
      let perp = angle + HALF_PI;

      x += cos(perp) * offset * sin(t * PI);
      y += sin(perp) * offset * sin(t * PI);

      curveVertex(x, y);
    }

    endShape();
  }
}