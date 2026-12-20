const tables = document.querySelector('#tables');
const template = document.querySelector('#table');
const reset = document.querySelector('#reset');
const error = document.querySelector('#error');
const count = document.querySelector('#count');

function cardFor(dino, index) {
  const card = template.content.firstElementChild.cloneNode(true);
  card.dataset.id = dino.id;
  card.querySelector('.number').textContent = 'Table ' + String(index + 1).padStart(2, '0');
  card.querySelector('h3').textContent = dino.name;
  card.querySelector('.species').textContent = dino.species;

  const button = card.querySelector('button');
  button.addEventListener('click', () => request('/api/dinosaurs/' + dino.id + '/meal', 'PUT'));
  return card;
}

function render(dinosaurs) {
  const served = dinosaurs.filter(dino => dino.fed).length;
  count.textContent = served === dinosaurs.length ? 'All fed!' : served + ' of ' + dinosaurs.length + ' served';
  reset.disabled = served === 0;

  dinosaurs.forEach((dino, index) => {
    let card = tables.children[index];
    if (!card) {
      card = cardFor(dino, index);
      tables.append(card);
    }
    card.classList.toggle('fed', dino.fed);
    card.querySelector('.status').textContent = dino.fed ? 'Full' : 'Hungry';
    const button = card.querySelector('.serve');
    button.disabled = dino.fed;
    button.querySelector('use').setAttribute('href', '/icons.svg#' + (dino.fed ? 'check' : dino.food));
    const label = dino.fed ? 'Served' : 'Serve ' + dino.food;
    button.querySelector('span').textContent = label;
    button.setAttribute('aria-label', label + ' for ' + dino.name);
  });
}

async function request(path = '/api/dinosaurs', method = 'GET') {
  if (tables.ariaBusy === 'true') return;
  tables.ariaBusy = 'true';
  try {
    const response = await fetch(path, { method, signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    render(await response.json());
    error.hidden = true;
    tables.inert = false;
  } catch {
    error.hidden = false;
    count.textContent = 'Offline';
    reset.disabled = true;
    tables.inert = true;
  } finally {
    tables.ariaBusy = 'false';
  }
}

reset.addEventListener('click', () => request('/api/meals', 'DELETE'));
document.querySelector('#retry').addEventListener('click', () => request());
document.querySelector('#guide').addEventListener('click', () => document.querySelector('dialog').showModal());
request();
