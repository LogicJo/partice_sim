const numParticles = 10;

let particles = [];
let zoom = 1;

function setup() {
	createCanvas(windowWidth, windowHeight);
	colorMode(HSB, 360, 100, 100, 100);
	for(let i = 0; i < numParticles; i++) {
		particles.push(new Particle(i / numParticles * 360));
	}

	draw();
	particles.forEach(p => p.prevPoss = []);

	background(0);
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}

function draw() {
	if(frameCount % 3 == 0) background(0, 10);

	translate(width / 2, height / 2);

	particles.forEach(p => p.update(particles));
	correct(particles);
	particles.forEach(p => p.show(zoom));
}

function correct(particles) {
	let avgVel = createVector();
	particles.forEach(p => avgVel.add(p.velocity));
	avgVel.div(-particles.length);
	//particles.forEach(p => p.velocity.add(avgVel));

	let avgPos = createVector();
	particles.forEach(p => avgPos.add(p.position));
	avgPos.div(-particles.length);
	particles.forEach(p => p.position.add(avgPos));

	let maxPos = createVector();
	particles.forEach(p => { if(maxPos.mag() < p.position.mag()) { maxPos.set(p.position) } });
	let optZoom = min(width, height) / (maxPos.mag() * 3);

	zoom = exp(lerp(log(zoom), log(optZoom), 0.03));
}

class Particle {
	constructor(col) {
		this.position = createVector();
		this.prevPoss = [];
		this.velocity = createVector();

		this.col = col;

		this.reset();
	}

	reset() {
		this.position = createVector(random(-width / 2, width / 2), random(-height / 2, height / 2));
		this.prevPoss = [this.position.copy()];
	}

	calculateAttraction(particles) {
		let attraction = createVector();
		let tooNear = 0;

		for(let particle of particles) {
			if(this == particle) continue;

			let d = p5.Vector.sub(particle.position, this.position);

			//if(d.mag() > 1000) continue;

			if(d.mag() < 20) {
				tooNear++;
				d.mult(-1);
			}

			d.rotate(0.1);

			attraction.add(d.setMag(constrain(map(d.mag(), 1000, 0, 0, 0.1), 0, 0.1)));
		}

		attraction.mult(3 / numParticles);

		if(this.velocity.mag() < 0.1) attraction.setMag(max(0.05, attraction.mag()));

		return attraction;
	}

	update(particles) {
		this.prevPoss.push(this.position.copy().mult(zoom));
		if(this.prevPoss.length > 10) this.prevPoss.shift();

		let attraction = this.calculateAttraction(particles);

		let dampening = 0.0001;

		this.velocity.add(attraction);

		//this.velocity.mult(1 - dampening);

		this.velocity.limit(10);

		this.position.add(this.velocity);
	}

	show(zoom = 1) {
		//for(let i = 0; i < this.prevPoss.length - 1; i++) {
		//	stroke(this.col, 80, 100, i / this.prevPoss.length * 100);
		//	strokeWeight(constrain(map(p5.Vector.dist(this.prevPoss[i], this.prevPoss[i + 1]), 10, 0, 2, 5), 2, 5));
		//	line(this.prevPoss[i].x, this.prevPoss[i].y, this.prevPoss[i + 1].x, this.prevPoss[i + 1].y);
		//}
		//line(this.position.x * zoom, this.position.y * zoom, this.prevPoss[this.prevPoss.length - 1].x, this.prevPoss[this.prevPoss.length - 1].y);
		stroke(this.col, 80, 100);
		strokeWeight(constrain(map(this.velocity.copy().mult(zoom).mag(), 10, 0, 2, 5), 2, 5));
		line(this.position.x * zoom, this.position.y * zoom, this.prevPoss[this.prevPoss.length - 1].x, this.prevPoss[this.prevPoss.length - 1].y);
	}
}

