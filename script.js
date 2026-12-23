const $ = id => document.getElementById(id);
const page = document.body.dataset.page;
const get = () => JSON.parse(localStorage.getItem('posts') || '[]');
let editId;

function show() {
  $('list').replaceChildren(...get().map(p => {
    const card = document.createElement('article');
    card.innerHTML = '<h3></h3><small></small><p></p>';
    ['h3', 'small', 'p'].forEach((t, i) => card.querySelector(t).textContent = [p.title, p.date, p.text][i]);
    if (page === 'admin') {
      const btn = (name, action) => {
        const b = Object.assign(document.createElement('button'), { textContent: name, className: 'link', onclick: action });
        card.append(b, ' ');
      };
      btn('Изменить', () => { editId = p.id; $('title').value = p.title; $('text').value = p.text; $('cancel').hidden = false; });
      btn('Удалить', () => { if (confirm('Удалить запись?')) { save(get().filter(x => x.id !== p.id)); reset(); } });
    }
    return card;
  }));
}
const save = posts => { localStorage.setItem('posts', JSON.stringify(posts)); show(); };
const reset = () => { editId = null; $('postForm').reset(); $('cancel').hidden = true; };

if (page === 'login') $('loginForm').onsubmit = e => {
  e.preventDefault();
  if ($('login').value !== 'admin' || $('password').value !== '12345') return $('error').textContent = 'Неверный логин или пароль.';
  sessionStorage.auth = 1;
  location.href = 'admin.html';
};
else if (page === 'admin' && !sessionStorage.auth) location.replace('login.html');
else show();

if (page === 'admin') {
  $('logout').onclick = () => { sessionStorage.clear(); location.href = 'login.html'; };
  $('cancel').onclick = reset;
  $('postForm').onsubmit = e => {
    e.preventDefault();
    const data = { title: $('title').value, text: $('text').value };
    const posts = editId
      ? get().map(p => p.id === editId ? { ...p, ...data } : p)
      : [{ id: Date.now(), date: new Date().toLocaleDateString('ru-RU'), ...data }, ...get()];
    reset();
    save(posts);
  };
}
