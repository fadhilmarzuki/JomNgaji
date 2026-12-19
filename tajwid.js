/* =====================================================================
   JomNgaji — enjin pengesan hukum tajwid (teks KFGQPC Hafs v18)
   Mewarnakan KALIMAH mengikut hukum. Satu warna bagi setiap hukum.
   ===================================================================== */
(function (G) {
  // ---------- definisi hukum ----------
  // [kod, nama, kumpulan, harakat, warna cerah, warna gelap]
  const RULES = [
    ['izhar_h', "Izhar halqi", 'nun', 'Tiada dengung', '#1f5fd6', '#8fb0ff'],
    ['idgham_g', "Idgham ma'al ghunnah", 'nun', 'Dengung 2', '#0f8a7d', '#5fd6c6'],
    ['idgham_ng', "Idgham bila ghunnah", 'nun', 'Tiada dengung', '#3f8f1f', '#93dc6a'],
    ['iqlab', "Iqlab", 'nun', 'Dengung 2', '#c2189f', '#ff7cec'],
    ['ikhfa', "Ikhfa' haqiqi", 'nun', 'Dengung 2', '#e06414', '#ffa05e'],
    ['ikhfa_s', "Ikhfa' syafawi", 'mim', 'Dengung 2', '#7b1fa8', '#cf92ff'],
    ['idgham_m', "Idgham mithlain", 'mim', 'Dengung 2', '#2f3fb0', '#a4aeff'],
    ['izhar_s', "Izhar syafawi", 'mim', 'Tiada dengung', '#00879a', '#4fdcf0'],
    ['ghunnah', "Wajib al-ghunnah", 'ghunnah', '2 harakat', '#e0184f', '#ff8aa8'],
    ['muttasil', "Mad wajib muttasil", 'mad', '4 atau 5', '#b71c1c', '#ff6b6b'],
    ['munfasil', "Mad jaiz munfasil", 'mad', '4 atau 5', '#d84a00', '#ff9466'],
    ['silah_k', "Mad silah kubra", 'mad', '4 atau 5', '#9a6a00', '#f3c24f'],
    ['lazim_km', "Mad lazim kalimi muthaqqal", 'mad', '6', '#5b0f8a', '#d9a3ff'],
    ['lazim_kk', "Mad lazim kalimi mukhaffaf", 'mad', '6', '#6a3d9a', '#c7b0ff'],
    ['lazim_h', "Mad lazim harfi", 'mad', '6', '#8a1450', '#ff8fc8'],
    ['farqi', "Mad farqi", 'mad', '6', '#37474f', '#b8c9d2'],
    ['aridh', "Mad 'aridh lissukun", 'mad', '2, 4 atau 6', '#795000', '#e3b866'],
    ['lin', "Mad lin", 'mad', '2, 4 atau 6', '#6d4c41', '#d6ab98'],
    ['badal', "Mad badal", 'mad', '2', '#4a7a00', '#c4e86a'],
    ['iwadh', "Mad 'iwadh", 'mad', '2', '#00695c', '#7fe0cc'],
    ['silah_s', "Mad silah sughra", 'mad', '2', '#5d6b00', '#dfe36a'],
    ['tamkin', "Mad tamkin", 'mad', '2', '#4e5d94', '#b3c2ff'],
    ['asli', "Mad asli (tabi'i)", 'mad', '2', '#7a7a7a', '#b9b9b9'],
  ];
  const R = {}; RULES.forEach((r, i) => R[r[0]] = { id: r[0], name: r[1], grp: r[2], har: r[3], c: r[4], cd: r[5], pr: i });
  // keutamaan warna jika satu kalimah ada beberapa hukum (paling atas = diutamakan)
  const PRIORITY = ['lazim_h', 'lazim_km', 'lazim_kk', 'farqi', 'muttasil', 'silah_k', 'munfasil', 'ghunnah', 'iqlab', 'idgham_g', 'idgham_ng', 'ikhfa', 'idgham_m', 'ikhfa_s', 'izhar_h', 'izhar_s', 'lin', 'aridh', 'iwadh', 'badal', 'tamkin', 'silah_s', 'asli'];
  PRIORITY.forEach((k, i) => R[k].pr = i);
  const GROUPS = { nun: 'Nun mati & tanwin', mim: 'Mim mati', ghunnah: 'Wajib al-ghunnah', mad: 'Hukum mad' };

  // ---------- aksara ----------
  const FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', SHADDA = '\u0651', SUKUN = '\u06E1', ROUND0 = '\u0652', RECT0 = '\u06E0';
  const MADDAH = /[\u0653\u06E4]/, DAGGER = '\u0670';
  const TAN_IZ = /[\u064B\u064C\u064D]/;             // tanwin biasa (izhar)
  const TAN_OPEN = /[\u0657\u065E\u0656]/;            // tanwin berlapis (idgham/ikhfa)
  const IQLAB_M = /[\u06E2\u06ED]/;                   // mim kecil (iqlab)
  const VOWEL = /[\u064B-\u0650\u0656\u0657\u065E]/;
  const isMark = c => /[\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F3]/.test(c) && c !== '\u06E5' && c !== '\u06E6';
  const HAMZA = 'ءأإؤئ';
  const HALQI = 'ءأإؤئهعحغخ';
  const IKHFA = 'تثجدذزسشصضطظفقك';

  function tokens(word) {
    word = word.replace(/^\u06DE\u00A0/, '');
    const t = [];
    for (const ch of word) {
      if (ch === '\u00A0') break;
      if (isMark(ch) && t.length) { t[t.length - 1].m += ch; continue; }
      t.push({ b: ch, m: '' });
    }
    t.forEach(x => {
      x.hamza = HAMZA.includes(x.b) || /[\u0654\u0655]/.test(x.m);
      x.vow = VOWEL.test(x.m);
      x.fat = x.m.includes(FATHA); x.dam = x.m.includes(DAMMA); x.kas = x.m.includes(KASRA);
      x.sh = x.m.includes(SHADDA); x.suk = x.m.includes(SUKUN);
      x.silent = x.m.includes(ROUND0) || x.m.includes(RECT0);
      x.small = x.b === '\u06E5' || x.b === '\u06E6';
      x.maddah = MADDAH.test(x.m);
      x.tan = TAN_IZ.test(x.m) || TAN_OPEN.test(x.m) || IQLAB_M.test(x.m);
      x.iq = IQLAB_M.test(x.m);
      x.tanFath = /[\u064B\u0657]/.test(x.m) || (x.iq && x.m.includes(FATHA));
      x.iq = IQLAB_M.test(x.m);
    });
    return t;
  }
  // huruf yang tidak dibunyikan: tanda bulat/segi empat, alif/ya selepas tanwin, lam syamsiah (tanpa tanda, sebelum syaddah)
  function pronounced(tk, i) {
    const x = tk[i]; if (!x) return false;
    if (x.silent) return false;
    if (x.b === 'ٱ') return false;
    if (!x.m && !x.small && i > 0 && tk[i - 1].tan && 'اى'.includes(x.b)) return false;
    if (!x.m && x.b === 'ل' && tk[i + 1] && tk[i + 1].sh) return false;
    if (x.b === '\u0640' && !x.hamza) return false;
    return true;
  }
  function nextIn(tk, i) { for (let j = i + 1; j < tk.length; j++) if (pronounced(tk, j)) return j; return -1; }

  // ---------- analisa satu ayat ----------
  // words: tatasusunan kalimah (tanpa nombor ayat). Pulangkan [Set hukum] bagi setiap kalimah.
  function analyse(words) {
    const T = words.map(tokens);
    const out = words.map(() => new Set());
    const last = words.length - 1;
    const firstOf = wi => { const tk = T[wi]; if (!tk) return null; return tk[0]; };

    T.forEach((tk, wi) => {
      const add = k => out[wi].add(k);
      const isLast = wi === last;
      tk.forEach((x, i) => {
        // ---- nun mati & tanwin ----
        const nunSak = x.b === 'ن' && !x.vow && !x.sh && !x.silent;
        if (x.iq) { if (!isLast) add('iqlab'); }
        else if (nunSak || x.tan) {
          let nb = null, sameWord = false;
          const j = nextIn(tk, i);
          if (j >= 0) { nb = tk[j]; sameWord = true; }
          else if (!isLast) { nb = firstOf(wi + 1); }
          if (nb && nb.b !== 'ٱ') {
            const c = nb.hamza ? 'ء' : nb.b;
            if (x.iq || c === 'ب') add('iqlab');
            else if (HALQI.includes(c)) add('izhar_h');
            else if ('ينمو'.includes(c)) { if (!sameWord) add('idgham_g'); }
            else if ('لر'.includes(c)) add('idgham_ng');
            else if (IKHFA.includes(c)) add('ikhfa');
          }
        }
        // ---- mim mati ----
        if (x.b === 'م' && !x.vow && !x.sh && !x.silent && !x.maddah) {
          let nb = null; const j = nextIn(tk, i);
          if (j >= 0) nb = tk[j]; else if (!isLast) nb = firstOf(wi + 1);
          if (nb && nb.b !== 'ٱ') {
            if (nb.b === 'ب') add('ikhfa_s'); else if (nb.b === 'م') add('idgham_m'); else add('izhar_s');
          }
        }
        // ---- ghunnah ----
        if ((x.b === 'ن' || x.b === 'م') && x.sh) add('ghunnah');

        // ---- huruf muqatta'at (maddah di atas huruf bukan mad) ----
        if (x.maddah && !x.vow && x.hamza) { add('badal'); return; }   // ءَا / أٓ (hamzah + alif)
        if (x.maddah && !x.vow && !'اويى'.includes(x.b) && !x.small && !x.m.includes(DAGGER)) { add('lazim_h'); return; }

        // ---- kenal pasti huruf mad ----
        const prev = tk[i - 1];
        let madd = false;
        if (x.m.includes(DAGGER)) madd = true;
        else if (x.small) madd = true;
        else if (!x.vow && !x.sh && !x.silent && !x.suk && prev && (
          (x.b === 'ا' && prev.fat && !prev.tan) ||
          (x.b === 'و' && prev.dam) ||
          ((x.b === 'ي' || x.b === 'ى') && prev.kas))) madd = true;
        if (madd) {
          if (x.small && isLast && i === tk.length - 1) return; // silah tidak dibaca ketika waqaf
          const j = nextIn(tk, i);
          const nb = j >= 0 ? tk[j] : null;
          const hamzaBefore = (x.m.includes(DAGGER) ? x.hamza : prev && prev.hamza);
          if (x.maddah) {
            if (nb && nb.hamza) add(i === 0 && 'يه'.includes(x.b) && x.m.includes(DAGGER) ? 'munfasil' : 'muttasil'); // يَٰٓأَيُّهَا، هَٰٓأَنتُمۡ = munfasil hukmi
            else if (nb && nb.sh) add(tk[0].b === 'ء' && tk[0].fat && i === 1 ? 'farqi' : 'lazim_km');
            else if (nb && nb.suk) add('lazim_kk');
            else if (!nb && !isLast && firstOf(wi + 1) && firstOf(wi + 1).hamza) add(x.small ? 'silah_k' : 'munfasil');
            else if (hamzaBefore) add('badal');
            else add('muttasil');
            return;
          }
          if (x.small) { add('silah_s'); return; }
          if (prev && prev.sh && prev.kas && prev.b === 'ي' && x.b === 'ي') { add('tamkin'); return; }
          if (isLast && nb && nextIn(tk, j) < 0 && !nb.tanFath) { add('aridh'); return; }
          if (hamzaBefore) { add('badal'); return; }
          add('asli');
        }
        // ---- mad lin (ketika waqaf) ----
        if (isLast && (x.b === 'و' || x.b === 'ي') && x.suk && prev && prev.fat) {
          const j = nextIn(tk, i); if (j >= 0 && nextIn(tk, j) < 0) add('lin');
        }
        // ---- mad 'iwadh (waqaf pada tanwin baris atas) ----
        if (isLast && x.tanFath && nextIn(tk, i) < 0) add('iwadh');
      });
    });
    return out;
  }
  function primary(set, off) {
    let best = null;
    set.forEach(k => { if (off && off[k]) return; if (!best || R[k].pr < R[best].pr) best = k; });
    return best;
  }

  // ---------- kandungan pelajaran ----------
  const L = {
    izhar_h: { m: 'نْ / tanwin + huruf halqi', h: 'ء ه ع ح غ خ', c: 'Dibaca jelas dari makhraj, tanpa dengung', e: [['مَنْ ءَامَنَ', 2, 62], ['عَذَابٌ أَلِيمٌ', 2, 10]] },
    idgham_g: { m: 'نْ / tanwin + ي ن م و (dua kalimah)', h: 'ي ن م و', c: 'Nun dimasukkan ke huruf selepasnya sambil berdengung. Jika dalam satu kalimah (دُنْيَا، بُنْيَان، قِنْوَان، صِنْوَان) dibaca izhar mutlak', e: [['مَن يَقُولُ', 2, 8], ['خَيْرًا يَرَهُ', 99, 7]] },
    idgham_ng: { m: 'نْ / tanwin + ل ر', h: 'ل ر', c: 'Nun dimasukkan sepenuhnya ke huruf selepasnya, tanpa dengung', e: [['مِن رَّبِّهِمْ', 2, 5], ['هُدًى لِّلْمُتَّقِينَ', 2, 2]] },
    iqlab: { m: 'نْ / tanwin + ب', h: 'ب', c: 'Nun ditukar kepada bunyi mim, dibaca samar sambil berdengung', e: [['مِنۢ بَعْدِ', 2, 27], ['أَنۢبِئْهُم', 2, 33]] },
    ikhfa: { m: 'نْ / tanwin + 15 huruf', h: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك', c: 'Dibaca samar antara izhar dan idgham, sambil berdengung', e: [['يُنفِقُونَ', 2, 3], ['مِن قَبْلِكَ', 2, 4]] },
    ikhfa_s: { m: 'مْ + ب', h: 'ب', c: 'Mim disamarkan di bibir sambil berdengung', e: [['تَرْمِيهِم بِحِجَارَةٍ', 105, 4]] },
    idgham_m: { m: 'مْ + م', h: 'م', c: 'Mim pertama dimasukkan ke mim kedua sambil berdengung', e: [['كَم مِّن فِئَةٍ', 2, 249]] },
    izhar_s: { m: 'مْ + 26 huruf lain', h: 'Semua huruf kecuali ب dan م', c: 'Mim dibaca jelas di bibir; berhati-hati sebelum و dan ف', e: [['عَلَيْهِمْ وَلَا', 1, 7], ['أَمْ لَمْ', 2, 6]] },
    ghunnah: { m: 'نّ atau مّ bersabdu', h: 'نّ مّ', c: 'Wajib berdengung dengan sempurna (ghunnah musyaddadah)', e: [['إِنَّ', 2, 6], ['ثُمَّ', 2, 28]] },
    muttasil: { m: 'Huruf mad + hamzah dalam satu kalimah', h: 'مد + ء', c: 'Wajib dipanjangkan; kekalkan kadar yang sama sepanjang bacaan', e: [['جَآءَ', 110, 1], ['ٱلسَّمَآءِ', 2, 19]] },
    munfasil: { m: 'Huruf mad di hujung kalimah + hamzah di awal kalimah berikutnya', h: 'مد | ء', c: 'Harus dipanjangkan; ikut kadar yang dipilih', e: [['بِمَآ أُنزِلَ', 2, 4], ['إِنَّآ أَعْطَيْنَٰكَ', 108, 1]] },
    silah_k: { m: 'Ha dhamir (هُۥ / هِۦ) + hamzah', h: 'هُۥ + ء', c: 'Ha dhamir dipanjangkan seperti mad munfasil', e: [['مَالَهُۥٓ أَخْلَدَهُۥ', 104, 3]] },
    lazim_km: { m: 'Huruf mad + huruf bersabdu dalam satu kalimah', h: 'مد + ّ', c: 'Wajib 6 harakat', e: [['ٱلضَّآلِّينَ', 1, 7], ['ٱلْحَآقَّةُ', 69, 1]] },
    lazim_kk: { m: 'Huruf mad + sukun asli dalam satu kalimah', h: 'مد + ْ', c: 'Wajib 6 harakat (hanya 2 tempat dalam al-Quran)', e: [['ءَآلْـَٰٔنَ', 10, 51]] },
    lazim_h: { m: "Huruf muqatta'at di pembuka surah", h: 'ن ق ص ع س ل ك م', c: 'Dibaca 6 harakat; muthaqqal jika diidghamkan (الٓمٓ), mukhaffaf jika tidak (قٓ)', e: [['الٓمٓ', 2, 1], ['قٓ', 50, 1]] },
    farqi: { m: 'Hamzah istifham + alif lam bersabdu', h: 'ءَآلْ', c: 'Dipanjangkan 6 harakat untuk membezakan pertanyaan daripada penyataan', e: [['ءَآلذَّكَرَيْنِ', 6, 143], ['ءَآللَّهُ أَذِنَ', 10, 59]] },
    aridh: { m: 'Huruf mad + huruf yang disukunkan kerana waqaf', h: 'مد + سكون', c: 'Dibaca 2, 4 atau 6 harakat ketika berhenti; jika disambung jadi mad asli', e: [['ٱلْعَٰلَمِينَ', 1, 2], ['نَسْتَعِينُ', 1, 5]] },
    lin: { m: 'و / ي mati, sebelumnya baris atas, ketika waqaf', h: 'وْ يْ', c: 'Dibaca lembut 2, 4 atau 6 harakat ketika berhenti', e: [['خَوْفٍ', 106, 4], ['ٱلْبَيْتِ', 106, 3]] },
    badal: { m: 'Hamzah mendahului huruf mad', h: 'ء + مد', c: 'Dipanjangkan 2 harakat seperti mad asli', e: [['ءَامَنُوا', 2, 9], ['أُوتُوا', 2, 101]] },
    iwadh: { m: 'Waqaf pada tanwin baris atas', h: 'ـًا', c: 'Tanwin ditukar kepada alif 2 harakat ketika berhenti', e: [['أَفْوَاجًا', 110, 2]] },
    silah_s: { m: 'Ha dhamir di antara dua huruf berbaris', h: 'هُۥ / هِۦ', c: 'Ha dhamir dipanjangkan 2 harakat', e: [['إِنَّهُۥ كَانَ', 110, 3]] },
    tamkin: { m: 'Ya bersabdu berbaris bawah + ya mati', h: 'يِّـي', c: 'Ya kedua dipanjangkan 2 harakat dengan tetap', e: [['حُيِّيتُم', 4, 86]] },
    asli: { m: 'Huruf mad tanpa hamzah atau sukun selepasnya', h: 'ا و ي', c: 'Dipanjangkan 2 harakat secara semula jadi', e: [['قَالَ', 2, 30], ['يَقُولُ', 2, 8]] },
  };

  const GROUPS_EN = { nun: 'Nun sakinah & tanwin', mim: 'Mim sakinah', ghunnah: 'Wajib al-ghunnah', mad: 'Madd (prolongation)' };
  const HAR_EN = { 'Tiada dengung': 'No nasalisation', 'Dengung 2': 'Nasal 2 counts', '2 harakat': '2 counts', '4 atau 5': '4 or 5', '6': '6', '2, 4 atau 6': '2, 4 or 6', '2': '2' };
  const LE = {
    izhar_h: { m: 'نْ / tanwin + a throat letter', c: 'Pronounced clearly from its articulation point, without nasalisation' },
    idgham_g: { m: 'نْ / tanwin + ي ن م و (across two words)', c: 'The nun merges into the next letter with nasalisation. Within one word (دُنْيَا، بُنْيَان، قِنْوَان، صِنْوَان) it is izhar mutlaq' },
    idgham_ng: { m: 'نْ / tanwin + ل ر', c: 'The nun merges completely into the next letter, without nasalisation' },
    iqlab: { m: 'نْ / tanwin + ب', c: 'The nun turns into a mim sound, hidden, with nasalisation' },
    ikhfa: { m: 'نْ / tanwin + 15 letters', c: 'Pronounced between izhar and idgham (hidden), with nasalisation' },
    ikhfa_s: { m: 'مْ + ب', c: 'The mim is hidden at the lips with nasalisation' },
    idgham_m: { m: 'مْ + م', c: 'The first mim merges into the second with nasalisation' },
    izhar_s: { m: 'مْ + the other 26 letters', h: 'All letters except ب and م', c: 'The mim is pronounced clearly at the lips; take care before و and ف' },
    ghunnah: { m: 'نّ or مّ with shaddah', c: 'Full nasalisation is obligatory (ghunnah musyaddadah)' },
    muttasil: { m: 'Madd letter + hamzah in the same word', c: 'Must be prolonged; keep the same length throughout your recitation' },
    munfasil: { m: 'Madd letter ending a word + hamzah starting the next word', c: 'Permissibly prolonged; keep to the length you choose' },
    silah_k: { m: 'Ha of the pronoun (هُۥ / هِۦ) + hamzah', c: 'The ha is prolonged like madd munfasil' },
    lazim_km: { m: 'Madd letter + a letter with shaddah in the same word', c: 'Obligatory 6 counts' },
    lazim_kk: { m: 'Madd letter + an original sukun in the same word', c: 'Obligatory 6 counts (only 2 places in the Quran)' },
    lazim_h: { m: 'Disjointed letters opening a surah', c: 'Read for 6 counts; muthaqqal when merged (الٓمٓ), mukhaffaf when not (قٓ)' },
    farqi: { m: 'Interrogative hamzah + alif lam with shaddah', c: 'Prolonged 6 counts to distinguish a question from a statement' },
    aridh: { m: 'Madd letter + a letter made silent by stopping', c: 'Read 2, 4 or 6 counts when stopping; becomes madd asli if you continue' },
    lin: { m: 'و / ي with sukun after a fathah, when stopping', c: 'Read softly for 2, 4 or 6 counts when stopping' },
    badal: { m: 'Hamzah before a madd letter', c: 'Prolonged 2 counts like madd asli' },
    iwadh: { m: 'Stopping on a fathatain tanwin', c: 'The tanwin becomes an alif of 2 counts when stopping' },
    silah_s: { m: 'Ha of the pronoun between two voweled letters', c: 'The ha is prolonged 2 counts' },
    tamkin: { m: 'Ya with shaddah and kasrah + a silent ya', c: 'The second ya is prolonged 2 counts, firmly' },
    asli: { m: 'Madd letter with no hamzah or sukun after it', c: 'Naturally prolonged 2 counts' },
  };
  G.TJ = { RULES: R, ORDER: RULES.map(r => r[0]), GROUPS, GROUPS_EN, HAR_EN, LESSON: L, LESSON_EN: LE, analyse, primary };
})(typeof window !== 'undefined' ? window : globalThis);
if (typeof module !== 'undefined') module.exports = globalThis.TJ;
