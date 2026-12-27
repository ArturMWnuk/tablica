// Questions answered by a person where the automatic run cannot inject input (Linux).
import { invoke } from './common.js';

const QUESTIONS = [
  ['overlay-visible', 'Nakładka: widać przez nią inne programy i pulpit?'],
  ['overlay-covers', 'Nakładka zakrywa cały ekran (czerwona ramka przy krawędziach)?'],
  ['overlay-draw', 'Tryb rysowania: mysz rysuje, a programy pod spodem nie reagują?'],
  ['pass-click', 'Tryb przepuszczania: kliknięcie i kółko myszy trafiają do programu pod spodem?'],
  ['pass-key', 'Tryb przepuszczania: pisanie trafia do programu pod spodem?'],
  ['pass-on-top', 'Po kliknięciu innego programu rysunek nadal jest nad nim?'],
  ['minibar', 'Mini-pasek jest widoczny i klikalny w obu trybach?'],
  ['shortcut', 'Ctrl+Shift+Spacja przełącza tryb, gdy aktywny jest inny program?'],
  ['capture', 'Zrzut fragmentu: wycięty obraz zgadza się z zaznaczeniem?'],
  ['capture-hidden', 'Zrzut fragmentu: na zamrożonym ekranie nie ma okien prototypu?'],
  ['capture-consent', 'Zrzut fragmentu: system pytał o zgodę? (w uwadze: raz czy za każdym razem)'],
  ['pen-pressure', 'Rysik Wacom (okno „Rysik”): mocniejszy nacisk daje grubszą kreskę?'],
  ['pen-type', 'Rysik Wacom: w opisie po kresce jest pointerType „pen”? (w uwadze: model tabletu)'],
  ['pen-buttons', 'Rysik Wacom: narysowana kreska z każdym przyciskiem bocznym i końcówką gumki?'],
];
const OPTIONS = ['tak', 'częściowo', 'nie'];

const answers = {};
const saved = document.getElementById('saved');

async function save() {
  try {
    saved.textContent = `Zapisano: ${await invoke('save_answers', { answers })}`;
  } catch (e) {
    saved.textContent = `Nie udało się zapisać: ${e}`;
  }
}

for (const [id, text] of QUESTIONS) {
  const box = document.createElement('fieldset');
  const legend = document.createElement('legend');
  legend.textContent = text;
  box.append(legend);
  const answer = () => (answers[id] ??= { question: text, answer: null, note: '' });
  for (const option of OPTIONS) {
    const label = document.createElement('label');
    const input = Object.assign(document.createElement('input'), {
      type: 'radio',
      name: id,
      value: option,
    });
    input.onchange = () => {
      answer().answer = option;
      save();
    };
    label.append(input, ` ${option}`);
    box.append(label);
  }
  const note = Object.assign(document.createElement('input'), {
    type: 'text',
    placeholder: 'Uwaga',
    ariaLabel: `Uwaga: ${text}`,
  });
  note.onchange = () => {
    answer().note = note.value;
    save();
  };
  box.append(note);
  document.getElementById('questions').append(box);
}

document.getElementById('run').textContent = await invoke('get_run_name');
