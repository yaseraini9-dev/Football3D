import { getFormationPosition } from './formation.js';
import { createReferee } from './referee.js';

import { createTeamSquad } from './team-management.js';
import { VORTEX_DATABASE, getRatingClass } from './player-database.js';
import * as THREE from 'three';

// إعداد المشهد
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);
scene.fog = new THREE.Fog(0x87ceeb, 70, 150);

// الكاميرا
const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  200
);

camera.position.set(0, 30, 42);
camera.lookAt(0, 0, 0);
camera.fov = 65;
camera.far = 300;
camera.updateProjectionMatrix();

// محرك العرض
const renderer = new THREE.WebGLRenderer({
  antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.getElementById('game').appendChild(renderer.domElement);

// الإضاءة
const ambient = new THREE.HemisphereLight(
  0xffffff,
  0x426b35,
  2
);
scene.add(ambient);

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(-20, 35, 20);
sun.castShadow = true;
scene.add(sun);

// أرضية الملعب - عشب مخطط احترافي
const grass = new THREE.Mesh(
  new THREE.PlaneGeometry(68, 105),
  new THREE.MeshStandardMaterial({
    color: 0x287a35,
    roughness: 1
  })
);

grass.rotation.x = -Math.PI / 2;
grass.receiveShadow = true;
scene.add(grass);

// شرائط العشب المتناوبة
const stripeColors = [0x328b3d, 0x246f30];
const stripeWidth = 105 / 10;

for (let i = 0; i < 10; i++) {
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(68, stripeWidth),
    new THREE.MeshStandardMaterial({
      color: stripeColors[i % 2],
      roughness: 1
    })
  );

  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(0, 0.012, -52.5 + stripeWidth * (i + 0.5));
  stripe.receiveShadow = true;
  scene.add(stripe);
}

// ==================================
// مدرجات الاستاد والمقاعد
// ==================================

const seatColors = [
  0x174b91,
  0x245da8,
  0x174b91,
  0xeeeeee,
  0x174b91
];

const seatGeometry = new THREE.BoxGeometry(1.25, 0.55, 1.25);

function createSeats(count, positionFunction, color) {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.85
  });

  const seats = new THREE.InstancedMesh(
    seatGeometry,
    material,
    count
  );

  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const p = positionFunction(i);
    dummy.position.set(p.x, p.y, p.z);
    dummy.updateMatrix();
    seats.setMatrixAt(i, dummy.matrix);
  }

  seats.instanceMatrix.needsUpdate = true;
  scene.add(seats);
}

// المدرجات الجانبية
function createSideStand(side) {
  for (let i = 0; i < 5; i++) {
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 1.2, 110),
      new THREE.MeshStandardMaterial({
        color: 0x344d68
      })
    );

    const x = side * (37 + i * 5.5);
    const y = 1.2 + i * 1.25;

    stand.position.set(x, y, 0);
    scene.add(stand);

    const count = 41;

    createSeats(
      count,
      (j) => ({
        x,
        y: y + 0.9,
        z: -50 + j * 2.5
      }),
      seatColors[i]
    );
  }
}

// مدرجات خلف المرميين
function createEndStand(direction) {
  for (let i = 0; i < 5; i++) {
    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(80, 1.2, 5.5),
      new THREE.MeshStandardMaterial({
        color: 0x344d68
      })
    );

    const z = direction * (55 + i * 5.5);
    const y = 1.2 + i * 1.25;

    stand.position.set(0, y, z);
    scene.add(stand);

    createSeats(
      29,
      (j) => ({
        x: -35 + j * 2.5,
        y: y + 0.9,
        z
      }),
      seatColors[i]
    );
  }
}

createSideStand(-1);
createSideStand(1);
createEndStand(-1);
createEndStand(1);


// رسم خطوط الملعب
function line(x1, z1, x2, z2) {
  const points = [
    new THREE.Vector3(x1, 0.04, z1),
    new THREE.Vector3(x2, 0.04, z2)
  ];

  const geometry = new THREE.BufferGeometry().setFromPoints(points);

  const material = new THREE.LineBasicMaterial({
    color: 0xffffff
  });

  const fieldLine = new THREE.Line(geometry, material);
  scene.add(fieldLine);
}

// حدود الملعب
const w = 34;
const l = 52.5;

line(-w, -l, w, -l);
line(w, -l, w, l);
line(w, l, -w, l);
line(-w, l, -w, -l);

// خط المنتصف
line(-w, 0, w, 0);

// دائرة المنتصف
const circle = new THREE.Mesh(
  new THREE.RingGeometry(9.1, 9.25, 64),
  new THREE.MeshBasicMaterial({
    color: 0xffffff,
    side: THREE.DoubleSide
  })
);

circle.rotation.x = -Math.PI / 2;
circle.position.y = 0.05;
scene.add(circle);

// نقطة منتصف الملعب
const centerSpot = new THREE.Mesh(
  new THREE.CircleGeometry(0.15, 24),
  new THREE.MeshBasicMaterial({ color: 0xffffff })
);

centerSpot.rotation.x = -Math.PI / 2;
centerSpot.position.y = 0.06;
scene.add(centerSpot);

// رسم مناطق الجزاء والمرمى
function drawBox(x1, z1, x2, z2) {
  line(x1, z1, x2, z1);
  line(x2, z1, x2, z2);
  line(x2, z2, x1, z2);
  line(x1, z2, x1, z1);
}

// منطقتا الجزاء
drawBox(-20.16, 36, 20.16, 52.5);
drawBox(-20.16, -52.5, 20.16, -36);

// منطقتا المرمى
drawBox(-9.16, 47, 9.16, 52.5);
drawBox(-9.16, -52.5, 9.16, -47);

// نقطتا الجزاء
function penaltySpot(z) {
  const spot = new THREE.Mesh(
    new THREE.CircleGeometry(0.15, 24),
    new THREE.MeshBasicMaterial({ color: 0xffffff })
  );

  spot.rotation.x = -Math.PI / 2;
  spot.position.set(0, 0.06, z);
  scene.add(spot);
}

penaltySpot(41.5);
penaltySpot(-41.5);

// إنشاء قوس منطقة الجزاء
function penaltyArc(z, direction) {
  const arc = new THREE.Mesh(
    new THREE.RingGeometry(9.1, 9.25, 48, 1, 0, Math.PI),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide
    })
  );

  arc.rotation.x = -Math.PI / 2;
  arc.rotation.z = direction > 0 ? 0 : Math.PI;
  arc.position.set(0, 0.05, z);
  scene.add(arc);
}

penaltyArc(41.5, 1);
penaltyArc(-41.5, -1);

// إنشاء المرميين
function createGoal(z, direction) {
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.5
  });

  // القائمان
  const postGeometry = new THREE.CylinderGeometry(
    0.09, 0.09, 2.44, 12
  );

  for (const x of [-3.66, 3.66]) {
    const post = new THREE.Mesh(postGeometry, material);
    post.position.set(x, 1.22, z);
    post.castShadow = true;
    scene.add(post);
  }

  // العارضة
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(7.32, 0.18, 0.18),
    material
  );

  bar.position.set(0, 2.44, z);
  bar.castShadow = true;
  scene.add(bar);

  // الجزء الخلفي من المرمى
  const backZ = z + direction * 2;

  for (const x of [-3.66, 3.66]) {
    const backPost = new THREE.Mesh(postGeometry, material);
    backPost.position.set(x, 1.22, backZ);
    scene.add(backPost);

    const support = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.09, 2),
      material
    );

    support.position.set(x, 2.44, z + direction);
    scene.add(support);
  }

  const backBar = new THREE.Mesh(
    new THREE.BoxGeometry(7.32, 0.09, 0.09),
    material
  );

  backBar.position.set(0, 2.44, backZ);
  scene.add(backBar);

  // شبكة المرمى
  const netMaterial = new THREE.LineBasicMaterial({
    color: 0xddeeff,
    transparent: true,
    opacity: 0.6
  });

  for (let i = 0; i <= 8; i++) {
    const x = -3.66 + i * 0.915;

    const points = [
      new THREE.Vector3(x, 0.05, z),
      new THREE.Vector3(x, 2.44, backZ)
    ];

    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    scene.add(new THREE.Line(geometry, netMaterial));
  }
}

// مرمى الفريق الأول والثاني
createGoal(52.5, 1);
createGoal(-52.5, -1);

// كرة القدم
const ballRadius = 0.65;
const ball = new THREE.Mesh(
  new THREE.SphereGeometry(ballRadius, 32, 32),
  new THREE.MeshStandardMaterial({
    color: 0xffffff
  })
);

ball.position.set(0, 0.65, 0);
ball.castShadow = true;
scene.add(ball);

// إنشاء مجسم لاعب قابل لإعادة الاستخدام
function createPlayerModel(color, position = new THREE.Vector3()) {
  const model = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.65, 1.2, 4, 8),
    new THREE.MeshStandardMaterial({ color })
  );

  body.position.y = 1.5;
  body.castShadow = true;
  model.add(body);

  model.position.copy(position);
  scene.add(model);

  return model;
}

let player = createPlayerModel(
  0x1764d1,
  new THREE.Vector3(0, 0, 5)
);

const homeStriker = player;

// ==================================
// نظام الفريقين
// ==================================

const teams = {
  home: {
    name: 'HOME',
    color: 0x1764d1,
    players: [player]
  },
  away: {
    name: 'AWAY',
    color: 0xd62828,
    players: []
  }
};

// إنشاء لاعب الفريق الأحمر
const awayPlayer = createPlayerModel(
  teams.away.color,
  new THREE.Vector3(0, 0, -5)
);

teams.away.players.push(awayPlayer);

// ==================================
// حارسا المرمى
// ==================================

function createGoalkeeper(color, z) {
  const goalkeeper = new THREE.Group();

  const shirt = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.7, 1.3, 4, 8),
    new THREE.MeshStandardMaterial({ color })
  );

  shirt.position.y = 1.5;
  shirt.castShadow = true;
  goalkeeper.add(shirt);

  goalkeeper.position.set(0, 0, z);
  scene.add(goalkeeper);

  return goalkeeper;
}

// HOME يحمي المرمى عند +52.5
const homeGoalkeeper = createGoalkeeper(0xf5d442, 48.5);

// AWAY يحمي المرمى عند -52.5
const awayGoalkeeper = createGoalkeeper(0x22c9c9, -48.5);

// إنشاء مجسمات التشكيلة الأساسية 4-3-3
let homeFieldModels = [];
let awayFieldModels = [];

function buildMatchLineups() {
  // إزالة المجسمات الإضافية من اختيار سابق
  [...homeFieldModels, ...awayFieldModels].forEach((model) => {
    scene.remove(model);
  });

  homeFieldModels = [];
  awayFieldModels = [];

  const homePlayers = selectedSquads.home.starters;
  const awayPlayers = selectedSquads.away.starters;

  homeGoalkeeper.userData.playerId = homePlayers[0].id;
  homeGoalkeeper.userData.formationIndex = 0;
  awayGoalkeeper.userData.playerId = awayPlayers[0].id;
  awayGoalkeeper.userData.formationIndex = 0;

  // الحارسان ورأسا الحربة موجودون مسبقاً
  const homeGKPosition = getFormationPosition(0);
  const awayGKPosition = getFormationPosition(0, true);

  homeGoalkeeper.position.set(homeGKPosition.x, 0, homeGKPosition.z);
  awayGoalkeeper.position.set(awayGKPosition.x, 0, awayGKPosition.z);

  const homeSTPosition = getFormationPosition(10);
  const awaySTPosition = getFormationPosition(10, true);

  player.position.set(homeSTPosition.x, 0, homeSTPosition.z);
  awayPlayer.position.set(awaySTPosition.x, 0, awaySTPosition.z);

  player.userData.playerId = homePlayers[10].id;
  player.userData.formationIndex = 10;
  awayPlayer.userData.playerId = awayPlayers[10].id;
  awayPlayer.userData.formationIndex = 10;

  // إنشاء اللاعبين من المركز الثاني حتى العاشر
  for (let i = 1; i <= 9; i++) {
    const homePosition = getFormationPosition(i);
    const awayPosition = getFormationPosition(i, true);

    const homeModel = createPlayerModel(
      teams.home.color,
      new THREE.Vector3(homePosition.x, 0, homePosition.z)
    );

    const awayModel = createPlayerModel(
      teams.away.color,
      new THREE.Vector3(awayPosition.x, 0, awayPosition.z)
    );

    homeModel.userData.playerId = homePlayers[i].id;
    homeModel.userData.formationIndex = i;
    awayModel.userData.playerId = awayPlayers[i].id;
    awayModel.userData.formationIndex = i;

    homeFieldModels.push(homeModel);
    awayFieldModels.push(awayModel);
  }

  teams.home.players = [homeGoalkeeper, ...homeFieldModels, homeStriker];
  teams.away.players = [awayGoalkeeper, ...awayFieldModels, awayPlayer];
}

// إخفاء شاشة التحميل
document.getElementById('loading').style.display = 'none';

// القائمة الرئيسية واختيار الأندية
let selectedSquads = { home: null, away: null };
const mainMenu = document.getElementById('main-menu');
const playButton = document.getElementById('play-now');
const clubSelection = document.getElementById('club-selection');
const homeClubSelect = document.getElementById('home-club-select');
const awayClubSelect = document.getElementById('away-club-select');
const confirmMatchButton = document.getElementById('confirm-match');
const kickoffButton = document.getElementById('kickoff-button');
const backToMenuButton = document.getElementById('back-to-menu');

VORTEX_DATABASE.clubs.forEach((club) => {
  const homeOption = new Option(club.name, club.id);
  const awayOption = new Option(club.name, club.id);
  homeClubSelect.add(homeOption);
  awayClubSelect.add(awayOption);
});

function updateClubSelection() {
  const homeId = homeClubSelect.value;
  const awayId = awayClubSelect.value;

  Array.from(awayClubSelect.options).forEach((option) => {
    option.disabled = option.value !== '' && option.value === homeId;
  });

  Array.from(homeClubSelect.options).forEach((option) => {
    option.disabled = option.value !== '' && option.value === awayId;
  });

  confirmMatchButton.disabled =
    !homeId || !awayId || homeId === awayId;
}

playButton.addEventListener('click', () => {
  mainMenu.style.display = 'none';
  clubSelection.hidden = false;
});

homeClubSelect.addEventListener('change', updateClubSelection);
awayClubSelect.addEventListener('change', updateClubSelection);

backToMenuButton.addEventListener('click', () => {
  clubSelection.hidden = true;
  mainMenu.style.display = 'flex';
});

confirmMatchButton.addEventListener('click', () => {
  try {
    const homeClub = VORTEX_DATABASE.clubs.find(
    (club) => club.id === homeClubSelect.value
  );
  const awayClub = VORTEX_DATABASE.clubs.find(
    (club) => club.id === awayClubSelect.value
  );

  if (!homeClub || !awayClub || homeClub.id === awayClub.id) return;

  // Reset previous match before preparing a new one.
  referee.reset();

  homeScore = 0;
  awayScore = 0;
  scoreDisplay.textContent = '0 - 0';

  matchSeconds = 0;
  firstHalfAddedTime = 0;
  secondHalfAddedTime = 0;
  firstHalfAddedTimeSet = false;
  secondHalfAddedTimeSet = false;
  firstHalfEndSeconds = 45 * 60;
  secondHalfEndSeconds = 90 * 60;
  secondHalfStartSeconds = 45 * 60;

  kickoffTeam = 'HOME';
  firstHalfKickoffTeam = 'HOME';
  isSecondHalf = false;

  matchPaused = false;
  userPaused = false;
  lastClockUpdate = performance.now();

  halftimeEndTime = 0;
  halftimeStarted = false;
  homeReady = false;
  awayReady = false;

  halftimePanel.hidden = true;
  teamManagement.hidden = true;
  document.querySelector('#team-management p').textContent = 'MATCH PAUSED';
  resumeButton.hidden = false;
  resumeButton.disabled = false;
  resumeButton.textContent = 'RESUME MATCH';

  homeReadyButton.disabled = false;
  awayReadyButton.disabled = false;
  homeReadyButton.textContent = 'READY';
  awayReadyButton.textContent = 'READY';
  halftimeTimer.textContent = '01:00';

  clockDisplay.textContent = '00:00';
  kickoffButton.hidden = false;

  selectedSquads.home = createTeamSquad(homeClub.id);
  selectedSquads.away = createTeamSquad(awayClub.id);

  buildMatchLineups();
  updateSubstitutionOptions();

  // Reset gameplay controls and ball state for the new match.
  sprintActive = false;
  pressActive = false;

  lastShotTime = 0;
  shotPressStart = 0;
  lastPassTime = 0;
  passPressStart = 0;
  passHoldDuration = 0;
  lastTackleTime = 0;
  lastThroughBallTime = 0;

  controlMode = 'ATTACK';
  shootButton.textContent = 'SHOOT';
  passButton.textContent = 'PASS';
  throughBallButton.textContent = 'THROUGH';

  resetKickoff();

  substitutionsUsed = 0;
  substitutionWindowsUsed = 0;
  substitutionWindowHasChanges = false;

  teams.home.name = homeClub.name;
  teams.away.name = awayClub.name;

  document.getElementById('home-team-name').textContent = homeClub.name;
  document.getElementById('away-team-name').textContent = awayClub.name;

  clubSelection.hidden = true;
  mainMenu.style.display = 'none';
kickoffButton.hidden = false;
 alert('تم تجهيز المباراة بنجاح.');
  } catch (error) {
    console.error(error);
    alert('خطأ أثناء تجهيز المباراة:\n' + (error.stack || error.message));
  }
});

updateClubSelection();

// حلقة العرض
// ==================================
// كاميرا متابعة اللاعب الأزرق
// ==================================

const cameraTarget = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  updateMatchClock();
  updateHalfTimeTimer();

  // موقع الكاميرا خلف اللاعب وعلى ارتفاع مناسب
  cameraTarget.set(
    player.position.x,
    38,
    player.position.z + 42
  );

  // النظر إلى الأمام باتجاه الهجوم
  lookTarget.set(
    player.position.x,
    0,
    player.position.z - 15
  );

  // انتقال سلس للكاميرا
  camera.position.lerp(cameraTarget, 0.08);
  camera.lookAt(lookTarget);

  renderer.render(scene, camera);
}


// ملاءمة الشاشة
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(
    window.innerWidth,
    window.innerHeight
  );
});

// ==================================
// نظام التحكم باللاعب عبر اللمس
// ==================================

const joystickBase = document.getElementById('joystick-base');
const joystickKnob = document.getElementById('joystick-knob');

let joystickX = 0;
let joystickY = 0;
let joystickActive = false;
let activePointer = null;

const joystickRadius = 35;
const playerSpeed = 0.16;
let sprintActive = false;

const sprintButton = document.getElementById('sprint-button');

sprintButton.addEventListener('pointerdown', event => {
  event.preventDefault();
  sprintActive = true;
  sprintButton.setPointerCapture(event.pointerId);
});

function stopSprint() {
  sprintActive = false;
}

sprintButton.addEventListener('pointerup', stopSprint);
sprintButton.addEventListener('pointercancel', stopSprint);
sprintButton.addEventListener('lostpointercapture', stopSprint);

function updateJoystick(event) {
  const rect = joystickBase.getBoundingClientRect();

  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;

  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance > joystickRadius) {
    dx = (dx / distance) * joystickRadius;
    dy = (dy / distance) * joystickRadius;
  }

  joystickX = dx / joystickRadius;
  joystickY = dy / joystickRadius;

  joystickKnob.style.transform =
    `translate(${dx}px, ${dy}px)`;
}

joystickBase.addEventListener('pointerdown', (event) => {
  event.preventDefault();

  if (activePointer !== null) return;

  activePointer = event.pointerId;
  joystickActive = true;

  joystickBase.setPointerCapture(event.pointerId);
  updateJoystick(event);
});

joystickBase.addEventListener('pointermove', (event) => {
  if (!joystickActive || event.pointerId !== activePointer) return;

  updateJoystick(event);
});

function stopJoystick(event) {
  if (event.pointerId !== activePointer) return;

  joystickActive = false;
  activePointer = null;

  joystickX = 0;
  joystickY = 0;

  joystickKnob.style.transform = 'translate(0px, 0px)';
}

joystickBase.addEventListener('pointerup', stopJoystick);
joystickBase.addEventListener('pointercancel', stopJoystick);

// فيزياء حركة الكرة
const ballVelocity = new THREE.Vector3(0, 0, 0);
let lastTouchTeam = null;
let possessionTeam = 'NONE';
let possessionPlayer = null;
let controlMode = 'ATTACK';

function findClosestBallPlayer() {
  let closest = null;
  let closestDistance = Infinity;

  for (const team of ['HOME', 'AWAY']) {
    const players = team === 'HOME'
      ? teams.home.players
      : teams.away.players;

    for (const candidate of players) {
      if (
        candidate === homeGoalkeeper ||
        candidate === awayGoalkeeper
      ) continue;

      const distance = Math.hypot(
        ball.position.x - candidate.position.x,
        ball.position.z - candidate.position.z
      );

      if (distance < closestDistance) {
        closestDistance = distance;
        closest = { team, player: candidate, distance };
      }
    }
  }

  return closest;
}

function updatePossession() {
  const closest = findClosestBallPlayer();
  const ballSpeed = ballVelocity.length();

  // الحفاظ على الاستحواذ أثناء المراوغة
  if (possessionPlayer) {
    const currentDistance = Math.hypot(
      ball.position.x - possessionPlayer.position.x,
      ball.position.z - possessionPlayer.position.z
    );

    if (currentDistance <= 2.0 && ballSpeed <= 0.35) {
      return;
    }
  }

  // منح الاستحواذ للاعب جديد عندما تصبح الكرة تحت سيطرته
  if (!closest || closest.distance > 1.5 || ballSpeed > 0.12) {
    possessionTeam = 'NONE';
    possessionPlayer = null;
    return;
  }

  possessionTeam = closest.team;
  possessionPlayer = closest.player;
}

const ballGroundFriction = 0.985;
const ballAirResistance = 0.999;
const ballGravity = 0.018;
const ballBounce = 0.48;
const ballGroundY = ballRadius;

const scoreDisplay = document.getElementById("score");
const clockDisplay = document.getElementById("clock");
const referee = createReferee();
let homeScore = 0;
let awayScore = 0;
let kickoffTeam = 'HOME';
let firstHalfKickoffTeam = 'HOME';
let isSecondHalf = false;
let matchPaused = false;
let userPaused = false;
let matchSeconds = 0;
let firstHalfAddedTime = 0;
let secondHalfAddedTime = 0;
let firstHalfAddedTimeSet = false;
let secondHalfAddedTimeSet = false;
let firstHalfEndSeconds = 45 * 60;
let secondHalfEndSeconds = 90 * 60;
let secondHalfStartSeconds = 45 * 60;

let lastClockUpdate = performance.now();

function calculateAddedTime(half) {
  const stats = referee.getStoppageStats();
  const realSeconds = half === 1
    ? stats.firstHalfSeconds
    : stats.secondHalfSeconds;

  const selectedDuration =
    Number(document.getElementById('match-duration').value) || 8;

  const virtualSeconds = realSeconds * (90 / selectedDuration);
  return Math.ceil(virtualSeconds / 60);
}

function refreshAddedTimeAfterResume() {
  const status = referee.getStatus();

  if (status.half === 1 && firstHalfAddedTimeSet) {
    firstHalfAddedTime = calculateAddedTime(1);
    referee.setAddedTime(firstHalfAddedTime);
    firstHalfEndSeconds = 45 * 60 + firstHalfAddedTime * 60;
  }

  if (status.half === 2 && secondHalfAddedTimeSet) {
    secondHalfAddedTime = calculateAddedTime(2);
    referee.setAddedTime(secondHalfAddedTime);
    secondHalfEndSeconds =
      secondHalfStartSeconds + 45 * 60 + secondHalfAddedTime * 60;
  }
}

function updateMatchClock() {
  const now = performance.now();
  const delta = Math.min((now - lastClockUpdate) / 1000, 0.25);
  lastClockUpdate = now;

  if (!matchPaused && !userPaused && referee.getStatus().isPlaying) {
    const selectedDuration =
      Number(document.getElementById('match-duration').value) || 8;

    matchSeconds += delta * (90 / selectedDuration);

    if (
      matchSeconds >= 45 * 60 &&
      referee.getStatus().half === 1 &&
      !firstHalfAddedTimeSet
    ) {
      firstHalfAddedTime = calculateAddedTime(1);
      referee.setAddedTime(firstHalfAddedTime);
      firstHalfEndSeconds = 45 * 60 + firstHalfAddedTime * 60;
      firstHalfAddedTimeSet = true;
    }

    if (
      matchSeconds >= firstHalfEndSeconds &&
      referee.getStatus().half === 1
    ) {
      matchSeconds = firstHalfEndSeconds;
      referee.beginHalfTime();

      teamManagement.hidden = false;userPaused = true;
     halftimeStarted = false;
homeReady = false;
awayReady = false;

halftimeEndTime = performance.now() + 60000;
halftimeTimer.textContent = '01:00';

halftimePanel.hidden = false;
resumeButton.hidden = true;

homeReadyButton.disabled = false;
awayReadyButton.disabled = false;

homeReadyButton.textContent = 'READY';
awayReadyButton.textContent = 'READY';
      teamManagement.hidden = false;
      document.querySelector('#team-management p').textContent =
        'HALF TIME';
      resumeButton.textContent = 'START SECOND HALF';

      renderTeamList('starters');
    }
    if (
      matchSeconds >= secondHalfStartSeconds + 45 * 60 &&
      referee.getStatus().half === 2 &&
      !secondHalfAddedTimeSet
    ) {
      secondHalfAddedTime = calculateAddedTime(2);
      referee.setAddedTime(secondHalfAddedTime);
      secondHalfEndSeconds =
        secondHalfStartSeconds + 45 * 60 + secondHalfAddedTime * 60;
      secondHalfAddedTimeSet = true;
    }

    if (
      matchSeconds >= secondHalfEndSeconds &&
      referee.getStatus().half === 2
    ) {
      matchSeconds = secondHalfEndSeconds;
      referee.finishMatch();

      userPaused = true;
      teamManagement.hidden = false;
      document.querySelector('#team-management p').textContent =
        'FULL TIME';
      resumeButton.textContent = 'MATCH FINISHED';
      resumeButton.disabled = true;
      renderTeamList('starters');
    }
  }

  const minutes = Math.floor(matchSeconds / 60);
  const seconds = Math.floor(matchSeconds % 60);

  clockDisplay.textContent =
    `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function updateHalfTimeTimer() {
  if (halftimeStarted || !halftimeEndTime) return;

  const remaining = Math.max(
    0,
    halftimeEndTime - performance.now()
  );

  const totalSeconds = Math.ceil(remaining / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  halftimeTimer.textContent =
    `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  if (remaining <= 0) {
    startSecondHalfNow();
  }
}
animate();


// ==================================
// نظام التسديد
// ==================================

const playerFacing = new THREE.Vector3(0, 0, -1);

const shootButton = document.getElementById('shoot-button');
let pressActive = false;

shootButton.addEventListener('pointerdown', (event) => {
  if (controlMode === 'DEFENSE') {
    pressActive = true;
    shootButton.setPointerCapture(event.pointerId);
  }
});

shootButton.addEventListener('pointerup', () => {
  pressActive = false;
});

shootButton.addEventListener('pointercancel', () => {
  pressActive = false;
});

shootButton.addEventListener('lostpointercapture', () => {
  pressActive = false;
});

kickoffButton.addEventListener('click', () => {
  if (referee.getStatus().isFinished) return;

  const status = referee.getStatus();

  const started = status.state === 'PRE_MATCH'
    ? referee.startMatch()
    : referee.resumePlay('ركلة بداية بعد توقف اللعب');

  if (started) {
    if (status.state !== 'PRE_MATCH') {
      refreshAddedTimeAfterResume();
    }

if (status.state === 'PRE_MATCH') {
  firstHalfKickoffTeam = kickoffTeam;
  firstHalfAddedTime = 0;
  firstHalfAddedTimeSet = false;
  firstHalfEndSeconds = 45 * 60;
}
    resetKickoff();
    kickoffButton.hidden = true;
    userPaused = false;
    matchPaused = false;
  }
});

let lastShotTime = 0;
let shotPressStart = 0;

shootButton.addEventListener('pointerdown', () => {
  if (controlMode !== 'ATTACK') return;
  shotPressStart = performance.now();
});

shootButton.addEventListener('click', () => {
  if (matchPaused || userPaused || !referee.getStatus().isPlaying) return;

  if (controlMode === 'DEFENSE') {
    return;
  }

  const distance = Math.hypot(
    ball.position.x - player.position.x,
    ball.position.z - player.position.z
  );

  if (distance > 2.8) return;

  const now = performance.now();

  if (now - lastShotTime < 450) return;
  lastShotTime = now;

  // HOME يهاجم نحو المرمى عند Z = -52.5
  const targetX = 0;
const targetZ = isSecondHalf ? 52.5 : -52.5;

  const direction = new THREE.Vector3(
    targetX - ball.position.x,
    0,
    targetZ - ball.position.z
  ).normalize();

  // قوة التسديدة حسب مدة الضغط
  const holdDuration = shotPressStart
    ? performance.now() - shotPressStart
    : 0;

  const powerRatio = Math.min(1, Math.max(0, holdDuration / 1000));
  const shotPower = 0.75 + powerRatio * 0.75;
  const shotHeight = 0.18 + powerRatio * 0.37;

  shotPressStart = 0;

  ballVelocity.x = direction.x * shotPower;
  ballVelocity.z = direction.z * shotPower;
  ballVelocity.y = shotHeight;
  lastTouchTeam = 'HOME';
});

// ==================================
// نظام التمرير
// ==================================

const passButton = document.getElementById('pass-button');
let lastPassTime = 0;
let passPressStart = 0;
let passHoldDuration = 0;
let lastTackleTime = 0;

passButton.addEventListener('pointerdown', event => {
  if (controlMode !== 'ATTACK') return;
  event.preventDefault();
  passHoldDuration = 0;
  passPressStart = performance.now();
  passButton.setPointerCapture(event.pointerId);
});

passButton.addEventListener('pointerup', () => {
  if (passPressStart > 0) {
    passHoldDuration = Math.min(
      1200,
      performance.now() - passPressStart
    );
  }
  passPressStart = 0;
});

passButton.addEventListener('pointercancel', () => {
  passPressStart = 0;
  passHoldDuration = 0;
});

function findPassTarget() {
  const direction = new THREE.Vector2(
    joystickActive ? joystickX : playerFacing.x,
    joystickActive ? joystickY : playerFacing.z
  );

  if (direction.lengthSq() < 0.01) {
    direction.set(playerFacing.x, playerFacing.z);
  }

  direction.normalize();

  const candidates = teams.home.players
    .filter(teammate =>
      teammate !== player && teammate !== homeGoalkeeper
    )
    .map(teammate => {
      const dx = teammate.position.x - player.position.x;
      const dz = teammate.position.z - player.position.z;
      const distance = Math.hypot(dx, dz);

      if (distance < 0.1) return null;

      const alignment =
        (dx * direction.x + dz * direction.y) / distance;

      return {
        teammate,
        distance,
        alignment,
        score: alignment - distance * 0.002
      };
    })
    .filter(candidate => candidate && candidate.alignment > 0.1)
    .sort((a, b) => b.score - a.score);

  return candidates[0]?.teammate ?? null;
}

passButton.addEventListener('click', () => {
  const heldDuration = passHoldDuration;
  passHoldDuration = 0;

  if (matchPaused || userPaused || !referee.getStatus().isPlaying) return;

  if (controlMode === 'DEFENSE') {
    if (possessionTeam !== 'AWAY' || !possessionPlayer) return;

    const dx = player.position.x - possessionPlayer.position.x;
    const dz = player.position.z - possessionPlayer.position.z;
    const opponentDistance = Math.hypot(dx, dz);

    const ballDistance = Math.hypot(
      ball.position.x - player.position.x,
      ball.position.z - player.position.z
    );

    const opponentBallDistance = Math.hypot(
      ball.position.x - possessionPlayer.position.x,
      ball.position.z - possessionPlayer.position.z
    );

    if (opponentDistance > 1.25 || opponentDistance < 0.001) return;
    if (ballDistance > 1.5) return;
    if (opponentBallDistance > 1.5) return;

    const now = performance.now();
    if (now - lastTackleTime < 700) return;
    lastTackleTime = now;

    ball.position.x = player.position.x + playerFacing.x * 0.8;
    ball.position.z = player.position.z + playerFacing.z * 0.8;
    ball.position.y = ballGroundY;

    ballVelocity.set(0, 0, 0);

    lastTouchTeam = 'HOME';
    possessionTeam = 'HOME';
    possessionPlayer = player;

    return;
  }

  const distance = Math.hypot(
    ball.position.x - player.position.x,
    ball.position.z - player.position.z
  );

  if (distance > 3.2) return;

  const now = performance.now();

  if (now - lastPassTime < 400) return;
  lastPassTime = now;

  const target = findPassTarget();

  let directionX = playerFacing.x;
  let directionZ = playerFacing.z;
  let targetDistance = 12;

  if (target) {
    directionX = target.position.x - ball.position.x;
    directionZ = target.position.z - ball.position.z;
    targetDistance = Math.hypot(directionX, directionZ);

    if (targetDistance > 0.001) {
      directionX /= targetDistance;
      directionZ /= targetDistance;
    }
  }

  const holdRatio = Math.min(heldDuration / 1200, 1);

  const passPower = Math.min(
    0.95,
    0.38 + holdRatio * 0.35 + Math.min(targetDistance * 0.008, 0.22)
  );

  ballVelocity.x = directionX * passPower;
  ballVelocity.z = directionZ * passPower;

  lastTouchTeam = 'HOME';
});

// التمريرة البينية
const throughBallButton = document.getElementById('through-ball-button');

function updateControlMode() {
  const nextMode =
    possessionTeam === 'HOME' ? 'ATTACK' :
    possessionTeam === 'AWAY' ? 'DEFENSE' :
    controlMode;

  if (nextMode === controlMode) return;

  controlMode = nextMode;
  shootButton.textContent = controlMode === 'ATTACK' ? 'SHOOT' : 'PRESS';
  passButton.textContent = controlMode === 'ATTACK' ? 'PASS' : 'TACKLE';
  throughBallButton.textContent = controlMode === 'ATTACK' ? 'THROUGH' : 'SWITCH';
}

let lastThroughBallTime = 0;

throughBallButton.addEventListener('click', () => {
  if (matchPaused || userPaused || !referee.getStatus().isPlaying) return;

  if (controlMode === 'DEFENSE') {
    const candidates = teams.home.players
      .filter(teammate =>
        teammate !== player && teammate !== homeGoalkeeper
      )
      .map(teammate => {
        const distance = Math.hypot(
          ball.position.x - teammate.position.x,
          ball.position.z - teammate.position.z
        );

        const data = VORTEX_DATABASE.players.find(
          item => item.id === teammate.userData.playerId
        );

        const positionBonus = {
          CB: 7,
          CDM: 6,
          RB: 4,
          LB: 4,
          CM: 2
        };

        return {
          teammate,
          distance,
          score: distance - (positionBonus[data?.position] ?? 0)
        };
      })
      .sort((a, b) => a.score - b.score);

    if (candidates.length === 0) return;
    if (candidates[0].distance > 35) return;

    player = candidates[0].teammate;

    const switchDx = ball.position.x - player.position.x;
    const switchDz = ball.position.z - player.position.z;

    if (Math.hypot(switchDx, switchDz) > 0.001) {
      playerFacing.set(switchDx, 0, switchDz).normalize();
    }

    joystickX = 0;
    joystickY = 0;
    joystickActive = false;
    return;
  }


  const distance = Math.hypot(
    ball.position.x - player.position.x,
    ball.position.z - player.position.z
  );

  if (distance > 3.2) return;

  const now = performance.now();
  if (now - lastThroughBallTime < 600) return;

  const attackDirection = isSecondHalf ? 1 : -1;

  const teammates = teams.home.players.filter(teammate => {
    if (teammate === player || teammate === homeGoalkeeper) return false;

    const forwardDistance =
      (teammate.position.z - player.position.z) * attackDirection;

    return forwardDistance > 1.5;
  });

  if (teammates.length === 0) return;

  teammates.sort((a, b) => {
    const score = teammate =>
      Math.hypot(
        teammate.position.x - player.position.x,
        teammate.position.z - player.position.z
      ) - (
        (teammate.position.z - player.position.z) * attackDirection * 0.25
      );

    return score(a) - score(b);
  });

  const targetPlayer = teammates[0];

  const targetX = THREE.MathUtils.clamp(
    targetPlayer.position.x + playerFacing.x * 2,
    -32,
    32
  );

  const targetZ = THREE.MathUtils.clamp(
    targetPlayer.position.z + attackDirection * 4.5,
    -50,
    50
  );

  const direction = new THREE.Vector3(
    targetX - ball.position.x,
    0,
    targetZ - ball.position.z
  ).normalize();

  ballVelocity.x = direction.x * 0.68;
  ballVelocity.z = direction.z * 0.68;
  ballVelocity.y = 0.05;

  lastTouchTeam = 'HOME';
  lastThroughBallTime = now;
});

// متابعة الكرة والتصدي بها
function updateGoalkeepers() {
  const direction = isSecondHalf ? 1 : -1;

  const keepers = [
    { mesh: homeGoalkeeper, goalZ: -direction * 48.5, attackDirection: direction, team: 'HOME' },
    { mesh: awayGoalkeeper, goalZ: direction * 48.5, attackDirection: -direction, team: 'AWAY' }
  ];

  for (const keeper of keepers) {
    const nearGoal = keeper.attackDirection === -1
      ? ball.position.z > 30
      : ball.position.z < -30;

    if (nearGoal) {
      const targetX = THREE.MathUtils.clamp(
        ball.position.x, -8, 8
      );

      const difference = targetX - keeper.mesh.position.x;

      keeper.mesh.position.x += THREE.MathUtils.clamp(
        difference, -0.11, 0.11
      );
    }

    const dx = ball.position.x - keeper.mesh.position.x;
    const dz = ball.position.z - keeper.mesh.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance < 1.45 && ballVelocity.length() > 0.01) {
      ballVelocity.z =
        keeper.attackDirection * Math.max(
          0.18, Math.abs(ballVelocity.z) * 1.1
        );

      ballVelocity.x += dx * 0.08;
      lastTouchTeam = keeper.team;
    }
  }
}

// تحريك اللاعب والتفاعل مع الكرة
// ==================================
// الذكاء الاصطناعي الأولي للفريق الأحمر
// ==================================

const awaySpeed = 0.075;
const awayDetectionRange = 28;

function moveAwayAI() {
  const dx = ball.position.x - awayPlayer.position.x;
  const dz = ball.position.z - awayPlayer.position.z;
  const distance = Math.hypot(dx, dz);

  if (distance < awayDetectionRange && distance > 1.8) {
    awayPlayer.position.x += (dx / distance) * awaySpeed;
    awayPlayer.position.z += (dz / distance) * awaySpeed;
  }

  awayPlayer.position.x = THREE.MathUtils.clamp(
    awayPlayer.position.x, -32, 32
  );

  awayPlayer.position.z = THREE.MathUtils.clamp(
    awayPlayer.position.z, -50, 50
  );
}

function resetKickoff() {
  ball.position.set(0, 0.65, 0);
  ballVelocity.set(0, 0, 0);

  lastTouchTeam = null;
  possessionTeam = 'NONE';
  possessionPlayer = null;

  homeGoalkeeper.position.set(0, 0, getFormationPosition(0, isSecondHalf).z);
  awayGoalkeeper.position.set(0, 0, getFormationPosition(0, !isSecondHalf).z);
  for (let i = 1; i <= 9; i++) {
const homePosition = getFormationPosition(i, isSecondHalf);
const awayPosition = getFormationPosition(i, !isSecondHalf);

    homeFieldModels[i - 1].position.set(homePosition.x, 0, homePosition.z);
    awayFieldModels[i - 1].position.set(awayPosition.x, 0, awayPosition.z);
  }

const homeST = getFormationPosition(10, isSecondHalf);
const awayST = getFormationPosition(10, !isSecondHalf);

  if (kickoffTeam === 'HOME') {
    homeStriker.position.set(0, 0, isSecondHalf ? 1.5 : -1.5);
    awayPlayer.position.set(awayST.x, 0, awayST.z);
  } else {
    homeStriker.position.set(homeST.x, 0, homeST.z);
    awayPlayer.position.set(0, 0, isSecondHalf ? -1.5 : 1.5);
  }

  joystickX = 0;
  joystickY = 0;
  joystickActive = false;
  activePointer = null;
  playerFacing.set(0, 0, isSecondHalf ? 1 : -1);
  joystickKnob.style.transform = 'translate(0px, 0px)';
}

function registerGoal(team) {
  if (matchPaused || !referee.getStatus().isPlaying) return;

  matchPaused = true;
  referee.stopPlay('هدف');
kickoffTeam = team === 'HOME' ? 'AWAY' : 'HOME';

  if (team === "HOME") {
    homeScore++;
  } else {
    awayScore++;
  }

  scoreDisplay.textContent = `${homeScore} - ${awayScore}`;

    setTimeout(() => {
    if (referee.getStatus().state !== 'STOPPED') return;

    resetKickoff();
    kickoffButton.hidden = false;
  }, 2000);
}

function movePlayer() {
  if (matchPaused || userPaused || !referee.getStatus().isPlaying) {
    requestAnimationFrame(movePlayer);
    return;
  }

  moveAwayAI();

  const oldX = player.position.x;
  const oldZ = player.position.z;

  const movementSpeed = sprintActive
    ? playerSpeed * 1.5
    : playerSpeed;

  if (joystickActive) {
    player.position.x += joystickX * movementSpeed;
    player.position.z += joystickY * movementSpeed;

    player.position.x = THREE.MathUtils.clamp(
      player.position.x, -32, 32
    );

    player.position.z = THREE.MathUtils.clamp(
      player.position.z, -50, 50
    );
  }

  if (
    controlMode === 'DEFENSE' &&
    pressActive &&
    !joystickActive &&
    possessionTeam === 'AWAY' &&
    possessionPlayer
  ) {
    const dx = possessionPlayer.position.x - player.position.x;
    const dz = possessionPlayer.position.z - player.position.z;
    const distance = Math.hypot(dx, dz);

    if (distance > 0.001) {
      playerFacing.set(dx, 0, dz).normalize();
    }

    if (distance > 0.85) {
      const step = Math.min(playerSpeed * 1.2, distance - 0.8);
      player.position.x += (dx / distance) * step;
      player.position.z += (dz / distance) * step;

      player.position.x = THREE.MathUtils.clamp(player.position.x, -32, 32);
      player.position.z = THREE.MathUtils.clamp(player.position.z, -50, 50);
    }
  }

  const moveX = player.position.x - oldX;
  const moveZ = player.position.z - oldZ;

  if (Math.hypot(moveX, moveZ) > 0.001) {
    playerFacing.set(moveX, 0, moveZ).normalize();
  }

  const distance = Math.hypot(
    ball.position.x - player.position.x,
    ball.position.z - player.position.z
  );

  // دفع الكرة عند الاقتراب والتحرك نحوها
  if (distance < 1.35 && Math.hypot(moveX, moveZ) > 0.001) {
    const towardX = (ball.position.x - player.position.x) / Math.max(distance, 0.001);
    const towardZ = (ball.position.z - player.position.z) / Math.max(distance, 0.001);

    const movementLength = Math.hypot(moveX, moveZ);
    const directionX = moveX / movementLength;
    const directionZ = moveZ / movementLength;

    const towardBall = directionX * towardX + directionZ * towardZ;

    if (towardBall > 0.2) {
      ballVelocity.x += directionX * 0.22;
      ballVelocity.z += directionZ * 0.22;
      lastTouchTeam = 'HOME';
    }
  }

  // تحريك الكرة وتطبيق الاحتكاك
  const previousBallZ = ball.position.z;
  const previousBallY = ball.position.y;
  ball.position.x += ballVelocity.x;
  ball.position.z += ballVelocity.z;

  // الحركة العمودية والجاذبية
  if (ball.position.y > ballGroundY || ballVelocity.y > 0) {
    ball.position.y += ballVelocity.y;
    ballVelocity.y -= ballGravity;

    // ارتداد الكرة عند ملامسة الأرض
    if (ball.position.y <= ballGroundY) {
      ball.position.y = ballGroundY;
      ballVelocity.y = Math.abs(ballVelocity.y) * ballBounce;

      if (ballVelocity.y < 0.08) {
        ballVelocity.y = 0;
      }
    }
  } else {
    ball.position.y = ballGroundY;
    ballVelocity.y = 0;
  }

  let crossedGoalLine = false;
  let goalTeam = null;
  let goalLineZ = null;

  if (
    previousBallZ > -52.5 - ballRadius &&
    ball.position.z <= -52.5 - ballRadius
  ) {
    crossedGoalLine = true;
    goalLineZ = -52.5 - ballRadius;
    goalTeam = isSecondHalf ? "AWAY" : "HOME";
  } else if (
    previousBallZ < 52.5 + ballRadius &&
    ball.position.z >= 52.5 + ballRadius
  ) {
    crossedGoalLine = true;
    goalLineZ = 52.5 + ballRadius;
    goalTeam = isSecondHalf ? "HOME" : "AWAY";
  }

  if (crossedGoalLine) {
    const travelZ = ball.position.z - previousBallZ;
    const crossingRatio = (goalLineZ - previousBallZ) / travelZ;
    const crossingX = ball.position.x - ballVelocity.x +
      ballVelocity.x * crossingRatio;

    const insideGoal = Math.abs(crossingX) + ballRadius <= 3.66;
    const crossingY = previousBallY +
      (ball.position.y - previousBallY) * crossingRatio;
    const belowCrossbar = crossingY + ballRadius <= 2.44;
    const aboveGround = crossingY - ballRadius >= 0;

    if (insideGoal && belowCrossbar && aboveGround) {
      registerGoal(goalTeam);
    }
  }

  if (matchPaused) {
    requestAnimationFrame(movePlayer);
    return;
  }

  updateGoalkeepers();

  if (ball.position.y > ballGroundY || ballVelocity.y !== 0) {
    ballVelocity.multiplyScalar(ballAirResistance);
  } else {
    ballVelocity.x *= ballGroundFriction;
    ballVelocity.z *= ballGroundFriction;
  }

  if (ballVelocity.length() < 0.002) {
    ballVelocity.set(0, 0, 0);
  }

  updatePossession();
  updateControlMode();

  ball.rotation.x += ballVelocity.z * 0.08;
  ball.rotation.z -= ballVelocity.x * 0.08;

  requestAnimationFrame(movePlayer);
}

movePlayer();

// إيقاف المباراة وإدارة الفريق
const pauseButton = document.getElementById('pause-button');
const resumeButton = document.getElementById('resume-button');
const teamManagement = document.getElementById('team-management');
// نظام استراحة الشوط الأول
const halftimePanel = document.getElementById('halftime-panel');
const halftimeTimer = document.getElementById('halftime-timer');
const homeReadyButton = document.getElementById('home-ready');
const awayReadyButton = document.getElementById('away-ready');

let halftimeEndTime = 0;
let homeReady = false;
let awayReady = false;
let halftimeStarted = false;
function startSecondHalfNow() {
  if (halftimeStarted) return;
  if (referee.getStatus().state !== 'HALF_TIME') return;

  halftimeStarted = true;
halftimeEndTime = 0;

  referee.startSecondHalf();

  secondHalfStartSeconds = matchSeconds;
  secondHalfAddedTime = 0;
  secondHalfAddedTimeSet = false;
  secondHalfEndSeconds = secondHalfStartSeconds + 45 * 60;

isSecondHalf = true;
kickoffTeam = firstHalfKickoffTeam === 'HOME' ? 'AWAY' : 'HOME';
playerFacing.set(0, 0, 1);
resetKickoff();

  halftimePanel.hidden = true;
  teamManagement.hidden = true;
  resumeButton.hidden = false;

  userPaused = false;
}

homeReadyButton.addEventListener('click', () => {
  if (halftimeStarted) return;

  homeReady = true;
  homeReadyButton.textContent = 'READY ✓';
  homeReadyButton.disabled = true;

  if (homeReady && awayReady) {
    startSecondHalfNow();
  }
});

awayReadyButton.addEventListener('click', () => {
  if (halftimeStarted) return;

  awayReady = true;
  awayReadyButton.textContent = 'READY ✓';
  awayReadyButton.disabled = true;

  if (homeReady && awayReady) {
    startSecondHalfNow();
  }
});
const teamList = document.getElementById('team-list');
const startingTab = document.getElementById('starting-tab');
const benchTab = document.getElementById('bench-tab');

const outgoingSelect = document.getElementById('outgoing-player');
const incomingSelect = document.getElementById('incoming-player');
const substitutionButton = document.getElementById('confirm-substitution');
const substitutionStatus = document.getElementById('substitution-status');

let substitutionsUsed = 0;
let substitutionWindowsUsed = 0;
let substitutionWindowHasChanges = false;

function updateSubstitutionOptions() {
  const squad = selectedSquads.home;

  outgoingSelect.replaceChildren();
  incomingSelect.replaceChildren();

  outgoingSelect.add(new Option('SELECT STARTER', ''));
  incomingSelect.add(new Option('SELECT SUBSTITUTE', ''));

  if (!squad) {
    substitutionButton.disabled = true;
    return;
  }

  squad.starters.forEach((player) => {
    outgoingSelect.add(
      new Option(`${player.position} - ${player.name}`, player.id)
    );
  });

  squad.substitutes.forEach((player) => {
    incomingSelect.add(
      new Option(`${player.position} - ${player.name}`, player.id)
    );
  });

  substitutionButton.disabled = true;
  substitutionStatus.textContent = '';
}

function updateSubstitutionButton() {
  const status = referee.getStatus();
  const isHalfTime = status.state === 'HALF_TIME';

  const canSubstitute =
    userPaused &&
    (status.isPlaying || isHalfTime) &&
    substitutionsUsed < 5 &&
    (isHalfTime || substitutionWindowsUsed < 3);

  substitutionButton.disabled =
    !canSubstitute ||
    !outgoingSelect.value ||
    !incomingSelect.value ||
    outgoingSelect.value === incomingSelect.value;
}

outgoingSelect.addEventListener('change', updateSubstitutionButton);
incomingSelect.addEventListener('change', updateSubstitutionButton);

substitutionButton.addEventListener('click', () => {
  const squad = selectedSquads.home;
  const status = referee.getStatus();

  if (!squad || !userPaused) return;

  const isHalfTime = status.state === 'HALF_TIME';

  if (!status.isPlaying && !isHalfTime) return;
  if (substitutionsUsed >= 5) return;
  if (!isHalfTime && substitutionWindowsUsed >= 3) return;

  const starterIndex = squad.starters.findIndex(
    item => item.id === outgoingSelect.value
  );

  const substituteIndex = squad.substitutes.findIndex(
    item => item.id === incomingSelect.value
  );

  if (starterIndex < 0 || substituteIndex < 0) return;

  const outgoingPlayer = squad.starters[starterIndex];
  const incomingPlayer = squad.substitutes[substituteIndex];

  const model = teams.home.players.find(
    item => item.userData.playerId === outgoingPlayer.id
  );

  if (!model) {
    substitutionStatus.textContent =
      'تعذر العثور على مجسم اللاعب الخارج.';
    return;
  }

  squad.starters[starterIndex] = incomingPlayer;
  squad.substitutes[substituteIndex] = outgoingPlayer;

  model.userData.playerId = incomingPlayer.id;

  substitutionsUsed++;

  if (!isHalfTime) {
    substitutionWindowHasChanges = true;
  }

  updateSubstitutionOptions();
  renderTeamList('starters');

  substitutionStatus.textContent =
    `تم التبديل بنجاح: ${incomingPlayer.name} بدلاً من ${outgoingPlayer.name} | ` +
    `${substitutionsUsed}/5`;

  updateSubstitutionButton();
});

updateSubstitutionOptions();

let currentRosterType = 'starters';

function renderTeamList(type = currentRosterType) {
  currentRosterType = type;
  const squad = selectedSquads.home;
  teamList.replaceChildren();

  if (!squad) {
    teamList.textContent = 'Choose your club first.';
    return;
  }

  const heading = document.createElement('h3');
  heading.textContent = squad.clubName + ' - ' +
    (type === 'starters' ? 'STARTING XI' : 'SUBSTITUTES');
  teamList.appendChild(heading);

  const players = squad[type];
  const list = document.createElement('ol');

  players.forEach((player) => {
    const item = document.createElement('li');
    item.textContent = player.position + ' - ' + player.name;
    list.appendChild(item);
  });

  teamList.appendChild(list);
  document.getElementById('coach-name').textContent = squad.coach;
}

startingTab.addEventListener('click', () => {
  renderTeamList('starters');
});

benchTab.addEventListener('click', () => {
  renderTeamList('substitutes');
});

pauseButton.addEventListener('click', () => {
  if (teamManagement.hidden) {
    substitutionWindowHasChanges = false;
  }

  userPaused = true;
  renderTeamList('starters');
  teamManagement.hidden = false;
  updateSubstitutionButton();
});

resumeButton.addEventListener('click', () => {
  const status = referee.getStatus();

  if (status.isFinished) return;
  if (status.state === 'HALF_TIME') return;

  if (substitutionWindowHasChanges) {
    substitutionWindowsUsed++;
    substitutionWindowHasChanges = false;
  }

  teamManagement.hidden = true;
  userPaused = false;
});



// ==================================
// وضع اللعب الأفقي
// ==================================

// اتجاه الشاشة يُفرض من إعدادات Android.
// لا نعرض أي شاشة تطلب من اللاعب تدوير الهاتف.
