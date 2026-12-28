const Sound={ctx:null,timer:0,
tone(f,d,delay=0,v=1){const s=Store.settings;try{this.ctx=this.ctx||new AudioContext();this.ctx.resume();const t=this.ctx.currentTime+delay,o=this.ctx.createOscillator(),g=this.ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(.3*s.vol*v+.0001,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(this.ctx.destination);o.start(t);o.stop(t+d)}catch(e){}},
play(n){if(!Store.settings.sfx)return;const m={pick:[520],drop:[260],snap:[660,990],hint:[880,740],win:[523,659,784,1047,1319]}[n];m.forEach((f,i)=>this.tone(f,n=='win'?.4:.12,i*.1))},
music(){clearInterval(this.timer);if(!Store.settings.music||document.hidden||!document.getElementById('game').hidden)return;const n=[523,659,784,659,587,698,880,698];let i=0;this.timer=setInterval(()=>this.tone(n[i++%8],.6,0,.25),480)},
buzz(){if(Store.settings.vib&&navigator.vibrate)navigator.vibrate(25)}};
