/*
 * Wheel of Fortune — vanilla JS implementation.
 * The file is intentionally split into data, state, rules, rendering, and game orchestration so the
 * branching logic stays readable as the wheel list grows.
 */

const WHEEL_COLORS = [
  '#8b5cf6', '#ec4899', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#a855f7',
  '#fb7185', '#14b8a6', '#eab308', '#f43f5e', '#38bdf8', '#c084fc', '#84cc16', '#f59e0b'
];

const tag = (...tags) => tags;
const sector = (label, weight = 1, tier = 'normal', tags = []) => ({ label, weight, tier, tags });

const godPowers = [
  'Time Manipulation', 'Destruction', 'Creation', 'Reality Manipulation', 'Invulnerability',
  'Immortality', 'Omniscience (Limited)', 'Omnipotence (Limited)', 'Aura of Influence',
  'Omni-Perception', 'Divine Judgment', 'Mind Control', 'Shapeshifting', 'Elemental Control',
  'Space Manipulation'
].map((label) => sector(label, 1, 'divine', tag('divine', 'highPower', label.includes('Omniscience') ? 'omniscience' : '')));

const powerPool = [
  ['All of them', 'cosmic', ['allPowers', 'highPower', 'divine']],
  ['Minor Magic / Enchantments', 'magic', ['magic']],
  ['Emotion Detection', 'normal', []],
  ['Telepathy (Limited)', 'normal', []],
  ['Energy Projection (Weak)', 'weak', ['weak']],
  ['Matter Manipulation (Small scale)', 'magic', ['magic']],
  ['Illusion Casting', 'magic', ['magic']],
  ['Super Reflexes', 'superhuman', ['superhuman']],
  ['Self-Healing', 'superhuman', ['superhuman']],
  ['Enhanced Senses', 'superhuman', ['superhuman']],
  ['Intangibility / Phasing', 'superhuman', ['superhuman']],
  ['Poison / Venom Manipulation', 'normal', []],
  ['Size Manipulation', 'superhuman', ['superhuman']],
  ['Elasticity / Stretching', 'superhuman', ['superhuman']],
  ['Sword / Weapon Mastery', 'normal', []],
  ['Aura Detection', 'magic', ['magic']],
  ['Sound Manipulation', 'magic', ['magic']],
  ['Summoning', 'magic', ['magic']],
  ['Dream Manipulation', 'magic', ['magic']],
  ['Animal Control', 'normal', []],
  ['Cloning', 'superhuman', ['superhuman']],
  ['Portal Creation', 'superhuman', ['superhuman']],
  ['Light Manipulation', 'magic', ['magic']],
  ['Shadow Manipulation', 'magic', ['magic']],
  ['Electricity Manipulation', 'magic', ['magic']],
  ['Ice Manipulation', 'magic', ['magic']],
  ['Air Manipulation', 'magic', ['magic']],
  ['Earth Manipulation', 'magic', ['magic']],
  ['Water Manipulation', 'magic', ['magic']],
  ['Fire Manipulation', 'magic', ['magic']],
  ['Non-Abilities', 'weak', ['weak']],
  ['Haki / Spirit Pressure', 'superhuman', ['superhuman', 'highPower']],
  ['Ki / Chakra Manipulation', 'superhuman', ['superhuman', 'highPower']],
  ['Cursed Energy Manipulation', 'superhuman', ['superhuman', 'highPower']],
  ['Gravity Control', 'superhuman', ['superhuman', 'highPower']],
  ['Laser Eyes / Energy Beams', 'superhuman', ['superhuman']],
  ['Regeneration', 'superhuman', ['superhuman']],
  ['Teleportation', 'superhuman', ['superhuman']],
  ['Super-Speed', 'superhuman', ['superhuman', 'speed']],
  ['Flight', 'superhuman', ['superhuman']],
  ['Super Strength (Planet-Level)', 'cosmic', ['superhuman', 'highPower', 'planetPlus']],
  ['Elemental Mastery (All Elements)', 'cosmic', ['magic', 'highPower']],
  ['Shapeshifting (Unlimited Forms)', 'cosmic', ['highPower']],
  ['Mind Control', 'superhuman', ['highPower']],
  ['Telekinesis (Massive Scale)', 'cosmic', ['highPower']],
  ['Energy Absorption', 'superhuman', ['highPower']],
  ['Dimensional Travel', 'cosmic', ['highPower']],
  ['Immortality / Invulnerability', 'cosmic', ['highPower', 'divine']],
  ['Time Manipulation', 'cosmic', ['highPower', 'divine']],
  ['Reality Warping', 'cosmic', ['highPower', 'divine']]
].map(([label, tier, tags]) => sector(label, 1, tier, tags));

const opponents = [
  'Frieza', 'Byakuya Kuchiki', 'Itachi Uchiha', 'Jiren', 'Piccolo', 'Renji Abarai',
  'Kakashi Hatake', 'Sanji', 'Gohan (Adult)', 'Rukia Kuchiki', 'Sasuke Uchiha', 'Zoro',
  'Vegeta', 'Ichigo Kurosaki', 'Naruto Uzumaki', 'Luffy', 'Goku', 'Yamcha', 'Master Roshi',
  'Krillin', 'Shanks', 'Android 18', 'Cell', 'Gaara', 'Majin Buu', 'Android 17', 'Yhwach',
  'Rock Lee', 'Kaido', 'Trunks', 'Grimmjow Jaegerjaquez', 'Pain (Nagato)', 'Blackbeard',
  'Whis', 'Ulquiorra Cifer', 'Hashirama Senju', 'Chopper', 'Beerus', 'Aizen Sosuke',
  'Minato Namikaze', 'Brook', 'Jiren', 'Yoruichi Shihouin', 'Orochimaru', 'Franky', 'Broly',
  'Urahara Kisuke', 'Jiraiya', 'Nico Robin', 'Majin Buu', 'Toshiro Hitsugaya', 'Obito Uchiha',
  'Nami', 'Cell', 'Kenpachi Zaraki', 'Madara Uchiha', 'Usopp', 'Frieza'
].map((label) => sector(label));

const WHEELS = [
  {
    id: 1,
    title: 'What are you? / Вид',
    sectors: [
      sector('Human', 3, 'normal'),
      sector('Angel', 1, 'divine', tag('divine', 'highPower')),
      sector('God', 1, 'divine', tag('god', 'divine', 'highPower')),
      sector('Demon', 1, 'divine', tag('divine', 'highPower'))
    ]
  },
  { id: 2, title: 'Abilities (God) / Силы Бога', sectors: godPowers },
  { id: 3, title: 'Powers (additional) / Наличие доп. сил', sectors: [sector('Yes'), sector('No')] },
  {
    id: 4,
    title: 'How many powers? / Количество доп. сил',
    sectors: [sector('1', 6), sector('2', 6), sector('3', 6), sector('4', 4), sector('5', 3), sector('6', 1.5), sector('7', 0.75)]
  },
  { id: 5, title: 'What Powers? / Пул способностей', sectors: powerPool },
  {
    id: 6,
    title: 'Strength / Сила',
    sectors: [
      sector('Multiversal level', 0.35, 'cosmic', tag('superhuman', 'planetPlus', 'highPower')),
      sector('Universal level', 1, 'cosmic', tag('superhuman', 'planetPlus', 'highPower')),
      sector('Planet level', 1, 'cosmic', tag('superhuman', 'planetPlus', 'highPower')),
      sector('Country level', 1, 'superhuman', tag('superhuman', 'highPower')),
      sector('Small town level', 1, 'superhuman', tag('superhuman')),
      sector('Super solider strength', 1, 'superhuman', tag('superhuman')),
      sector('Body builder', 1, 'human'), sector('Strong', 1, 'human'), sector('Above average', 1, 'human'),
      sector('Average human', 1, 'average'), sector('Weak', 1, 'weak', tag('weak'))
    ]
  },
  {
    id: 7,
    title: 'Speed / Скорость',
    sectors: [
      sector('Faster than time itself', 0.35, 'cosmic', tag('superhuman', 'extremeSpeed', 'highPower')),
      sector('Multiversal speed', 1, 'cosmic', tag('superhuman', 'extremeSpeed', 'highPower')),
      sector('Universal speed', 1, 'cosmic', tag('superhuman', 'highPower')),
      sector('Planet speed', 1, 'cosmic', tag('superhuman', 'highPower')),
      sector('Flash speed', 1, 'superhuman', tag('superhuman', 'highPower')),
      sector('Usain Bolt speed', 1, 'human'), sector('Average human', 1, 'average'),
      sector('Slow', 1, 'weak', tag('weak', 'slow')), sector('Slower than snails', 1, 'weak', tag('weak', 'slow'))
    ]
  },
  {
    id: 8,
    title: 'Durability / Прочность',
    sectors: [
      sector('Immortal', 0.35, 'cosmic', tag('superhuman', 'highPower')),
      sector('Multiversal level', 1, 'cosmic', tag('superhuman', 'highPower')),
      sector('Universal level', 1, 'cosmic', tag('superhuman', 'highPower')),
      sector('Planet level', 1, 'cosmic', tag('superhuman', 'highPower')),
      sector('Can tank nukes', 1, 'superhuman', tag('superhuman', 'highPower')),
      sector('Can tank missiles', 1, 'superhuman', tag('superhuman')),
      sector('Can tank bullets', 1, 'superhuman', tag('superhuman')),
      sector('Can tank punches', 1, 'human'), sector('Average Human', 1, 'average'),
      sector('Weak af', 1, 'weak', tag('weak'))
    ]
  },
  {
    id: 9,
    title: 'Endurance / Выносливость',
    sectors: [
      sector('Infinite', 0.35, 'cosmic', tag('superhuman', 'highPower')),
      sector('Near infinite', 1, 'cosmic', tag('superhuman', 'highPower')),
      sector('Superhuman', 1, 'superhuman', tag('superhuman')),
      sector('Peak human', 1, 'human'), sector('Above average', 1, 'human'), sector('Average', 1, 'average'),
      sector('Below average', 1, 'weak', tag('weak')), sector('Low', 1, 'weak', tag('weak'))
    ]
  },
  {
    id: 10,
    title: 'IQ / Интеллект',
    sectors: [
      sector('Omniscient', 1, 'cosmic', tag('omniscience', 'highPower')), sector('Super genius', 1, 'superhuman', tag('highPower')),
      sector('Genius', 1, 'superhuman'), sector('Above average', 1, 'human'), sector('Average', 1, 'average'),
      sector('Dumb', 1, 'weak', tag('weak', 'dumb')), sector('Beyond dumb', 1, 'weak', tag('weak', 'dumb'))
    ]
  },
  { id: 11, title: 'Combat / Боевые навыки', sectors: ['Knows all fighting styles', 'Master', 'Expert', 'Above average', 'Average', 'Beginner', 'None'].map((label, index) => sector(label, 1, index < 3 ? 'superhuman' : index > 4 ? 'weak' : 'human', index < 2 ? tag('highPower') : [])) },
  { id: 12, title: 'Weapon / Наличие оружия', sectors: [sector('Yes'), sector('No')] },
  {
    id: 13,
    title: 'What weapon? / Какое оружие',
    sectors: [
      sector('Ржавая труба', 0.55, 'weak', tag('weak')), sector('Деревянный меч (Боккен)', 0.55, 'weak', tag('weak')),
      sector('Катана (хорошей ковки)', 1.4, 'normal'), sector('Парные пистолеты с бесконечным боезапасом', 1.4, 'normal'), sector('Снайперская винтовка', 1.4, 'normal'),
      sector('Молот Тора (Mjolnir)', 1.2, 'epic', tag('highPower')), sector('Световой меч', 1.2, 'epic'), sector('Магический Гримуар', 1.2, 'epic', tag('magic')), sector('Меч Экскалибур', 1.2, 'epic', tag('highPower')), sector('Щит Капитана Америки', 1.2, 'epic'), sector('Клинок Ничирин', 1.2, 'epic'),
      sector('Тетрадь Смерти', 1, 'legendary', tag('highPower')), sector('Сфера Возрождения', 1, 'legendary', tag('highPower')), sector('Копьё Лонгина', 1, 'legendary', tag('highPower')), sector('Глаз Агамотто', 1, 'legendary', tag('highPower')), sector('Кусанаги-но-Цуруги', 1, 'legendary', tag('highPower')),
      sector('Книга Судьбы', 0.6, 'cosmic', tag('highPower', 'divine')), sector('Перчатка Бесконечности', 0.6, 'cosmic', tag('highPower', 'divine')), sector('Спиральный Бур', 0.6, 'cosmic', tag('highPower')), sector('Уравнение Анти-жизни', 0.6, 'cosmic', tag('highPower', 'divine'))
    ]
  },
  { id: 14, title: 'Universe / Вселенная', sectors: ['Anime', 'Mixed', 'Dc', 'Marvel'].map((label) => sector(label)) },
  { id: 15, title: 'Opponent (Anime) / Противник', sectors: opponents },
  { id: 16, title: 'Alignment / Мировоззрение', sectors: ['Hero', 'Villain', 'Anti-Hero', 'Vigilante'].map((label) => sector(label)) }
];

const dom = {
  menuButton: document.querySelector('#menuButton'), drawer: document.querySelector('#fateDrawer'), drawerBackdrop: document.querySelector('#drawerBackdrop'),
  closeDrawer: document.querySelector('#closeDrawer'), fateControls: document.querySelector('#fateControls'), startButton: document.querySelector('#startButton'),
  startScreen: document.querySelector('#startScreen'), gameScreen: document.querySelector('#gameScreen'), stageKicker: document.querySelector('#stageKicker'),
  stageTitle: document.querySelector('#stageTitle'), stageHint: document.querySelector('#stageHint'), canvas: document.querySelector('#wheelCanvas'),
  spinButton: document.querySelector('#spinButton'), resultText: document.querySelector('#resultText'), ruleText: document.querySelector('#ruleText'), summaryList: document.querySelector('#summaryList')
};

const ctx = dom.canvas.getContext('2d');

const StateManager = {
  currentStage: 1,
  hasStartedSpinning: false,
  isSpinning: false,
  rotation: 0,
  selectedSector: null,
  predetermined: {},
  results: {},
  additionalPowersTarget: 0,
  additionalPowersDone: 0,
  collectedPowerLabels: new Set(),
  flags: { godSpecies: false, omniscient: false, highPower: false, planetStrength: false, extremeSpeed: false },

  remember(stageId, picked) {
    const bucket = this.results[stageId] ?? [];
    bucket.push(picked.label);
    this.results[stageId] = bucket;
    picked.tags.forEach((pickedTag) => {
      if (pickedTag === 'omniscience') this.flags.omniscient = true;
      if (pickedTag === 'highPower' || pickedTag === 'divine' || pickedTag === 'superhuman') this.flags.highPower = true;
      if (pickedTag === 'planetPlus') this.flags.planetStrength = true;
      if (pickedTag === 'extremeSpeed') this.flags.extremeSpeed = true;
    });
    if (stageId === 1 && picked.label === 'God') this.flags.godSpecies = true;
    if (stageId === 5) this.collectedPowerLabels.add(picked.label);
  }
};

const RulesEngine = {
  getWheel(stageId) {
    const original = WHEELS.find((wheel) => wheel.id === stageId);
    let notes = [];
    let sectors = original.sectors.map((item) => ({ ...item, tags: item.tags.filter(Boolean) }));

    if (stageId === 5) {
      sectors = sectors.filter((item) => !StateManager.collectedPowerLabels.has(item.label));
      if (StateManager.collectedPowerLabels.size) notes.push('Уже выпавшие способности удалены из пула, веса пересчитаны.');
    }

    if (StateManager.flags.godSpecies && [6, 7, 8, 9].includes(stageId)) {
      sectors = sectors.filter((item) => !['weak', 'average'].includes(item.tier) && item.label !== 'Peak human');
      notes.push('Правило Вида: God убирает физические показатели ниже Above average.');
    }

    if (StateManager.flags.godSpecies && stageId === 10) {
      sectors = sectors.filter((item) => !['Dumb', 'Beyond dumb'].includes(item.label));
      notes.push('Правило Вида: God не может получить Dumb / Beyond dumb.');
    }

    if (StateManager.flags.highPower && [7, 8, 9, 10, 11, 13].includes(stageId)) {
      sectors = sectors.filter((item) => !item.tags.includes('weak') && !['Beyond dumb', 'Dumb', 'Low', 'Below average', 'Slow', 'Slower than snails', 'None'].includes(item.label));
      notes.push('Общее правило: высокий показатель удалил явно слабые варианты.');
    }

    if (StateManager.flags.planetStrength && stageId === 7) {
      sectors = sectors.filter((item) => !['Slow', 'Slower than snails'].includes(item.label));
      notes.push('Правило Физики: Planet level+ несовместим со Slow / Slower than snails.');
    }

    if (StateManager.flags.extremeSpeed && stageId === 8) {
      sectors = sectors.filter((item) => ['Immortal', 'Multiversal level', 'Universal level', 'Planet level', 'Can tank nukes', 'Can tank missiles', 'Can tank bullets'].includes(item.label));
      notes.push('Правило Прочности: экстремальная скорость требует сверхчеловеческой прочности.');
    }

    if (StateManager.flags.omniscient && stageId === 10) {
      sectors = [sector('Omniscient', 1, 'cosmic', tag('omniscience', 'highPower'))];
      notes.push('Правило Интеллекта: всезнание форсирует IQ на Omniscient.');
    }

    return { ...original, sectors, notes };
  }
};

function buildFateMenu() {
  dom.fateControls.innerHTML = WHEELS.map((wheel) => {
    const options = ['<option value="">Случайно</option>', ...wheel.sectors.map((item) => `<option value="${item.label}">${item.label}</option>`)].join('');
    return `<div class="fate-row"><label for="fate-${wheel.id}">${wheel.id}. ${wheel.title}</label><select id="fate-${wheel.id}" data-stage="${wheel.id}">${options}</select></div>`;
  }).join('');

  dom.fateControls.addEventListener('change', (event) => {
    const stage = Number(event.target.dataset.stage);
    if (!stage) return;
    if (event.target.value) StateManager.predetermined[stage] = event.target.value;
    else delete StateManager.predetermined[stage];
  });
}

function drawWheel(wheel, highlightIndex = null) {
  const { width, height } = dom.canvas;
  const cx = width / 2;
  const cy = height / 2;
  const radius = Math.min(cx, cy) - 16;
  const total = wheel.sectors.reduce((sum, item) => sum + item.weight, 0);
  let angle = -Math.PI / 2;
  ctx.clearRect(0, 0, width, height);

  wheel.sectors.forEach((item, index) => {
    const slice = (item.weight / total) * Math.PI * 2;
    const isWinner = index === highlightIndex;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, isWinner ? radius + 10 : radius, angle, angle + slice);
    ctx.closePath();
    ctx.fillStyle = isWinner ? '#ffd166' : WHEEL_COLORS[index % WHEEL_COLORS.length];
    ctx.globalAlpha = highlightIndex === null || isWinner ? 1 : 0.28;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.38)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.translate(cx, cy);
    ctx.rotate(angle + slice / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = isWinner ? '#17111f' : '#ffffff';
    ctx.font = `${wheel.sectors.length > 24 ? 15 : 19}px Inter, sans-serif`;
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 5;
    ctx.fillText(item.label, radius - 24, 6);
    ctx.restore();
    angle += slice;
  });

  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fillStyle = '#0d1226';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.9)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#ffd166';
  ctx.font = '900 18px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FATE', cx, cy + 6);
}

function pickSector(wheel) {
  const forcedLabel = StateManager.predetermined[wheel.id];
  if (forcedLabel) {
    const forced = wheel.sectors.find((item) => item.label === forcedLabel);
    if (forced) return forced;
  }

  const total = wheel.sectors.reduce((sum, item) => sum + item.weight, 0);
  let random = Math.random() * total;
  return wheel.sectors.find((item) => {
    random -= item.weight;
    return random <= 0;
  }) ?? wheel.sectors.at(-1);
}

function getSectorCenterDegrees(wheel, picked) {
  const total = wheel.sectors.reduce((sum, item) => sum + item.weight, 0);
  let start = 0;
  for (const item of wheel.sectors) {
    const size = (item.weight / total) * 360;
    if (item.label === picked.label) return start + size / 2;
    start += size;
  }
  return 0;
}

function playWinSound() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const audio = new AudioContext();
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.16, audio.currentTime + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.55);
  gain.connect(audio.destination);

  [523.25, 659.25, 783.99].forEach((frequency, index) => {
    const oscillator = audio.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    oscillator.connect(gain);
    oscillator.start(audio.currentTime + index * 0.08);
    oscillator.stop(audio.currentTime + 0.5 + index * 0.08);
  });
}

function renderStage() {
  const wheel = RulesEngine.getWheel(StateManager.currentStage);
  StateManager.activeWheel = wheel;
  StateManager.selectedSector = null;
  dom.stageKicker.textContent = `Этап ${wheel.id} / 16`;
  dom.stageTitle.textContent = wheel.title;
  dom.stageHint.textContent = wheel.id === 5 ? `Осталось вращений пула: ${StateManager.additionalPowersTarget - StateManager.additionalPowersDone}` : 'Нажмите «Крутить», чтобы запустить колесо.';
  dom.resultText.textContent = '—';
  dom.ruleText.textContent = wheel.notes.length ? wheel.notes.join(' ') : 'Активных ограничений для этого колеса нет.';
  dom.spinButton.disabled = false;
  drawWheel(wheel);
}

function resolveNextStage(stageId, picked) {
  if (stageId === 3 && picked.label === 'No') return 6;
  if (stageId === 4) {
    StateManager.additionalPowersTarget = Number(picked.label);
    StateManager.additionalPowersDone = 0;
    return 5;
  }
  if (stageId === 5) {
    StateManager.additionalPowersDone += 1;
    if (picked.label === 'All of them' || StateManager.additionalPowersDone >= StateManager.additionalPowersTarget) return 6;
    return 5;
  }
  if (stageId === 10 && StateManager.flags.omniscient) return 11;
  return stageId + 1;
}

function updateSummary() {
  dom.summaryList.innerHTML = Object.entries(StateManager.results)
    .map(([stage, labels]) => `<li><strong>${WHEELS.find((wheel) => wheel.id === Number(stage)).title}:</strong> ${labels.join(', ')}</li>`)
    .join('');
}

function finishGame() {
  dom.stageKicker.textContent = 'Судьба завершена';
  dom.stageTitle.textContent = 'Персонаж создан';
  dom.stageHint.textContent = 'Все 16 этапов пройдены. Итоговая летопись ниже.';
  dom.spinButton.disabled = true;
  dom.ruleText.textContent = 'Финальная комбинация соблюдает применённые правила реализма.';
}

function spin() {
  if (StateManager.isSpinning) return;
  if (!StateManager.hasStartedSpinning) {
    StateManager.hasStartedSpinning = true;
    dom.menuButton.classList.add('locked');
  }

  const wheel = StateManager.activeWheel;
  const picked = pickSector(wheel);
  const pickedIndex = wheel.sectors.findIndex((item) => item.label === picked.label);
  const center = getSectorCenterDegrees(wheel, picked);
  const targetAtPointer = 0;
  const rounds = 5 + Math.floor(Math.random() * 3);
  const correction = (targetAtPointer - ((StateManager.rotation + center) % 360) + 360) % 360;
  const nextRotation = StateManager.rotation + rounds * 360 + correction;

  StateManager.isSpinning = true;
  dom.spinButton.disabled = true;
  dom.canvas.classList.add('spinning');
  dom.canvas.style.transform = `rotate(${nextRotation}deg)`;
  StateManager.rotation = nextRotation;

  window.setTimeout(() => {
    StateManager.isSpinning = false;
    dom.canvas.classList.remove('spinning');
    drawWheel(wheel, pickedIndex);
    playWinSound();
    StateManager.remember(wheel.id, picked);
    dom.resultText.textContent = picked.label;
    dom.ruleText.textContent = wheel.notes.length ? wheel.notes.join(' ') : 'Результат принят без дополнительных ограничений.';
    updateSummary();

    const nextStage = resolveNextStage(wheel.id, picked);
    window.setTimeout(() => {
      if (nextStage > 16) finishGame();
      else {
        StateManager.currentStage = nextStage;
        renderStage();
      }
    }, 2400);
  }, 4700);
}

function openDrawer() {
  if (StateManager.hasStartedSpinning) return;
  dom.drawer.classList.add('open');
  dom.drawer.setAttribute('aria-hidden', 'false');
}

function closeDrawer() {
  dom.drawer.classList.remove('open');
  dom.drawer.setAttribute('aria-hidden', 'true');
}

function startGame() {
  dom.startScreen.classList.add('hidden');
  dom.gameScreen.classList.remove('hidden');
  renderStage();
}

buildFateMenu();
dom.menuButton.addEventListener('click', openDrawer);
dom.closeDrawer.addEventListener('click', closeDrawer);
dom.drawerBackdrop.addEventListener('click', closeDrawer);
dom.startButton.addEventListener('click', startGame);
dom.spinButton.addEventListener('click', spin);
