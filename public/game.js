const socket = io();

const ITEMS = [
  { key: 'nai', label: 'NAI', icon: '🦌' },
  { key: 'bau', label: 'BẦU', icon: '🍐' },
  { key: 'ga', label: 'GÀ', icon: '🐓' },
  { key: 'ca', label: 'CÁ', icon: '🐟' },
  { key: 'cua', label: 'CUA', icon: '🦀' },
  { key: 'tom', label: 'TÔM', icon: '🦐' }
];

const FATE_LIST = [
  { key: 'commoner', label: 'Thường dân', short: 'x1', icon: '🧑' },
  { key: 'destiny_child', label: 'Khí vận chi tử', short: 'Buff x3', icon: '⚡' },
  { key: 'heaven_bane', label: 'Thiên sát tinh', short: 'Debuff /3', icon: '☄️' },
  { key: 'buddha_statue', label: 'Vớ được tượng phật', short: 'Buff x3', icon: '🪷' }
];

const VN_BILLS = [
  { amount: 10000, label: '10.000₫', bg: 'from-amber-200 to-amber-400', text: 'text-amber-950', border: 'border-amber-600' },
  { amount: 50000, label: '50.000₫', bg: 'from-pink-200 to-rose-400', text: 'text-rose-950', border: 'border-rose-600' },
  { amount: 100000, label: '100.000₫', bg: 'from-emerald-200 to-emerald-400', text: 'text-emerald-950', border: 'border-emerald-600' },
  { amount: 500000, label: '500.000₫', bg: 'from-sky-200 to-cyan-400', text: 'text-cyan-950', border: 'border-cyan-600' }
];

const ICON_MAP = Object.fromEntries(ITEMS.map(i => [i.key, i.icon]));
const LABEL_MAP = Object.fromEntries(ITEMS.map(i => [i.key, i.label]));

let myId = null;
let selectedChip = 10000;
let latestState = null;

function fmt(n) {
  return Number(n || 0).toLocaleString('vi-VN');
}

function renderBanknotesVisual() {
  const strip = document.getElementById('vnBanknotesStrip');
  if (!strip) return;
