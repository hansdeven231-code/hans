const canvas = document.getElementById('neon-trail');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const particles = [];
const colors = ['#0ff', '#39ff14', '#ff073a']; 

function Particle(x, y, hoverGlow=false) {
  this.x = x;
  this.y = y;
  this.size = Math.random() * (hoverGlow ? 6 : 4) + 2; 
  this.color = colors[Math.floor(Math.random() * colors.length)];
  this.vx = (Math.random() - 0.5) * (hoverGlow ? 3 : 2);
  this.vy = (Math.random() - 0.5) * (hoverGlow ? 3 : 2);
  this.life = hoverGlow ? 120 : 100;
  this.hoverGlow = hoverGlow;
}

Particle.prototype.update = function() {
  this.x += this.vx;
  this.y += this.vy;
  this.life--;
}

Particle.prototype.draw = function() {
  ctx.beginPath();
  ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
  ctx.fillStyle = this.color;
  ctx.shadowColor = this.color;
  ctx.shadowBlur = this.hoverGlow ? 20 : 10;
  ctx.fill();
}

function animate() {
  ctx.fillStyle = 'rgba(0,0,0,0.1)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for(let i = 0; i < particles.length; i++) {
    particles[i].update();
    particles[i].draw();
    if(particles[i].life <= 0) particles.splice(i,1);
  }

  requestAnimationFrame(animate);
}


window.addEventListener('mousemove', function(e){
  for(let i = 0; i < 5; i++) {
    particles.push(new Particle(e.clientX, e.clientY));
  }
});


document.querySelectorAll('.product').forEach(product => {
  product.addEventListener('mouseenter', function(e) {
    if(this.querySelector('.out-of-stock')) {
      const rect = this.getBoundingClientRect();
      for(let i = 0; i < 10; i++) {
        const x = rect.left + Math.random() * rect.width;
        const y = rect.top + Math.random() * rect.height;
        particles.push(new Particle(x, y, true));
      }
    }
  });
});

window.addEventListener('resize', function(){
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
});

animate();
