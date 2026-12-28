const Gallery = {
  cats: ['Fotoku'],
  cache: {},
  list() {
    const hasil = [];
    for (let i = 1; i <= 20; i++) {
      const f = 'foto' + i + '.jpg';
      if (this.cache[f]) hasil.push({ id: f, cat: 'Fotoku', name: 'Foto ' + i });
    }
    return hasil;
  },
  url(id) { return this.cache[id] || id; }
};

for (let i = 1; i <= 20; i++) {
  const f = 'foto' + i + '.jpg';
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = 1200;
    c.height = 900;
    const k = Math.max(1200 / img.width, 900 / img.height);
    c.getContext('2d').drawImage(img, (1200 - img.width * k) / 2,
      (900 - img.height * k) / 2, img.width * k, img.height * k);
    Gallery.cache[f] = c.toDataURL('image/jpeg', 0.88);
  };
  img.src = f;
}
