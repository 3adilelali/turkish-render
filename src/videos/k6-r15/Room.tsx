// YouTube Okulu · ريل-15 «90'lar salonu» · الصالون كله بالكود (بلا صور)
// 10 تفاصيل: تلفزيون بأنبوب، دانتيل، سجادة الغزال عالحيط، صوبا وإبريق، كناري، تلفون بقرص، كولونيا، رزنامة ورق، ريموت بكيس، غطا الكنباية.
// كل شي حي: ضو الشمس بغبار، شاشة بتلمع، بخار، كناري بينطّ، ستارة تول بتتمايل، صفحة الرزنامة بتطير شوي.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import { mix, lerpC } from "../k6-rkit";

const W = 1080, HH = 1920, FLOOR = 1330;

// أماكن التفاصيل العشرة (إحداثيات المشهد): المونتاج بيقرّب عليها وبيدوّرها
export const SPOTS = [
  { k: "tv", x: 540, y: 885, rx: 215, ry: 150, label: "Tüplü televizyon" },
  { k: "dantel", x: 540, y: 752, rx: 175, ry: 48, label: "Üstünde dantel" },
  { k: "hali", x: 540, y: 488, rx: 280, ry: 200, label: "Geyikli duvar halısı" },
  { k: "soba", x: 160, y: 1010, rx: 135, ry: 270, label: "Soba + çaydanlık" },
  { k: "kanarya", x: 905, y: 650, rx: 110, ry: 140, label: "Kanarya" },
  { k: "telefon", x: 925, y: 1040, rx: 110, ry: 70, label: "Çevirmeli telefon" },
  { k: "kolonya", x: 430, y: 1385, rx: 60, ry: 95, label: "Kolonya" },
  { k: "takvim", x: 160, y: 470, rx: 105, ry: 135, label: "Yaprak takvim" },
  { k: "kumanda", x: 655, y: 1428, rx: 95, ry: 60, label: "Poşetteki kumanda" },
  { k: "ortu", x: 215, y: 1735, rx: 230, ry: 175, label: "Koltuk örtüsü" },
];

const Wall: React.FC = () => (
  <g>
    <defs>
      <linearGradient id="r15wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#9fae8e" /><stop offset="0.5" stopColor="#c3cca7" /><stop offset="1" stopColor="#b4bd98" />
      </linearGradient>
      <pattern id="r15pat" width="90" height="110" patternUnits="userSpaceOnUse">
        <g opacity="0.22" fill="#6e7d5a">
          <circle cx="20" cy="22" r="6" /><circle cx="12" cy="16" r="4" /><circle cx="28" cy="16" r="4" /><circle cx="14" cy="29" r="4" /><circle cx="27" cy="29" r="4" />
          <path d="M20 30 Q 24 48 18 62" stroke="#6e7d5a" strokeWidth="2" fill="none" />
          <circle cx="65" cy="78" r="5" /><circle cx="58" cy="73" r="3.5" /><circle cx="72" cy="73" r="3.5" /><circle cx="60" cy="84" r="3.5" /><circle cx="71" cy="84" r="3.5" />
        </g>
        <path d="M0 0 V110" stroke="#fff" strokeOpacity="0.07" strokeWidth="3" />
      </pattern>
      <linearGradient id="r15ceil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8e8676" /><stop offset="1" stopColor="#d8d0bc" /></linearGradient>
      <linearGradient id="r15floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5e3a22" /><stop offset="1" stopColor="#8a5a36" /></linearGradient>
    </defs>
    <rect x={0} y={0} width={W} height={210} fill="url(#r15ceil)" />
    <rect x={0} y={196} width={W} height={18} fill="#efe8d6" />
    <rect x={0} y={214} width={W} height={FLOOR - 214} fill="url(#r15wall)" />
    <rect x={0} y={214} width={W} height={FLOOR - 214} fill="url(#r15pat)" />
    {/* لمبري خشب تحت */}
    <rect x={0} y={1205} width={W} height={FLOOR - 1205} fill="#6b4a33" />
    {Array.from({ length: 14 }).map((_, i) => <rect key={i} x={i * 80} y={1205} width={3} height={FLOOR - 1205} fill="#3d2818" opacity={0.45} />)}
    <rect x={0} y={1198} width={W} height={10} fill="#4a321f" />
    {/* أرض باركيه */}
    <rect x={0} y={FLOOR} width={W} height={HH - FLOOR} fill="url(#r15floor)" />
    {Array.from({ length: 22 }).map((_, i) => (
      <line key={i} x1={540 + (i - 11) * 42} y1={FLOOR} x2={540 + (i - 11) * 130} y2={HH} stroke="#2d1a0c" strokeOpacity={0.35} strokeWidth={2} />
    ))}
    {[1390, 1470, 1570, 1700, 1860].map((y, i) => <line key={i} x1={0} y1={y} x2={W} y2={y} stroke="#2d1a0c" strokeOpacity={0.22} strokeWidth={2} />)}
  </g>
);

// سجادة أرض حمرا (كليم)
const Rug: React.FC = () => (
  <g>
    <path d="M 150 1420 L 930 1420 L 1060 1920 L 20 1920 Z" fill="#8e2a22" />
    <path d="M 185 1440 L 895 1440 L 1000 1900 L 80 1900 Z" fill="none" stroke="#d9a441" strokeWidth={14} />
    <path d="M 225 1470 L 855 1470 L 945 1870 L 135 1870 Z" fill="none" stroke="#1f2d52" strokeWidth={10} />
    {Array.from({ length: 6 }).map((_, i) => {
      const y = 1530 + i * 62, w = mix(250, 330, i / 5);
      return <path key={i} d={`M ${540 - w} ${y} L ${540} ${y - 26} L ${540 + w} ${y} L ${540} ${y + 26} Z`} fill={i % 2 ? "#d9a441" : "#1f2d52"} opacity={0.75} />;
    })}
  </g>
);

// سجادة الحيط: غزال وبحيرة وغروب
const Hali: React.FC<{ m: number }> = ({ m }) => {
  const sway = Math.sin(m * 0.9) * 1.2;
  return (
    <g transform={`rotate(${sway * 0.15} 540 330)`}>
      <rect x={292} y={322} width={496} height={336} fill="#3b2416" />
      <defs>
        <linearGradient id="r15sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3c4f8a" /><stop offset="0.55" stopColor="#e0864a" /><stop offset="1" stopColor="#f3c06a" /></linearGradient>
        <clipPath id="r15hc"><rect x={310} y={340} width={460} height={300} /></clipPath>
      </defs>
      <g clipPath="url(#r15hc)">
        <rect x={310} y={340} width={460} height={300} fill="url(#r15sky)" />
        <circle cx={640} cy={470} r={34} fill="#ffe3a0" />
        <path d="M 310 520 L 380 440 L 430 490 L 500 410 L 580 500 L 650 450 L 770 530 L 770 640 L 310 640 Z" fill="#2c3a62" />
        <path d="M 310 545 L 420 500 L 520 545 L 640 505 L 770 560 L 770 640 L 310 640 Z" fill="#1f4a46" />
        <rect x={310} y={575} width={460} height={65} fill="#3f6f8e" />
        <path d="M 310 590 Q 540 585 770 595" stroke="#f3c06a" strokeWidth={3} opacity={0.6} fill="none" />
        {[330, 352, 745, 760].map((x, i) => <path key={i} d={`M ${x} 600 L ${x + 12} 520 L ${x + 24} 600 Z`} fill="#13302a" />)}
        {/* غزال (أب وأم) */}
        <g fill="#5a2d14" transform="translate(470 560)">
          <path d="M0 0 Q 30 -8 58 0 L 62 4 L 64 30 L 58 30 L 56 10 L 14 10 L 10 30 L 4 30 L 2 8 Z" />
          <path d="M 56 2 L 64 -24 L 74 -26 L 76 -18 L 66 -14 L 62 2 Z" />
          <path d="M 68 -26 L 62 -46 M 66 -38 L 56 -44 M 72 -26 L 80 -48 M 76 -38 L 88 -42" stroke="#5a2d14" strokeWidth={3} fill="none" />
        </g>
        <g fill="#6b3a1c" transform="translate(560 572) scale(0.8)">
          <path d="M0 0 Q 30 -8 58 0 L 62 4 L 64 30 L 58 30 L 56 10 L 14 10 L 10 30 L 4 30 L 2 8 Z" />
          <path d="M 56 2 L 64 -20 L 74 -22 L 76 -14 L 66 -10 L 62 2 Z" />
        </g>
      </g>
      <rect x={310} y={340} width={460} height={300} fill="none" stroke="#c9963c" strokeWidth={6} />
      {/* شراشيب */}
      {Array.from({ length: 31 }).map((_, i) => <line key={i} x1={300 + i * 16} y1={658} x2={300 + i * 16 + Math.sin(m * 1.3 + i) * 1.5} y2={684} stroke="#d8c39a" strokeWidth={4} />)}
      <line x1={292} y1={318} x2={788} y2={318} stroke="#5b3b22" strokeWidth={8} />
    </g>
  );
};

// رزنامة ورق (صفحة بتتحرّك)
const Takvim: React.FC<{ m: number }> = ({ m }) => {
  const curl = 8 + Math.sin(m * 1.6) * 6;
  return (
    <g>
      <line x1={160} y1={336} x2={160} y2={352} stroke="#333" strokeWidth={3} />
      <rect x={82} y={350} width={156} height={92} fill="#b3262b" rx={4} />
      <path d="M 120 420 Q 160 365 200 420 Z" fill="#f2d28a" /><rect x={150} y={372} width={6} height={36} fill="#f2d28a" /><rect x={115} y={418} width={90} height={8} fill="#f2d28a" />
      <rect x={92} y={442} width={136} height={150} fill="#fbf7ec" />
      <text x={160} y={470} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={18} fill="#333">ARALIK 1996</text>
      <text x={160} y={552} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={84} fill="#c4252a">2</text>
      <text x={160} y={580} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={16} fill="#333">PAZARTESİ</text>
      <path d={`M 228 ${592 - curl * 2} L 228 592 L ${228 - curl * 2} 592 Z`} fill="#ddd6c4" />
    </g>
  );
};

// صوبا خضرا مع بوري وإبريق شاي (طابقين) وبخار
const Soba: React.FC<{ m: number }> = ({ m }) => {
  const fire = 0.75 + 0.25 * Math.sin(m * 9) * Math.sin(m * 3.7);
  const steam = Array.from({ length: 7 }).map((_, i) => {
    const ph = ((m * 0.5 + i / 7) % 1);
    const x = 205 + Math.sin(ph * 6 + i) * 18 + ph * 30, y = 770 - ph * 260;
    return <circle key={i} cx={x} cy={y} r={10 + ph * 34} fill="#fff" opacity={0.28 * Math.sin(ph * Math.PI)} />;
  });
  return (
    <g>
      {/* البوري */}
      <rect x={196} y={500} width={34} height={400} fill="#2b2b2b" />
      <rect x={196} y={500} width={8} height={400} fill="#555" />
      <path d="M 196 500 Q 196 470 230 470 L 260 470 L 260 504 L 230 504 Z" fill="#2b2b2b" />
      <circle cx={264} cy={487} r={22} fill="#1a1a1a" stroke="#666" strokeWidth={4} />
      {/* الجسم */}
      <rect x={70} y={900} width={180} height={340} rx={16} fill="#2f4a3c" />
      <rect x={70} y={900} width={40} height={340} rx={10} fill="#4d6c5a" opacity={0.6} />
      <rect x={62} y={884} width={196} height={22} rx={6} fill="#c9c9c9" />
      {[960, 1200].map((y) => <rect key={y} x={66} y={y} width={188} height={12} fill="#b8b8b8" />)}
      <rect x={110} y={1040} width={100} height={90} rx={10} fill="#1a1a1a" />
      <rect x={120} y={1050} width={80} height={70} rx={8} fill="#ff7a1f" opacity={fire} />
      <rect x={130} y={1070} width={60} height={40} rx={8} fill="#ffd15a" opacity={fire * 0.8} />
      <circle cx={160} cy={1085} r={140} fill="#ff8a2a" opacity={0.10 * fire} style={{ filter: "blur(30px)" }} />
      {[[84, 1240], [220, 1240]].map(([x, y]) => <rect key={x} x={x} y={y} width={20} height={40} fill="#222" />)}
      {/* إبريق الشاي: تحت كبير وفوق صغير */}
      <ellipse cx={150} cy={872} rx={66} ry={14} fill="#888" />
      <path d="M 92 870 Q 90 810 120 800 L 180 800 Q 210 810 208 870 Z" fill="#cfd3d6" />
      <path d="M 100 860 Q 98 816 122 808 L 140 808 Q 120 820 118 860 Z" fill="#fff" opacity={0.5} />
      <path d="M 206 840 Q 240 830 250 806" stroke="#cfd3d6" strokeWidth={12} fill="none" strokeLinecap="round" />
      <ellipse cx={150} cy={800} rx={44} ry={9} fill="#9aa0a4" />
      <path d="M 118 798 Q 116 760 134 754 L 166 754 Q 184 760 182 798 Z" fill="#d8dcdf" />
      <path d="M 180 780 Q 200 772 204 758" stroke="#d8dcdf" strokeWidth={8} fill="none" strokeLinecap="round" />
      <circle cx={150} cy={748} r={8} fill="#333" />
      <path d="M 125 760 Q 150 720 175 760" stroke="#333" strokeWidth={5} fill="none" />
      <g style={{ filter: "blur(6px)" }}>{steam}</g>
    </g>
  );
};

// تلفزيون بأنبوب + أنتين + دانتيل + كلب بورسلان، فوق خزانة
const TV: React.FC<{ m: number }> = ({ m }) => {
  const fl = 0.85 + 0.15 * Math.sin(m * 13) * Math.sin(m * 5.3);
  const band = (m * 120) % 190;
  return (
    <g>
      {/* خزانة */}
      <rect x={320} y={1000} width={440} height={190} fill="#5b3a22" />
      <rect x={320} y={1000} width={440} height={14} fill="#7a5233" />
      <rect x={340} y={1030} width={190} height={140} fill="#4b2f1a" stroke="#2f1d10" strokeWidth={4} />
      <rect x={550} y={1030} width={190} height={140} fill="#4b2f1a" stroke="#2f1d10" strokeWidth={4} />
      <circle cx={515} cy={1100} r={7} fill="#d8b46a" /><circle cx={565} cy={1100} r={7} fill="#d8b46a" />
      <rect x={330} y={1190} width={20} height={30} fill="#2f1d10" /><rect x={730} y={1190} width={20} height={30} fill="#2f1d10" />
      {/* أنتين */}
      <line x1={540} y1={740} x2={460} y2={600} stroke="#aaa" strokeWidth={5} />
      <line x1={540} y1={740} x2={630} y2={590} stroke="#aaa" strokeWidth={5} />
      <circle cx={460} cy={600} r={6} fill="#ccc" /><circle cx={630} cy={590} r={6} fill="#ccc" />
      <ellipse cx={540} cy={742} rx={36} ry={12} fill="#222" />
      {/* الجسم */}
      <rect x={365} y={758} width={350} height={244} rx={26} fill="#3a3734" />
      <rect x={365} y={758} width={350} height={30} rx={20} fill="#4a4743" />
      <rect x={385} y={780} width={260} height={200} rx={34} fill="#111" />
      <rect x={398} y={792} width={234} height={176} rx={40} fill={lerpC("#2c4f7a", "#5d86b4", fl)} />
      <rect x={398} y={792 + band * 0.9} width={234} height={14} fill="#fff" opacity={0.08} />
      {/* رسوم كرتون قديم عالشاشة: شمس وتلة */}
      <circle cx={470} cy={850} r={22} fill="#ffd86b" opacity={0.85} />
      <path d={`M 398 940 Q 470 ${905 + Math.sin(m * 2) * 4} 540 935 Q 590 915 632 930 L 632 968 L 398 968 Z`} fill="#5fae5a" opacity={0.85} />
      <rect x={398} y={792} width={234} height={176} rx={40} fill="url(#r15scan)" opacity={0.35} />
      <path d="M 410 805 Q 470 795 520 800" stroke="#fff" strokeWidth={8} opacity={0.18} fill="none" strokeLinecap="round" />
      <rect x={656} y={790} width={44} height={110} rx={6} fill="#2a2826" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={662} y={796 + i * 16} width={32} height={6} fill="#1a1918" />)}
      <circle cx={678} cy={930} r={9} fill="#777" /><circle cx={678} cy={960} r={9} fill="#777" />
      <circle cx={655} cy={985} r={4} fill="#ff3b30" opacity={0.9} />
      {/* ضو الشاشة عالخزانة */}
      <ellipse cx={515} cy={1020} rx={240} ry={40} fill="#7fb0ff" opacity={0.18 * fl} style={{ filter: "blur(22px)" }} />
      {/* دانتيل أبيض فوق التلفزيون، طرفه نازل قدّام */}
      <path d="M 380 752 L 700 752 L 700 766 Q 690 790 676 766 Q 662 790 648 766 Q 634 790 620 766 Q 606 790 592 766 Q 578 790 564 766 Q 550 792 536 766 Q 522 790 508 766 Q 494 790 480 766 Q 466 790 452 766 Q 438 790 424 766 Q 410 790 396 766 Q 386 784 380 766 Z" fill="#f7f3e9" />
      {Array.from({ length: 23 }).map((_, i) => <circle key={i} cx={388 + i * 14} cy={759} r={2.6} fill="#cfc6b0" />)}
      {/* كلب بورسلان */}
      <g transform="translate(600 700)">
        <ellipse cx={0} cy={44} rx={30} ry={10} fill="#e9e4da" />
        <path d="M -24 44 Q -26 10 -6 4 L 10 4 Q 26 10 24 44 Z" fill="#f4f1ea" />
        <circle cx={2} cy={-8} r={18} fill="#f4f1ea" />
        <ellipse cx={-14} cy={-6} rx={7} ry={14} fill="#8b5a33" />
        <ellipse cx={18} cy={-6} rx={7} ry={14} fill="#8b5a33" />
        <circle cx={-3} cy={-10} r={2.6} fill="#222" /><circle cx={8} cy={-10} r={2.6} fill="#222" />
        <ellipse cx={3} cy={-1} rx={4} ry={3} fill="#222" />
        <path d="M -10 20 Q 0 26 10 20" stroke="#c9a04a" strokeWidth={4} fill="none" />
      </g>
    </g>
  );
};

// شباك بتول بيتمايل، وستارة مخمل، وقفص كناري
const Window: React.FC<{ m: number }> = ({ m }) => {
  const sw = Math.sin(m * 0.8);
  return (
    <g>
      <rect x={800} y={290} width={250} height={620} fill="#f4efe2" />
      <defs><linearGradient id="r15out" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b6d4ea" /><stop offset="0.7" stopColor="#f7e2b2" /><stop offset="1" stopColor="#e8c68c" /></linearGradient></defs>
      <rect x={815} y={305} width={220} height={590} fill="url(#r15out)" />
      {/* بيوت بعيدة برّا */}
      <path d="M 815 760 L 860 760 L 860 700 L 900 700 L 900 740 L 950 740 L 950 690 L 1000 690 L 1000 730 L 1035 730 L 1035 895 L 815 895 Z" fill="#c9a983" opacity={0.7} />
      <path d="M 960 690 L 975 650 L 990 690 Z" fill="#c9a983" opacity={0.7} />
      <rect x={920} y={305} width={12} height={590} fill="#f4efe2" /><rect x={815} y={590} width={220} height={12} fill="#f4efe2" />
      {/* تول */}
      <path d={`M 805 300 L 1045 300 L ${1045 + sw * 6} 905 Q ${990 + sw * 8} 890 ${935 + sw * 10} 905 Q ${880 + sw * 8} 890 ${820 + sw * 6} 905 Z`} fill="#fff" opacity={0.42} />
      {Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M ${815 + i * 27} 300 Q ${822 + i * 27 + sw * 6} 600 ${815 + i * 27 + sw * 9} 905`} stroke="#fff" strokeOpacity={0.5} strokeWidth={5} fill="none" />)}
      <rect x={790} y={282} width={290} height={16} rx={8} fill="#a07a3a" />
      {/* ستارة مخمل */}
      <path d={`M 1010 290 L 1080 290 L 1080 1200 L ${1020 + sw * 3} 1200 Q 1035 900 ${1012 + sw * 4} 600 Z`} fill="#7a1f2a" />
      <path d="M 1030 290 Q 1045 700 1040 1200" stroke="#5a1420" strokeWidth={10} fill="none" />
      <rect x={795} y={905} width={262} height={22} fill="#e8e0cc" />
    </g>
  );
};

const Kafes: React.FC<{ m: number }> = ({ m }) => {
  const hop = Math.max(0, Math.sin(m * 4.2)) ** 6;
  const sway = Math.sin(m * 1.1) * 1.2;
  const head = Math.sin(m * 2.7) * 6;
  return (
    <g transform={`rotate(${sway} 905 200)`}>
      <line x1={905} y1={200} x2={905} y2={505} stroke="#999" strokeWidth={3} />
      <circle cx={905} cy={512} r={9} fill="none" stroke="#c9a04a" strokeWidth={4} />
      <path d="M 830 580 Q 905 500 980 580 Z" fill="#c9a04a" opacity={0.2} />
      {Array.from({ length: 11 }).map((_, i) => {
        const x = 830 + i * 15;
        const top = 580 - Math.sin((i / 10) * Math.PI) * 60;
        return <path key={i} d={`M ${x} 770 L ${x} 580 Q ${x} ${top} 905 ${521}`} stroke="#d6b45c" strokeWidth={2.6} fill="none" />;
      })}
      <path d="M 830 580 Q 905 500 980 580" stroke="#d6b45c" strokeWidth={4} fill="none" />
      <rect x={824} y={765} width={162} height={20} rx={4} fill="#8a5a2a" />
      <line x1={845} y1={700} x2={965} y2={700} stroke="#7a4a1a" strokeWidth={5} />
      <rect x={940} y={735} width={28} height={30} fill="#9ec7e0" opacity={0.7} />
      {/* الكناري */}
      <g transform={`translate(890 ${680 - hop * 30})`}>
        <path d="M -26 8 L -44 22 L -24 16 Z" fill="#d9a400" />
        <ellipse cx={0} cy={4} rx={26} ry={18} fill="#ffd21f" />
        <path d="M -16 2 Q 0 -6 16 4 Q 0 12 -16 2 Z" fill="#e6b400" />
        <circle cx={20 + head * 0.3} cy={-12} r={13} fill="#ffda2e" />
        <circle cx={25 + head * 0.3} cy={-15} r={2.6} fill="#111" />
        <path d={`M ${32 + head * 0.3} -12 L ${42 + head * 0.3} -9 L ${32 + head * 0.3} -6 Z`} fill="#f08a1a" />
        <line x1={-4} y1={20} x2={-6} y2={30} stroke="#c87a3a" strokeWidth={2} /><line x1={6} y1={20} x2={6} y2={30} stroke="#c87a3a" strokeWidth={2} />
      </g>
    </g>
  );
};

// طاولة صغيرة بالزاوية، دانتيل مدوّر، وتلفون بقرص
const Telefon: React.FC = () => (
  <g>
    <ellipse cx={925} cy={1085} rx={110} ry={24} fill="#5b3a22" />
    <rect x={905} y={1090} width={40} height={210} fill="#4b2f1a" />
    <ellipse cx={925} cy={1300} rx={70} ry={12} fill="#3a2414" />
    <ellipse cx={925} cy={1082} rx={92} ry={18} fill="#f7f3e9" />
    {Array.from({ length: 20 }).map((_, i) => { const a = (i / 20) * Math.PI * 2; return <circle key={i} cx={925 + Math.cos(a) * 92} cy={1082 + Math.sin(a) * 18} r={4} fill="#f7f3e9" />; })}
    <path d="M 865 1078 L 875 1030 Q 925 1016 975 1030 L 985 1078 Z" fill="#c23a2c" />
    <path d="M 875 1030 Q 925 1016 975 1030 L 972 1040 Q 925 1028 878 1040 Z" fill="#e05a48" />
    <circle cx={925} cy={1056} r={20} fill="#f2e6d0" />
    {Array.from({ length: 10 }).map((_, i) => { const a = -Math.PI * 0.9 + (i / 10) * Math.PI * 1.6; return <circle key={i} cx={925 + Math.cos(a) * 14} cy={1056 + Math.sin(a) * 14} r={3} fill="#8a2a20" />; })}
    <path d="M 860 1020 Q 860 998 880 998 L 970 998 Q 990 998 990 1020 L 976 1022 Q 970 1010 958 1010 L 892 1010 Q 880 1010 874 1022 Z" fill="#a82e22" />
    <path d="M 985 1060 Q 1020 1080 1000 1110 Q 985 1130 1010 1150" stroke="#222" strokeWidth={3} fill="none" />
  </g>
);

// طاولة قدّام: كولونيا، صحن سكاكر، وريموت بكيس نايلون
const Sehpa: React.FC<{ m: number }> = ({ m }) => (
  <g>
    <path d="M 290 1395 L 800 1395 L 850 1475 L 240 1475 Z" fill="#6b4226" />
    <path d="M 240 1475 L 850 1475 L 850 1495 L 240 1495 Z" fill="#4b2c18" />
    <rect x={262} y={1495} width={22} height={90} fill="#3a2212" /><rect x={806} y={1495} width={22} height={90} fill="#3a2212" />
    <path d="M 300 1400 L 790 1400 L 830 1468 L 260 1468 Z" fill="#fff" opacity={0.08} />
    {/* كولونيا ليمون */}
    <g transform="translate(430 1300)">
      <rect x={-26} y={20} width={52} height={130} rx={8} fill="#f3e48a" opacity={0.9} />
      <rect x={-26} y={20} width={52} height={130} rx={8} fill="none" stroke="#fff" strokeOpacity={0.6} strokeWidth={3} />
      <rect x={-10} y={0} width={20} height={22} fill="#e9e2c8" /><rect x={-13} y={-14} width={26} height={16} rx={4} fill="#3a7a3a" />
      <rect x={-24} y={62} width={48} height={52} fill="#fdfbf2" />
      <circle cx={0} cy={80} r={10} fill="#f0c419" /><path d="M -4 72 Q 2 64 10 68" stroke="#3a7a3a" strokeWidth={3} fill="none" />
      <text x={0} y={106} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={10} fill="#2a5a2a">LİMON</text>
      <rect x={-20} y={28} width={8} height={110} rx={4} fill="#fff" opacity={0.35} />
    </g>
    {/* صحن سكاكر كريستال */}
    <path d="M 500 1390 Q 545 1430 590 1390 Z" fill="#cfe3ee" opacity={0.75} />
    <ellipse cx={545} cy={1390} rx={46} ry={9} fill="#e8f3f8" opacity={0.9} />
    {[[528, 1383, "#d33"], [548, 1380, "#e9b10e"], [566, 1385, "#2a8a4a"], [540, 1389, "#7a3ab0"]].map(([x, y, c], i) => <ellipse key={i} cx={x as number} cy={y as number} rx={9} ry={6} fill={c as string} />)}
    {/* ريموت جوّا كيس نايلون */}
    <g transform="translate(655 1428) rotate(-14)">
      <rect x={-34} y={-62} width={68} height={124} rx={14} fill="#1c1c1c" />
      <rect x={-22} y={-50} width={14} height={8} rx={3} fill="#c33" />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-22 + (i % 3) * 16} y={-30 + Math.floor(i / 3) * 16} width={11} height={9} rx={3} fill="#5a5a5a" />)}
      <path d={`M -48 -76 L 48 -72 L 52 74 L -50 78 Z`} fill="#e8f0f6" opacity={0.2} />
      <path d="M -40 -60 Q -10 -40 -30 10 M 30 -50 Q 10 0 36 50 M -38 40 Q 0 50 20 68" stroke="#fff" strokeOpacity={0.55 + 0.2 * Math.sin(m * 1.4)} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M -48 -76 L 48 -72 L 52 74 L -50 78 Z" fill="none" stroke="#fff" strokeOpacity={0.5} strokeWidth={3} />
    </g>
  </g>
);

// طرف كنباية قدّام، عليه غطا مطرّز بشراشيب (التفصيل العاشر)
const Koltuk: React.FC<{ m: number }> = ({ m }) => (
  <g>
    <path d="M -40 1600 Q 60 1530 300 1560 Q 420 1580 440 1660 L 450 1920 L -40 1920 Z" fill="#6a3b2a" />
    <path d="M -40 1600 Q 60 1530 300 1560 Q 420 1580 440 1660 Q 300 1630 120 1650 Q 20 1660 -40 1690 Z" fill="#7e4a35" />
    {/* الغطا */}
    <path d={`M -40 1585 Q 80 1520 300 1548 Q 430 1570 450 1650 L 470 1860 Q 300 ${1880 + Math.sin(m) * 3} 120 1870 L -40 1880 Z`} fill="#f2ead8" />
    <path d="M -40 1585 Q 80 1520 300 1548 Q 430 1570 450 1650" stroke="#d8cdb2" strokeWidth={6} fill="none" />
    {[[90, 1640], [250, 1660], [380, 1720], [150, 1780], [320, 1810]].map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y})`}>
        {Array.from({ length: 6 }).map((_, j) => { const a = (j / 6) * Math.PI * 2; return <ellipse key={j} cx={Math.cos(a) * 14} cy={Math.sin(a) * 14} rx={9} ry={6} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * 14} ${Math.sin(a) * 14})`} fill={i % 2 ? "#c8455a" : "#4a76b8"} opacity={0.8} />; })}
        <circle r={6} fill="#e8b33a" />
      </g>
    ))}
    {Array.from({ length: 30 }).map((_, i) => { const x = -30 + i * 17; const y = mix(1880, 1860, i / 30); return <line key={i} x1={x} y1={y} x2={x + Math.sin(m * 1.5 + i) * 2} y2={y + 30} stroke="#e6dcc4" strokeWidth={4} />; })}
  </g>
);

// ضو الشمس من الشباك مع غبار
const Beam: React.FC<{ m: number }> = ({ m }) => {
  const dust = Array.from({ length: 46 }).map((_, i) => {
    const r1 = random(`d${i}`), r2 = random(`e${i}`), r3 = random(`f${i}`);
    const u = (r1 + m * 0.012 * (0.5 + r3)) % 1;
    const x = mix(930, 330, u) + Math.sin(m * 0.7 + i) * 20 + (r2 - 0.5) * 220;
    const y = mix(560, 1600, u) + Math.cos(m * 0.5 + i * 2) * 14;
    return <circle key={i} cx={x} cy={y} r={1.5 + r3 * 2.5} fill="#fff6d8" opacity={0.35 + 0.4 * Math.sin(m * 2 + i) ** 2} />;
  });
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs><linearGradient id="r15beam" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe6a8" stopOpacity="0.55" /><stop offset="1" stopColor="#ffd38a" stopOpacity="0" /></linearGradient></defs>
      <path d="M 815 320 L 1035 330 L 760 1900 L 180 1900 Z" fill="url(#r15beam)" opacity={0.5} style={{ filter: "blur(18px)" }} />
      {dust}
    </g>
  );
};

// ثريا صغيرة بالسقف
const Avize: React.FC<{ m: number }> = ({ m }) => (
  <g transform={`rotate(${Math.sin(m * 0.7) * 1.5} 540 0)`}>
    <line x1={540} y1={0} x2={540} y2={120} stroke="#8a6a2a" strokeWidth={4} />
    <path d="M 470 130 Q 540 200 610 130 Z" fill="#f3e6c4" opacity={0.92} />
    <ellipse cx={540} cy={130} rx={70} ry={12} fill="#d8b46a" />
    {[500, 540, 580].map((x) => <circle key={x} cx={x} cy={150} r={7} fill="#e08a7a" opacity={0.7} />)}
  </g>
);

export const Room: React.FC<{ t: number }> = ({ t }) => {
  const m = t;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <svg width={W} height={HH} viewBox={`0 0 ${W} ${HH}`} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id="r15oil" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="4" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
          </filter>
          <linearGradient id="r15scan" x1="0" y1="0" x2="0" y2="1" spreadMethod="repeat" gradientTransform="scale(1 0.02)">
            <stop offset="0" stopColor="#000" /><stop offset="0.5" stopColor="#000" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g filter="url(#r15oil)">
          <Wall />
          <Avize m={m} />
          <Hali m={m} />
          <Takvim m={m} />
          <Window m={m} />
          <Kafes m={m} />
          <Soba m={m} />
          <Rug />
          <TV m={m} />
          <Telefon />
          <Sehpa m={m} />
          <Koltuk m={m} />
        </g>
        <Beam m={m} />
        {/* دفا عام */}
        <rect width={W} height={HH} fill="#ffb060" opacity={0.07} style={{ mixBlendMode: "soft-light" }} />
      </svg>
    </AbsoluteFill>
  );
};
