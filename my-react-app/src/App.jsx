import { useState, useEffect, useCallback, useMemo, useRef } from "react";

/* ═══════════════════════════════════════════════════════════
   GLOBAL STYLES (injected once)
═══════════════════════════════════════════════════════════ */
const GLOBAL_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,400;1,700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Bebas+Neue&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{--ease:cubic-bezier(.4,0,.2,1);--bounce:cubic-bezier(.34,1.56,.64,1);--flip:cubic-bezier(.77,0,.18,1)}

@keyframes flipPageNext{
  0%{transform:perspective(1200px) rotateX(0deg) translateY(0);opacity:1;filter:brightness(1)}
  40%{transform:perspective(1200px) rotateX(-22deg) translateY(-20px);opacity:.7;filter:brightness(.7)}
  100%{transform:perspective(1200px) rotateX(0deg) translateY(0);opacity:1;filter:brightness(1)}
}
@keyframes flipPagePrev{
  0%{transform:perspective(1200px) rotateX(0deg) translateY(0);opacity:1;filter:brightness(1)}
  40%{transform:perspective(1200px) rotateX(22deg) translateY(20px);opacity:.7;filter:brightness(.7)}
  100%{transform:perspective(1200px) rotateX(0deg) translateY(0);opacity:1;filter:brightness(1)}
}
.flip-next{animation:flipPageNext .55s var(--flip) both;transform-origin:top center}
.flip-prev{animation:flipPagePrev .55s var(--flip) both;transform-origin:bottom center}

@keyframes floatY{0%,100%{transform:translateY(0) rotate(0deg)}33%{transform:translateY(-14px) rotate(2deg)}66%{transform:translateY(-6px) rotate(-2deg)}}
@keyframes floatX{0%,100%{transform:translateX(0)}50%{transform:translateX(10px)}}
@keyframes pulse{0%,100%{opacity:.6;transform:scale(1)}50%{opacity:1;transform:scale(1.08)}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes spinSlow{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes twinkle{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.3)}}
@keyframes drift{0%{transform:translate(0,0) rotate(0deg)}25%{transform:translate(12px,-8px) rotate(5deg)}50%{transform:translate(6px,-16px) rotate(-3deg)}75%{transform:translate(-6px,-10px) rotate(4deg)}100%{transform:translate(0,0) rotate(0deg)}}
@keyframes wave{0%,100%{transform:scaleX(1) scaleY(1)}50%{transform:scaleX(1.06) scaleY(.94)}}
@keyframes flicker{0%,100%{opacity:.9;filter:brightness(1)}25%{opacity:.7;filter:brightness(.8)}50%{opacity:1;filter:brightness(1.2)}75%{opacity:.8;filter:brightness(.9)}}
@keyframes bloom{0%{transform:scale(.8) rotate(-5deg);opacity:.5}100%{transform:scale(1) rotate(0deg);opacity:1}}
@keyframes snowFall{0%{transform:translateY(-20px) rotate(0deg);opacity:1}100%{transform:translateY(260px) translateX(20px) rotate(360deg);opacity:0}}
@keyframes colorBlob{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%;transform:scale(1) rotate(0deg)}33%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%;transform:scale(1.05) rotate(3deg)}66%{border-radius:50% 60% 30% 60%/30% 40% 60% 50%;transform:scale(.95) rotate(-3deg)}}
@keyframes lampGlow{0%,100%{filter:drop-shadow(0 0 6px #ffb347) drop-shadow(0 0 14px #ff8c00)}50%{filter:drop-shadow(0 0 14px #ffd700) drop-shadow(0 0 28px #ffb347)}}
@keyframes firework{0%{transform:scale(0);opacity:1}70%{transform:scale(1);opacity:.9}100%{transform:scale(1.1);opacity:0}}
@keyframes slideInLeft{from{opacity:0;transform:translateX(-60px)}to{opacity:1;transform:translateX(0)}}
@keyframes slideInRight{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
@keyframes shimmer{0%{background-position:200% center}100%{background-position:-200% center}}
@keyframes kiteFloat{0%,100%{transform:translate(0,0) rotate(-8deg)}33%{transform:translate(12px,-18px) rotate(4deg)}66%{transform:translate(-6px,-10px) rotate(-12deg)}}
@keyframes leafFall{0%{transform:translate(0,0) rotate(0deg);opacity:1}100%{transform:translate(30px,240px) rotate(280deg);opacity:0}}
@keyframes heartBeat{0%,100%{transform:scale(1)}14%{transform:scale(1.15)}28%{transform:scale(1)}42%{transform:scale(1.1)}70%{transform:scale(1)}}
@keyframes holiSplat{0%{transform:scale(0) rotate(0deg);opacity:1}60%{transform:scale(1.1) rotate(10deg);opacity:.85}100%{transform:scale(1) rotate(8deg);opacity:.7}}

.grad-text{background-clip:text;-webkit-background-clip:text;color:transparent}

.day-hoverable{transition:all .15s ease;cursor:pointer}
.day-hoverable:hover{background:rgba(255,255,255,.12)!important;transform:scale(1.06)}

@keyframes noteSlide{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
.note-card-anim{animation:noteSlide .25s ease both}

@keyframes modalUp{from{opacity:0;transform:translateY(50px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
@keyframes overlayFade{from{opacity:0}to{opacity:1}}

::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-track{background:transparent}
::-webkit-scrollbar-thumb{background:rgba(0,0,0,.15);border-radius:2px}
`;

/* ═══════════════════════════════════════════════════════════
   MONTH THEMES
═══════════════════════════════════════════════════════════ */
const MONTHS = [
  {
    idx:0, name:"JANUARY", short:"JAN", year:2025,
    emojis:["❄️","🎆","🌟","🎊"], season:"Winter ❄️",
    tagline:"New Beginnings & Frozen Clarity",
    quote:"Every morning is a fresh canvas — paint it with intention.",
    author:"— Sunrise Wisdom",
    heroGrad:"linear-gradient(145deg,#020b18 0%,#041830 15%,#0a2d55 35%,#0d4070 55%,#1a6090 70%,#2e8fc0 85%,#60c8f5 100%)",
    chevronAccent:"#0ea5e9", chevronDark:"#0284c7",
    panelBg:"linear-gradient(180deg,#f0f9ff 0%,#e0f2fe 100%)",
    accent:"#0ea5e9", accentDark:"#0284c7", accentLight:"#e0f2fe",
    textOnAccent:"#fff",
    particleType:"snowflakes",
    weather:{icon:"❄️",temp:"8–18°C",feel:"Cold & Foggy",hum:"85%"},
  },
  {
    idx:1, name:"FEBRUARY", short:"FEB", year:2025,
    emojis:["❤️","🌹","💕","🥰"], season:"Late Winter 💐",
    tagline:"Love Blooms in the Cold",
    quote:"The best thing to hold onto in life is each other.",
    author:"— Audrey Hepburn",
    heroGrad:"linear-gradient(145deg,#1a0020 0%,#3b0040 15%,#6b0060 30%,#9d0060 45%,#c91a70 60%,#e8507a 75%,#f9a8c8 90%,#fce7f3 100%)",
    chevronAccent:"#ec4899", chevronDark:"#be185d",
    panelBg:"linear-gradient(180deg,#fff0f6 0%,#fce7f3 100%)",
    accent:"#ec4899", accentDark:"#be185d", accentLight:"#fce7f3",
    textOnAccent:"#fff",
    particleType:"hearts",
    weather:{icon:"🌤️",temp:"12–26°C",feel:"Cool & Clear",hum:"70%"},
  },
  {
    idx:2, name:"MARCH", short:"MAR", year:2025,
    emojis:["🌸","🎨","🍃","🌼"], season:"Spring 🌸",
    tagline:"Colors of Holi Paint the World",
    quote:"In the spring every seed becomes possible. So does every dream.",
    author:"— Floral Proverb",
    heroGrad:"linear-gradient(145deg,#011a08 0%,#022d10 15%,#04491c 30%,#067030 45%,#1a9e50 60%,#38c070 72%,#7de8a8 85%,#c6f6da 100%)",
    chevronAccent:"#22c55e", chevronDark:"#16a34a",
    panelBg:"linear-gradient(180deg,#f0fdf4 0%,#dcfce7 100%)",
    accent:"#22c55e", accentDark:"#16a34a", accentLight:"#dcfce7",
    textOnAccent:"#fff",
    particleType:"colorBlobs",
    weather:{icon:"🌤️",temp:"18–33°C",feel:"Warm & Windy",hum:"45%"},
  },
  {
    idx:3, name:"APRIL", short:"APR", year:2025,
    emojis:["🌧️","🌈","☔","🌼"], season:"Spring 🌈",
    tagline:"Showers Bring Flowers & Rainbows",
    quote:"Every storm runs out of rain. After every night comes dawn.",
    author:"— Gary Allan",
    heroGrad:"linear-gradient(145deg,#010e20 0%,#021c3a 15%,#042f60 30%,#06458a 45%,#0d70b4 60%,#2a98d8 75%,#7fd4f8 88%,#daf3ff 100%)",
    chevronAccent:"#38bdf8", chevronDark:"#0284c7",
    panelBg:"linear-gradient(180deg,#f0f9ff 0%,#e0f2fe 100%)",
    accent:"#38bdf8", accentDark:"#0284c7", accentLight:"#e0f2fe",
    textOnAccent:"#fff",
    particleType:"raindrops",
    weather:{icon:"🌦️",temp:"25–38°C",feel:"Hot & Humid",hum:"55%"},
  },
  {
    idx:4, name:"MAY", short:"MAY", year:2025,
    emojis:["🌞","🌺","🦋","🌻"], season:"Summer ☀️",
    tagline:"Golden Warmth, Vibrant Bloom",
    quote:"Keep your face toward the sunshine — shadows fall behind.",
    author:"— Walt Whitman",
    heroGrad:"linear-gradient(145deg,#1a0700 0%,#3a1200 15%,#6b2200 30%,#a03800 45%,#d45a00 58%,#f97316 70%,#fba758 83%,#fde8c8 100%)",
    chevronAccent:"#f97316", chevronDark:"#c2410c",
    panelBg:"linear-gradient(180deg,#fff7ed 0%,#ffedd5 100%)",
    accent:"#f97316", accentDark:"#c2410c", accentLight:"#ffedd5",
    textOnAccent:"#fff",
    particleType:"sunrays",
    weather:{icon:"☀️",temp:"28–43°C",feel:"Very Hot & Dry",hum:"30%"},
  },
  {
    idx:5, name:"JUNE", short:"JUN", year:2025,
    emojis:["🌊","🏖️","🌧️","🌴"], season:"Monsoon 🌧️",
    tagline:"Monsoon Arrives, Oceans Beckon",
    quote:"Clouds add color to the sky. Challenges add depth to the soul.",
    author:"— Tagore",
    heroGrad:"linear-gradient(145deg,#000d14 0%,#001c2c 15%,#00304a 30%,#004e70 45%,#007298 60%,#0094c0 72%,#22c4e8 83%,#a7f0fc 100%)",
    chevronAccent:"#06b6d4", chevronDark:"#0891b2",
    panelBg:"linear-gradient(180deg,#ecfeff 0%,#cffafe 100%)",
    accent:"#06b6d4", accentDark:"#0891b2", accentLight:"#cffafe",
    textOnAccent:"#fff",
    particleType:"waves",
    weather:{icon:"🌧️",temp:"27–36°C",feel:"Hot & Rainy",hum:"80%"},
  },
  {
    idx:6, name:"JULY", short:"JUL", year:2025,
    emojis:["🎆","🇮🇳","🪁","🌧️"], season:"Monsoon 🇮🇳",
    tagline:"Independence Spirit Soars High",
    quote:"Freedom is not given — it is taken with courage & love.",
    author:"— Netaji Subhas Chandra Bose",
    heroGrad:"linear-gradient(145deg,#120400 0%,#2a0a00 15%,#501800 30%,#7d2e00 45%,#a84a00 58%,#d06d00 70%,#f08f00 80%,#ffd060 90%,#fff5c8 100%)",
    chevronAccent:"#f59e0b", chevronDark:"#d97706",
    panelBg:"linear-gradient(180deg,#fffbeb 0%,#fef3c7 100%)",
    accent:"#f59e0b", accentDark:"#d97706", accentLight:"#fef3c7",
    textOnAccent:"#fff",
    particleType:"tricolor",
    weather:{icon:"⛈️",temp:"27–34°C",feel:"Rainy & Humid",hum:"88%"},
  },
  {
    idx:7, name:"AUGUST", short:"AUG", year:2025,
    emojis:["🇮🇳","🪁","🎊","🌧️"], season:"Monsoon 🎊",
    tagline:"Patriotic Pride & Festival Winds",
    quote:"The nation lives in the hearts of its people.",
    author:"— Mahatma Gandhi",
    heroGrad:"linear-gradient(145deg,#001a08 0%,#002f10 15%,#00501c 30%,#00782c 45%,#00a040 57%,#00cc58 70%,#4de888 82%,#c6fbdc 100%)",
    chevronAccent:"#10b981", chevronDark:"#059669",
    panelBg:"linear-gradient(180deg,#f0fdf4 0%,#d1fae5 100%)",
    accent:"#10b981", accentDark:"#059669", accentLight:"#d1fae5",
    textOnAccent:"#fff",
    particleType:"kite",
    weather:{icon:"🌧️",temp:"26–34°C",feel:"Rainy & Warm",hum:"85%"},
  },
  {
    idx:8, name:"SEPTEMBER", short:"SEP", year:2025,
    emojis:["🍁","📚","🐘","🌅"], season:"Early Autumn 🍁",
    tagline:"Autumn Begins, Wisdom Grows",
    quote:"Autumn is a second spring when every leaf is a flower.",
    author:"— Albert Camus",
    heroGrad:"linear-gradient(145deg,#120600 0%,#241000 15%,#401c00 30%,#643200 45%,#8c4c00 58%,#b86800 70%,#e08a20 80%,#f5bb60 90%,#fde8b0 100%)",
    chevronAccent:"#f59e0b", chevronDark:"#b45309",
    panelBg:"linear-gradient(180deg,#fffbeb 0%,#fef3c7 100%)",
    accent:"#f59e0b", accentDark:"#b45309", accentLight:"#fef3c7",
    textOnAccent:"#fff",
    particleType:"leaves",
    weather:{icon:"⛅",temp:"24–35°C",feel:"Pleasant",hum:"68%"},
  },
  {
    idx:9, name:"OCTOBER", short:"OCT", year:2025,
    emojis:["🎃","🍂","🪔","🏹"], season:"Autumn 🎊",
    tagline:"Diwali Lights the Darkest Night",
    quote:"Life is either a daring adventure or nothing at all.",
    author:"— Helen Keller",
    heroGrad:"linear-gradient(145deg,#0e0000 0%,#200400 15%,#401000 30%,#681e00 45%,#942e00 58%,#c24200 70%,#e86020 80%,#f8a060 90%,#ffe0c0 100%)",
    chevronAccent:"#f97316", chevronDark:"#c2410c",
    panelBg:"linear-gradient(180deg,#fff7ed 0%,#fed7aa 100%)",
    accent:"#f97316", accentDark:"#c2410c", accentLight:"#fff7ed",
    textOnAccent:"#fff",
    particleType:"diyas",
    weather:{icon:"🌤️",temp:"18–32°C",feel:"Cool & Clear",hum:"55%"},
  },
  {
    idx:10, name:"NOVEMBER", short:"NOV", year:2025,
    emojis:["🪔","✨","🎆","💫"], season:"Late Autumn 🪔",
    tagline:"Festival of Lights & Gratitude",
    quote:"One small candle can light a thousand more. Be that candle.",
    author:"— Diwali Spirit",
    heroGrad:"linear-gradient(145deg,#100800 0%,#221400 15%,#3e2400 30%,#603800 45%,#8a5400 58%,#b47000 70%,#dea030 80%,#f5cc70 90%,#fff0c0 100%)",
    chevronAccent:"#eab308", chevronDark:"#a16207",
    panelBg:"linear-gradient(180deg,#fefce8 0%,#fef9c3 100%)",
    accent:"#eab308", accentDark:"#a16207", accentLight:"#fef9c3",
    textOnAccent:"#fff",
    particleType:"diyas",
    weather:{icon:"🌤️",temp:"12–26°C",feel:"Cool & Crisp",hum:"50%"},
  },
  {
    idx:11, name:"DECEMBER", short:"DEC", year:2025,
    emojis:["🎄","❄️","🎁","🌟"], season:"Winter ❄️",
    tagline:"Holiday Magic & Year's Farewell",
    quote:"End the year with gratitude, begin the new one with courage.",
    author:"— Year's Wisdom",
    heroGrad:"linear-gradient(145deg,#001a0e 0%,#002e18 15%,#004f28 30%,#007840 52%,#00a058 65%,#10c870 76%,#50e898 86%,#b0fad8 100%)",
    chevronAccent:"#10b981", chevronDark:"#059669",
    panelBg:"linear-gradient(180deg,#f0fdf4 0%,#d1fae5 100%)",
    accent:"#10b981", accentDark:"#059669", accentLight:"#d1fae5",
    textOnAccent:"#fff",
    particleType:"snowflakes",
    weather:{icon:"❄️",temp:"8–21°C",feel:"Cold & Festive",hum:"75%"},
  },
];

/* ═══════════════════════════════════════════════════════════
   FESTIVALS & HOLIDAYS
═══════════════════════════════════════════════════════════ */
const FESTIVALS = [
  {m:0,d:13,name:"Lohri",emoji:"🔥",type:"festival"},
  {m:0,d:14,name:"Makar Sankranti / Pongal",emoji:"🪁",type:"festival"},
  {m:0,d:26,name:"Republic Day",emoji:"🇮🇳",type:"holiday"},
  {m:1,d:14,name:"Valentine's Day",emoji:"❤️",type:"occasion"},
  {m:1,d:19,name:"Shivaji Maharaj Jayanti",emoji:"⚔️",type:"holiday"},
  {m:2,d:8,name:"International Women's Day",emoji:"👩",type:"occasion"},
  {m:2,d:14,name:"Holi – Festival of Colors",emoji:"🎨",type:"festival"},
  {m:2,d:30,name:"Ugadi / Gudi Padwa",emoji:"🎊",type:"festival"},
  {m:3,d:6,name:"Ram Navami",emoji:"🙏",type:"festival"},
  {m:3,d:13,name:"Baisakhi",emoji:"🌾",type:"festival"},
  {m:3,d:14,name:"Ambedkar Jayanti",emoji:"🎖️",type:"holiday"},
  {m:3,d:18,name:"Good Friday",emoji:"✝️",type:"occasion"},
  {m:4,d:1,name:"International Labour Day",emoji:"✊",type:"holiday"},
  {m:4,d:12,name:"Buddha Purnima",emoji:"☸️",type:"festival"},
  {m:5,d:5,name:"World Environment Day",emoji:"🌍",type:"occasion"},
  {m:5,d:21,name:"International Yoga Day",emoji:"🧘",type:"occasion"},
  {m:6,d:10,name:"Guru Purnima",emoji:"🙏",type:"festival"},
  {m:6,d:26,name:"Kargil Vijay Diwas",emoji:"🏅",type:"holiday"},
  {m:7,d:9,name:"Raksha Bandhan",emoji:"🪢",type:"festival"},
  {m:7,d:15,name:"Independence Day",emoji:"🇮🇳",type:"holiday"},
  {m:7,d:16,name:"Janmashtami",emoji:"🪈",type:"festival"},
  {m:7,d:26,name:"Onam",emoji:"🌺",type:"festival"},
  {m:8,d:5,name:"Teachers' Day",emoji:"📚",type:"holiday"},
  {m:8,d:27,name:"Ganesh Chaturthi",emoji:"🐘",type:"festival"},
  {m:9,d:2,name:"Gandhi Jayanti",emoji:"🕊️",type:"holiday"},
  {m:9,d:12,name:"Dussehra / Vijayadashami",emoji:"🏹",type:"festival"},
  {m:9,d:20,name:"Diwali 🪔",emoji:"🪔",type:"festival"},
  {m:9,d:31,name:"Halloween",emoji:"🎃",type:"occasion"},
  {m:10,d:1,name:"Bhai Dooj",emoji:"👫",type:"festival"},
  {m:10,d:5,name:"Guru Nanak Jayanti",emoji:"🙏",type:"festival"},
  {m:10,d:14,name:"Children's Day",emoji:"🧒",type:"holiday"},
  {m:11,d:25,name:"Christmas",emoji:"🎄",type:"festival"},
  {m:11,d:31,name:"New Year's Eve",emoji:"🎆",type:"occasion"},
];

const MOODS = [
  {e:"😄",l:"Great",c:"#22c55e"},{e:"😊",l:"Good",c:"#84cc16"},
  {e:"😐",l:"Okay",c:"#eab308"},{e:"😕",l:"Low",c:"#f97316"},
  {e:"😢",l:"Sad",c:"#3b82f6"},{e:"😤",l:"Stressed",c:"#ef4444"},
  {e:"🥳",l:"Excited",c:"#a855f7"},
];
const EV_COLORS = {holiday:"#ef4444",festival:"#f59e0b",personal:"#3b82f6",reminder:"#22c55e",alarm:"#a78bfa"};
const SMART = {
  festival:["Set a reminder for this festival 🎊","Buy gifts for loved ones 🎁","Plan a family gathering 👨‍👩‍👧","Prepare a special meal 🍛"],
  holiday:["Plan a day trip 🗺️","Watch a patriotic movie 🎬","Rest and recharge ☕","Read about today's history 📖"],
  default:["Morning meditation 🧘","Plan your day ✅","Drink 8 glasses of water 💧","Express gratitude 🙏"],
};
const QUOTES = [
  "Every morning is a fresh canvas — paint it with intention.",
  "The secret of getting ahead is simply getting started.",
  "Small steps every day lead to big destinations.",
  "Dream big. Start small. Act now — always.",
  "Gratitude turns what we have into more than enough.",
  "Today is the only day you can truly change. Make it count.",
];

/* ═══════════════════════════════════════════════════════════
   UTILS
═══════════════════════════════════════════════════════════ */
const TODAY = (() => { const d = new Date(); d.setHours(0,0,0,0); return d; })();
const fmtKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
const dim = (y,m) => new Date(y,m+1,0).getDate();
const fd1 = (y,m) => new Date(y,m,1).getDay();
const sameDay = (a,b) => a&&b&&fmtKey(a)===fmtKey(b);
const fmtShort = (d) => d?d.toLocaleDateString("en-IN",{day:"numeric",month:"short"}):"";

function usePersist(key, def) {
  const [val,set] = useState(() => {
    try { const s=localStorage.getItem(key); return s?JSON.parse(s):def; } catch { return def; }
  });
  const sv = useCallback((v) => {
    const nv = typeof v==="function"?v(val):v;
    set(nv);
    try { localStorage.setItem(key,JSON.stringify(nv)); } catch {}
  },[val,key]);
  return [val,sv];
}

/* ═══════════════════════════════════════════════════════════
   PARTICLE SYSTEMS
═══════════════════════════════════════════════════════════ */
function Snowflakes({color="#60c8f5"}) {
  const flakes = useMemo(() => Array.from({length:22},(_,i)=>({
    left:`${4+i*4.5}%`, size:10+Math.random()*18,
    dur:`${5+Math.random()*8}s`, delay:`${-Math.random()*12}s`,
    opacity:0.3+Math.random()*0.6,
  })),[]);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {flakes.map((f,i)=>(
        <div key={i} style={{position:"absolute",top:"-20px",left:f.left,fontSize:f.size,opacity:f.opacity,animation:`snowFall ${f.dur} linear ${f.delay} infinite`,color}}>❄</div>
      ))}
    </div>
  );
}

function Hearts({color="#ec4899"}) {
  const items = useMemo(()=>Array.from({length:14},(_,i)=>({
    left:`${6+i*7}%`,top:`${10+Math.random()*60}%`,
    size:14+Math.random()*22,delay:`${Math.random()*3}s`,
    dur:`${2+Math.random()*2}s`,opacity:0.2+Math.random()*0.5,
  })),[]);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {items.map((h,i)=>(
        <div key={i} style={{position:"absolute",left:h.left,top:h.top,fontSize:h.size,opacity:h.opacity,animation:`heartBeat ${h.dur} ease-in-out ${h.delay} infinite`,color}}>❤️</div>
      ))}
    </div>
  );
}

function ColorBlobs() {
  const cols = ["#ff6b6b","#ffd93d","#6bcb77","#4d96ff","#ff6bd6","#fb923c","#a78bfa","#22d3ee"];
  const blobs = useMemo(()=>Array.from({length:10},(_,i)=>({
    left:`${5+i*10}%`,top:`${15+Math.random()*55}%`,
    size:30+Math.random()*60,color:cols[i%cols.length],
    delay:`${Math.random()*2}s`,dur:`${3+Math.random()*3}s`,
  })),[]);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {blobs.map((b,i)=>(
        <div key={i} style={{position:"absolute",left:b.left,top:b.top,width:b.size,height:b.size,background:b.color,opacity:0.25,animation:`colorBlob ${b.dur} ease-in-out ${b.delay} infinite`,borderRadius:"60% 40% 30% 70% / 60% 30% 70% 40%"}}/>
      ))}
    </div>
  );
}

function Raindrops({color="#38bdf8"}) {
  const drops = useMemo(()=>Array.from({length:24},(_,i)=>({
    left:`${2+i*4.2}%`,dur:`${0.6+Math.random()*.8}s`,delay:`${-Math.random()*2}s`,
    size:1+Math.random(),len:12+Math.random()*14,opacity:0.35+Math.random()*0.4,
  })),[]);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {drops.map((d,i)=>(
        <div key={i} style={{position:"absolute",left:d.left,top:"-20px",width:d.size,height:d.len,background:color,borderRadius:d.size,opacity:d.opacity,animation:`snowFall ${d.dur} linear ${d.delay} infinite`}}/>
      ))}
    </div>
  );
}

function SunRays({color="#f97316"}) {
  const rays = Array.from({length:12},(_,i)=>i*(360/12));
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:2,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <div style={{position:"relative",width:200,height:200,animation:"spinSlow 20s linear infinite",opacity:0.12}}>
        <svg viewBox="0 0 200 200" width="200" height="200">
          {rays.map((r,i)=>{
            const rad=r*Math.PI/180;
            return <line key={i} x1={100+Math.cos(rad)*30} y1={100+Math.sin(rad)*30} x2={100+Math.cos(rad)*98} y2={100+Math.sin(rad)*98} stroke={color} strokeWidth={i%2===0?3:1.5} strokeLinecap="round"/>;
          })}
          <circle cx="100" cy="100" r="28" fill={color}/>
        </svg>
      </div>
    </div>
  );
}

function WaveParticles({color="#06b6d4"}) {
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {[0,1,2,3].map(i=>(
        <div key={i} style={{position:"absolute",bottom:`${10+i*16}%`,left:0,right:0,height:40,opacity:0.15+i*0.05}}>
          <svg viewBox="0 0 800 40" preserveAspectRatio="none" style={{width:"100%",height:"100%",animation:`floatX ${3+i*0.8}s ease-in-out ${i*0.4}s infinite alternate`}}>
            <path d={`M0,20 Q100,${i%2===0?5:35} 200,20 Q300,${i%2===0?35:5} 400,20 Q500,${i%2===0?5:35} 600,20 Q700,${i%2===0?35:5} 800,20 L800,40 L0,40 Z`} fill={color}/>
          </svg>
        </div>
      ))}
    </div>
  );
}

function TricolorParticles() {
  const cols = ["#ff9933","#ffffff","#138808"];
  const items = useMemo(()=>Array.from({length:18},(_,i)=>({
    left:`${4+i*5.5}%`,top:`${10+Math.random()*70}%`,
    size:8+Math.random()*12,color:cols[i%3],
    delay:`${Math.random()*4}s`,dur:`${3+Math.random()*3}s`,
  })),[]);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {items.map((p,i)=>(
        <div key={i} style={{position:"absolute",left:p.left,top:p.top,width:p.size,height:p.size,borderRadius:"50%",background:p.color,opacity:0.5,animation:`floatY ${p.dur} ease-in-out ${p.delay} infinite`}}/>
      ))}
    </div>
  );
}

function KiteParticle({color="#10b981"}) {
  return (
    <div style={{position:"absolute",top:"15%",right:"12%",pointerEvents:"none",zIndex:4,animation:"kiteFloat 4s ease-in-out infinite"}}>
      <svg viewBox="0 0 60 80" width="60" height="80" opacity="0.7">
        <polygon points="30,4 54,32 30,54 6,32" fill={color} stroke="rgba(255,255,255,.3)" strokeWidth="1.5"/>
        <line x1="30" y1="4" x2="30" y2="54" stroke="rgba(255,255,255,.3)" strokeWidth="1"/>
        <line x1="6" y1="32" x2="54" y2="32" stroke="rgba(255,255,255,.3)" strokeWidth="1"/>
        <path d="M30 54 Q36 62 32 70 Q28 76 30 80" stroke="rgba(255,255,255,.4)" strokeWidth="1.5" fill="none"/>
        {[62,66,70,74].map((y,i)=><ellipse key={i} cx={30+(i%2===0?4:-4)} cy={y} rx="3" ry="2" fill={color} opacity="0.5"/>)}
      </svg>
    </div>
  );
}

function LeafParticles() {
  const leaves = useMemo(()=>Array.from({length:12},(_,i)=>({
    left:`${5+i*8}%`,size:12+Math.random()*16,
    dur:`${5+Math.random()*6}s`,delay:`${-Math.random()*8}s`,
  })),[]);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {leaves.map((l,i)=>(
        <div key={i} style={{position:"absolute",top:"-20px",left:l.left,fontSize:l.size,animation:`leafFall ${l.dur} linear ${l.delay} infinite`}}>
          {["🍁","🍂","🍃"][i%3]}
        </div>
      ))}
    </div>
  );
}

function DiyaParticles({color="#eab308"}) {
  const lamps = useMemo(()=>Array.from({length:8},(_,i)=>({
    left:`${6+i*12.5}%`,bottom:`${12+Math.random()*25}%`,
    size:20+Math.random()*14,delay:`${i*0.3}s`,
  })),[]);
  const sparks = useMemo(()=>Array.from({length:20},(_,i)=>({
    left:`${Math.random()*100}%`,top:`${Math.random()*80}%`,
    size:6+Math.random()*8,delay:`${Math.random()*3}s`,dur:`${1.5+Math.random()*2}s`,
  })),[]);
  return (
    <div style={{position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3}}>
      {sparks.map((s,i)=>(
        <div key={`s${i}`} style={{position:"absolute",left:s.left,top:s.top,fontSize:s.size,animation:`twinkle ${s.dur} ease-in-out ${s.delay} infinite`,opacity:0.5}}>✨</div>
      ))}
      {lamps.map((l,i)=>(
        <div key={`l${i}`} style={{position:"absolute",left:l.left,bottom:l.bottom,fontSize:l.size,animation:`lampGlow 2s ease-in-out ${l.delay} infinite`,animationFillMode:"both"}}>🪔</div>
      ))}
    </div>
  );
}

const PARTICLE_MAP = {
  snowflakes: Snowflakes,
  hearts: Hearts,
  colorBlobs: ColorBlobs,
  raindrops: Raindrops,
  sunrays: SunRays,
  waves: WaveParticles,
  tricolor: TricolorParticles,
  kite: KiteParticle,
  leaves: LeafParticles,
  diyas: DiyaParticles,
};

/* ═══════════════════════════════════════════════════════════
   SVG ILLUSTRATIONS
═══════════════════════════════════════════════════════════ */
function MonthIllustration({idx, color}) {
  const s = {position:"absolute",inset:0,width:"100%",height:"100%"};
  const illustrations = [
    // 0 - January
    <svg key={0} viewBox="0 0 300 260" style={s} fill="none" opacity="0.22">
      {[0,60,120,180,240,300].map(r=>(
        <g key={r} transform={`rotate(${r} 150 130)`}>
          <line x1="150" y1="30" x2="150" y2="230" stroke={color} strokeWidth="2.5"/>
          <line x1="116" y1="88" x2="150" y2="122" stroke={color} strokeWidth="1.8"/>
          <line x1="184" y1="88" x2="150" y2="122" stroke={color} strokeWidth="1.8"/>
        </g>
      ))}
      <circle cx="150" cy="130" r="16" fill={color}/>
    </svg>,
    // 1 - February
    <svg key={1} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      <path d="M150 210 C80 162 24 118 24 76 C24 50 42 34 66 34 C88 34 108 46 150 72 C192 46 212 34 234 34 C258 34 276 50 276 76 C276 118 220 162 150 210Z" stroke={color} strokeWidth="3" fill={color} fillOpacity="0.15"/>
    </svg>,
    // 2 - March
    <svg key={2} viewBox="0 0 300 260" style={s} fill="none" opacity="0.18">
      {["#ff6b6b","#ffd93d","#6bcb77","#4d96ff","#ff6bd6","#fb923c"].map((col,i)=>{
        const a=(i/6)*Math.PI*2;
        return <ellipse key={i} cx={150+Math.cos(a)*90} cy={130+Math.sin(a)*90} rx="44" ry="30" fill={col} transform={`rotate(${i*60} ${150+Math.cos(a)*90} ${130+Math.sin(a)*90})`}/>;
      })}
      <circle cx="150" cy="130" r="32" fill={color}/>
    </svg>,
    // 3 - April
    <svg key={3} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      <ellipse cx="150" cy="80" rx="80" ry="48" fill={color} opacity="0.4"/>
      <ellipse cx="110" cy="90" rx="52" ry="36" fill={color} opacity="0.35"/>
      <ellipse cx="190" cy="88" rx="48" ry="32" fill={color} opacity="0.35"/>
      {Array.from({length:18},(_,i)=>({x:60+i*12,y:130})).map((d,i)=>(
        <line key={i} x1={d.x} y1={d.y} x2={d.x-6} y2={d.y+30} stroke={color} strokeWidth="2" strokeLinecap="round" opacity="0.6"/>
      ))}
    </svg>,
    // 4 - May
    <svg key={4} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      {Array.from({length:16},(_,i)=>{const a=(i/16)*Math.PI*2;return(
        <ellipse key={i} cx={150+Math.cos(a)*70} cy={130+Math.sin(a)*70} rx="16" ry="30" fill={color} opacity="0.7" transform={`rotate(${i*(360/16)} ${150+Math.cos(a)*70} ${130+Math.sin(a)*70})`}/>
      );})}
      <circle cx="150" cy="130" r="48" fill={color} opacity="0.35"/>
      <circle cx="150" cy="130" r="12" fill="white" opacity="0.4"/>
    </svg>,
    // 5 - June
    <svg key={5} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      <circle cx="240" cy="60" r="40" fill={color} opacity="0.18" stroke={color} strokeWidth="2"/>
      {[{y:130,a:12},{y:154,a:10},{y:178,a:8},{y:202,a:6}].map((w,i)=>(
        <path key={i} d={`M20,${w.y} Q80,${w.y-w.a} 140,${w.y} Q200,${w.y+w.a} 260,${w.y} Q290,${w.y-w.a/2} 300,${w.y}`} stroke={color} strokeWidth={2-i*0.3} opacity={0.7-i*0.1} fill="none"/>
      ))}
    </svg>,
    // 6 - July
    <svg key={6} viewBox="0 0 300 260" style={s} fill="none" opacity="0.22">
      {[{cx:150,cy:90,col:"#ffd93d",r:18},{cx:80,cy:140,col:"#ff9933",r:12},{cx:220,cy:130,col:"#138808",r:14}].map((b,bi)=>(
        Array.from({length:12},(_,i)=>{const a=(i/12)*Math.PI*2;return(
          <line key={`${bi}-${i}`} x1={b.cx} y1={b.cy} x2={b.cx+Math.cos(a)*b.r*4.5} y2={b.cy+Math.sin(a)*b.r*4.5} stroke={b.col} strokeWidth="1.8" strokeLinecap="round" opacity="0.9"/>
        );})
      ))}
    </svg>,
    // 7 - August
    <svg key={7} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      <polygon points="150,20 230,110 150,180 70,110" fill={color} stroke="rgba(255,255,255,.2)" strokeWidth="2"/>
      <line x1="150" y1="20" x2="150" y2="180" stroke="rgba(255,255,255,.25)" strokeWidth="1.5"/>
      <line x1="70" y1="110" x2="230" y2="110" stroke="rgba(255,255,255,.25)" strokeWidth="1.5"/>
    </svg>,
    // 8 - September
    <svg key={8} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      {[[50,100,88,220],[100,88,138,220],[150,96,188,220],[200,104,238,220]].map(([x1,y1,x2,y2],i)=>(
        <rect key={i} x={x1} y={y1} width={x2-x1} height={y2-y1} rx="3" fill={color} opacity={0.1+i*0.06} stroke={color} strokeWidth="1.5"/>
      ))}
    </svg>,
    // 9 - October
    <svg key={9} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      {[[150,110],[90,148],[210,148],[120,186],[180,186]].map(([cx,cy],i)=>[
        <ellipse key={`b${i}`} cx={cx} cy={cy+26} rx="22" ry="9" fill={color} opacity="0.2" stroke={color} strokeWidth="1"/>,
        <path key={`f${i}`} d={`M${cx} ${cy+28} Q${cx+6} ${cy+16} ${cx} ${cy+6} Q${cx-6} ${cy+16} ${cx} ${cy+28}`} fill={color} opacity="0.55"/>,
      ])}
    </svg>,
    // 10 - November
    <svg key={10} viewBox="0 0 300 260" style={s} fill="none" opacity="0.22">
      {Array.from({length:8},(_,i)=>{const a=(i/8)*Math.PI*2;const cx=150+Math.cos(a)*75,cy=130+Math.sin(a)*65;return[
        <ellipse key={`d${i}`} cx={cx} cy={cy+14} rx="14" ry="5" fill="#eab308" opacity="0.2" stroke="#eab308" strokeWidth="1"/>,
        <path key={`f${i}`} d={`M${cx} ${cy+15} Q${cx+4} ${cy+8} ${cx} ${cy+2} Q${cx-4} ${cy+8} ${cx} ${cy+15}`} fill="#fbbf24" opacity="0.65"/>,
      ];})}
    </svg>,
    // 11 - December
    <svg key={11} viewBox="0 0 300 260" style={s} fill="none" opacity="0.2">
      <polygon points="150,18 192,74 178,74 210,120 190,120 218,166 82,166 110,120 90,120 122,74 108,74" fill={color} stroke="rgba(255,255,255,.15)" strokeWidth="1.5" strokeLinejoin="round"/>
      <circle cx="150" cy="18" r="9" fill="#ffd700" opacity="0.9"/>
      <rect x="132" y="166" width="36" height="24" rx="3" fill={color} opacity="0.3" stroke={color} strokeWidth="1"/>
      {[[130,56],[168,64],[126,94],[176,100],[138,130],[162,128]].map(([x,y],i)=>(
        <circle key={i} cx={x} cy={y} r="5" fill={["#ff6b6b","#ffd93d","#6bcb77","#4d96ff","#ff6bd6","#fb923c"][i]} opacity="0.8"/>
      ))}
    </svg>,
  ];
  return illustrations[idx] || null;
}

/* ═══════════════════════════════════════════════════════════
   SPIRAL BINDING
═══════════════════════════════════════════════════════════ */
function SpiralBinding() {
  return (
    <div style={{position:"absolute",top:-22,left:0,right:0,display:"flex",justifyContent:"center",alignItems:"center",zIndex:30,pointerEvents:"none"}}>
      <div style={{position:"absolute",top:10,left:"2%",right:"2%",height:4,background:"linear-gradient(90deg,#666,#ccc 30%,#999 50%,#ccc 70%,#666)",borderRadius:2,zIndex:1}}/>
      {Array.from({length:24},(_,i)=>(
        <div key={i} style={{width:19,height:30,margin:"0 3px",borderRadius:"50%",border:"3px solid",borderColor:i%2===0?"#aaa":"#ccc",background:`radial-gradient(circle at 38% 36%,#eee,${i%2===0?"#888":"#aaa"})`,position:"relative",zIndex:2,boxShadow:"0 2px 6px rgba(0,0,0,.28), inset 0 1px 2px rgba(255,255,255,.4)",flexShrink:0}}/>
      ))}
      <div style={{position:"absolute",top:-14,left:"50%",transform:"translateX(-50%)",width:22,height:42,border:"3px solid #aaa",borderBottom:"none",borderRadius:"50% 50% 0 0",background:"linear-gradient(135deg,#ccc,#888)",zIndex:10,boxShadow:"2px 0 6px rgba(0,0,0,.2)"}}/>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   HERO SECTION
═══════════════════════════════════════════════════════════ */
function HeroSection({month, monthData}) {
  const ParticleComp = PARTICLE_MAP[monthData.particleType];
  const particleColor = monthData.accent;
  return (
    <div style={{position:"relative",width:"100%",height:"100%",overflow:"hidden"}}>
      <div style={{position:"absolute",inset:0,background:monthData.heroGrad}}/>
      <div style={{position:"absolute",inset:0,background:`radial-gradient(ellipse at 30% 40%, ${monthData.accent}25 0%, transparent 65%)`,animation:"pulse 4s ease-in-out infinite"}}/>
      <div style={{position:"absolute",inset:0,animation:"floatY 6s ease-in-out infinite"}}>
        <MonthIllustration idx={month} color={monthData.accent}/>
      </div>
      {ParticleComp && <ParticleComp color={particleColor}/>}
      <div style={{position:"absolute",inset:0,background:"linear-gradient(to bottom,transparent 40%,rgba(0,0,0,.35) 100%)"}}/>
      <div style={{position:"absolute",top:16,right:18,background:"rgba(0,0,0,.38)",backdropFilter:"blur(12px)",borderRadius:12,padding:"8px 14px",display:"flex",alignItems:"center",gap:8,border:"1px solid rgba(255,255,255,.15)",animation:"fadeUp .6s ease .2s both"}}>
        <span style={{fontSize:22}}>{monthData.weather.icon}</span>
        <div>
          <div style={{fontSize:12,fontWeight:700,color:"#fff",lineHeight:1}}>{monthData.weather.temp}</div>
          <div style={{fontSize:10,color:"rgba(255,255,255,.6)",marginTop:2}}>{monthData.weather.feel}</div>
        </div>
        <div style={{marginLeft:4,textAlign:"right"}}>
          <div style={{fontSize:10,color:"rgba(255,255,255,.45)"}}>💧 {monthData.weather.hum}</div>
        </div>
      </div>
      <div style={{position:"absolute",top:16,left:18,background:"rgba(0,0,0,.3)",backdropFilter:"blur(10px)",borderRadius:12,padding:"7px 12px",border:"1px solid rgba(255,255,255,.12)",animation:"fadeUp .6s ease .1s both"}}>
        <div style={{fontSize:10,fontWeight:700,letterSpacing:2,color:monthData.accent,textTransform:"uppercase"}}>{monthData.season}</div>
        <div style={{fontSize:15,marginTop:2,letterSpacing:3}}>{monthData.emojis.join("")}</div>
      </div>
      <div style={{position:"absolute",bottom:14,left:18,animation:"fadeUp .6s ease .3s both"}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontStyle:"italic",fontSize:13,color:"rgba(255,255,255,.7)",letterSpacing:.3}}>{monthData.tagline}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   CHEVRON SEPARATOR
═══════════════════════════════════════════════════════════ */
function ChevronSeparator({monthData, year}) {
  return (
    <div style={{position:"relative",width:"100%",height:86,marginTop:-2}}>
      <svg viewBox="0 0 800 86" preserveAspectRatio="none" style={{position:"absolute",inset:0,width:"100%",height:"100%"}}>
        <defs>
          <linearGradient id={`chevG${monthData.idx}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={monthData.chevronDark}/>
            <stop offset="100%" stopColor={monthData.chevronAccent}/>
          </linearGradient>
        </defs>
        <polygon points="0,0 330,0 440,86 0,86" fill="white"/>
        <polygon points="290,0 800,0 800,86 400,86" fill={`url(#chevG${monthData.idx})`}/>
        <polygon points="290,0 440,86 400,86 256,0" fill={monthData.chevronDark} opacity="0.5"/>
        <line x1="290" y1="0" x2="440" y2="86" stroke="rgba(255,255,255,.25)" strokeWidth="2"/>
      </svg>
      <div style={{position:"absolute",right:26,top:"50%",transform:"translateY(-50%)",textAlign:"right",color:"#fff",animation:"slideInRight .5s ease both"}}>
        <div style={{fontSize:20,fontWeight:300,letterSpacing:6,lineHeight:1,opacity:.85,fontFamily:"'Plus Jakarta Sans',sans-serif"}}>{year}</div>
        <div style={{fontSize:30,fontWeight:800,lineHeight:1,marginTop:3,fontFamily:"'Bebas Neue',sans-serif",letterSpacing:5,textShadow:"0 2px 12px rgba(0,0,0,.25)"}}>{monthData.name}</div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   CALENDAR GRID
═══════════════════════════════════════════════════════════ */
function CalendarGrid({month,year,monthData,events,reminders,notes,moods,onDayClick,rStart,rEnd,hoverDay,setHoverDay}) {
  const cells = useMemo(()=>{
    const firstDay = fd1(year,month);
    const monFirst = (firstDay+6)%7;
    const total = dim(year,month);
    const pm = month===0?11:month-1, py = month===0?year-1:year;
    const nm = month===11?0:month+1, ny = month===11?year+1:year;
    const pd = dim(py,pm);
    const arr=[];
    for(let i=0;i<monFirst;i++) arr.push({date:new Date(py,pm,pd-monFirst+i+1),other:true});
    for(let i=1;i<=total;i++) arr.push({date:new Date(year,month,i),other:false});
    let nx=1; while(arr.length<42) arr.push({date:new Date(ny,nm,nx++),other:true});
    return arr;
  },[year,month]);

  const [rs,re] = rStart&&rEnd?(rStart<=rEnd?[rStart,rEnd]:[rEnd,rStart]):[rStart,null];
  const effEnd = rs&&!re?hoverDay:re;
  const [ars,are] = rs&&effEnd?(rs<=effEnd?[rs,effEnd]:[effEnd,rs]):[null,null];

  const DOW = ["MON","TUE","WED","THU","FRI","SAT","SUN"];
  const acc = monthData.accent;

  return (
    <div style={{flex:1,animation:"fadeUp .5s ease .1s both"}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",marginBottom:8}}>
        {DOW.map((d,i)=>(
          <div key={d} style={{textAlign:"center",fontSize:10,fontWeight:800,letterSpacing:1.5,paddingBottom:8,color:i>=5?acc:"#374151",borderBottom:`2.5px solid ${i>=5?acc:"#e5e7eb"}`}}>
            {d}
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",rowGap:2}}>
        {cells.map(({date,other},ci)=>{
          const colIdx = ci%7;
          const isWeekend = colIdx>=5;
          const dk = fmtKey(date);
          const isToday = sameDay(date,TODAY);
          const isSel = sameDay(date,rs)||sameDay(date,re);
          const isRangeStart = ars&&sameDay(date,ars)&&!sameDay(ars,are);
          const isRangeEnd = are&&sameDay(date,are)&&!sameDay(ars,are);
          const inRange = ars&&are&&date>ars&&date<are&&!sameDay(ars,are);
          const fest = FESTIVALS.find(f=>f.m===date.getMonth()&&f.d===date.getDate());
          const hasEv = (events[dk]||[]).length>0;
          const hasRem = (reminders[dk]||[]).length>0;
          const hasMood = moods[dk]!=null;
          const hasNote = (notes[dk]||[]).length>0;

          const numColor = other?"#d1d5db":isToday?"#fff":isSel?"#fff":isWeekend?acc:"#1f2937";
          const numBg = isToday?acc:isSel?monthData.accentDark:"transparent";
          const stripBg = inRange?`${acc}18`:isRangeStart||isRangeEnd?`${acc}22`:"transparent";
          const stripRadius = isRangeStart?"12px 0 0 12px":isRangeEnd?"0 12px 12px 0":"0";

          return (
            <div key={ci}
              className={other?"":"day-hoverable"}
              onClick={()=>!other&&onDayClick(date)}
              onMouseEnter={()=>!other&&rs&&!re&&setHoverDay(date)}
              onMouseLeave={()=>setHoverDay(null)}
              style={{position:"relative",textAlign:"center",cursor:other?"default":"pointer",padding:"5px 0",minHeight:52,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-start",paddingTop:5,background:stripBg,borderRadius:stripRadius,opacity:other?0.3:1}}>
              <div style={{width:30,height:30,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",background:numBg,color:numColor,fontSize:13,fontWeight:isToday||isSel?700:isWeekend?600:400,boxShadow:(isToday||isSel)?`0 4px 14px ${acc}55`:"none",transition:"all .15s",position:"relative",zIndex:1,border:isToday&&!isSel?`2px solid ${acc}`:"none"}}>
                {date.getDate()}
              </div>
              {!other&&(
                <div style={{display:"flex",gap:2,justifyContent:"center",marginTop:2,minHeight:10}}>
                  {fest&&<div style={{width:5,height:5,borderRadius:"50%",background:fest.type==="holiday"?"#ef4444":"#f59e0b",boxShadow:`0 0 4px ${fest.type==="holiday"?"#ef444488":"#f59e0b88"}`}}/>}
                  {hasEv&&<div style={{width:5,height:5,borderRadius:"50%",background:acc}}/>}
                  {hasRem&&<div style={{width:5,height:5,borderRadius:"50%",background:"#22c55e"}}/>}
                  {hasNote&&<div style={{width:5,height:5,borderRadius:"50%",background:"#a78bfa"}}/>}
                  {hasMood&&<div style={{width:5,height:5,borderRadius:"50%",background:MOODS[moods[dk]].c}}/>}
                </div>
              )}
              {!other&&fest&&<div style={{fontSize:9,lineHeight:1,marginTop:1}}>{fest.emoji}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   NOTES SECTION
═══════════════════════════════════════════════════════════ */
function NotesSection({monthData,notes,events,reminders,moods,rStart,rEnd,month,year,onAddNote,onDelNote}) {
  const [noteText,setNoteText] = useState("");
  const [attach,setAttach] = useState(true);
  const monthKey = `month-${year}-${month}`;
  const monthNotes = notes[monthKey]||[];
  const acc = monthData.accent;

  const rangeLabel = rStart?(rEnd&&!sameDay(rStart,rEnd)?`${fmtShort(rStart)} – ${fmtShort(rEnd)}`:fmtShort(rStart)):"";

  const nextFest = useMemo(()=>{
    for(let i=0;i<366;i++){
      const t=new Date(TODAY);t.setDate(t.getDate()+i);
      const f=FESTIVALS.find(f=>f.m===t.getMonth()&&f.d===t.getDate());
      if(f)return{...f,days:i};
    }
    return null;
  },[]);

  const monthFests = FESTIVALS.filter(f=>f.m===month);
  const todayMood = moods[fmtKey(TODAY)];

  return (
    <div style={{width:176,flexShrink:0,display:"flex",flexDirection:"column",paddingRight:18,borderRight:`1.5px solid ${monthData.accentLight}`,animation:"slideInLeft .5s ease both"}}>
      <div style={{fontSize:10,fontWeight:800,letterSpacing:2.5,textTransform:"uppercase",color:acc,marginBottom:10,display:"flex",alignItems:"center",gap:6}}>
        <span>📝</span> Notes
      </div>
      {Array.from({length:6}).map((_,i)=>(
        <div key={i} style={{minHeight:28,borderBottom:`1px solid ${i<(monthNotes.length)?acc+"30":"#e2e8f0"}`,display:"flex",alignItems:"center",paddingBottom:2,marginBottom:0}}>
          {monthNotes[i]?(
            <div className="note-card-anim" style={{fontSize:10,color:"#374151",flex:1,display:"flex",alignItems:"center",justifyContent:"space-between",gap:3,padding:"2px 0"}}>
              <span style={{overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:130}}>{monthNotes[i].text}</span>
              <button onClick={()=>onDelNote(monthNotes[i].id)} style={{background:"none",border:"none",cursor:"pointer",color:"#e5e7eb",fontSize:13,padding:0,lineHeight:1,flexShrink:0}}>×</button>
            </div>
          ):null}
        </div>
      ))}
      <div style={{marginTop:10,display:"flex",gap:5,alignItems:"center"}}>
        <input value={noteText} onChange={e=>setNoteText(e.target.value)}
          onKeyDown={e=>e.key==="Enter"&&noteText.trim()&&(onAddNote(noteText.trim(),attach&&rStart?rangeLabel:null,attach&&!!rStart),setNoteText(""))}
          placeholder="Add note…"
          style={{flex:1,border:"none",borderBottom:`2px solid ${acc}`,background:"transparent",fontSize:10.5,color:"#111",outline:"none",padding:"3px 2px",fontFamily:"inherit"}}/>
        <button onClick={()=>noteText.trim()&&(onAddNote(noteText.trim(),attach&&rStart?rangeLabel:null,attach&&!!rStart),setNoteText(""))}
          disabled={!noteText.trim()}
          style={{width:22,height:22,borderRadius:"50%",border:"none",background:noteText.trim()?acc:"#e5e7eb",color:"#fff",cursor:noteText.trim()?"pointer":"not-allowed",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s"}}>+</button>
      </div>
      <label style={{display:"flex",alignItems:"center",gap:4,marginTop:6,fontSize:9.5,color:"#6b7280",cursor:rStart?"pointer":"default",userSelect:"none"}}>
        <input type="checkbox" checked={attach} onChange={e=>setAttach(e.target.checked)} disabled={!rStart} style={{accentColor:acc,width:10,height:10}}/>
        {rStart?`📎 ${rangeLabel}`:"Select range first"}
      </label>
      <div style={{height:1,background:`linear-gradient(90deg,${acc}40,transparent)`,margin:"12px 0"}}/>
      {todayMood!=null&&(
        <div style={{marginBottom:12}}>
          <div style={{fontSize:9,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"#9ca3af",marginBottom:5}}>Mood Today</div>
          <div style={{display:"flex",alignItems:"center",gap:6,background:`${MOODS[todayMood].c}15`,borderRadius:10,padding:"7px 9px",border:`1px solid ${MOODS[todayMood].c}30`,animation:"bloom .4s ease both"}}>
            <span style={{fontSize:18}}>{MOODS[todayMood].e}</span>
            <span style={{fontSize:11,fontWeight:700,color:MOODS[todayMood].c}}>{MOODS[todayMood].l}</span>
          </div>
        </div>
      )}
      {nextFest&&(
        <div style={{marginBottom:12}}>
          <div style={{fontSize:9,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"#9ca3af",marginBottom:6}}>Next Festival</div>
          <div style={{background:`linear-gradient(135deg,${acc}18,${acc}08)`,borderRadius:10,padding:"9px 10px",border:`1px solid ${acc}25`,animation:"bloom .4s ease .1s both"}}>
            <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:4}}>
              <span style={{fontSize:16}}>{nextFest.emoji}</span>
              <span style={{fontSize:10,fontWeight:700,color:"#111",flex:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{nextFest.name}</span>
            </div>
            <div style={{display:"flex",alignItems:"baseline",gap:3}}>
              <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:24,color:acc,lineHeight:1}}>{nextFest.days}</span>
              <span style={{fontSize:9,color:"#6b7280",fontWeight:600}}>days away</span>
            </div>
            <div style={{height:3,background:"#e5e7eb",borderRadius:2,marginTop:5,overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:2,background:`linear-gradient(90deg,${acc},${monthData.accentDark})`,width:`${Math.max(4,100-nextFest.days*0.8)}%`,transition:"width .6s ease"}}/>
            </div>
          </div>
        </div>
      )}
      {monthFests.length>0&&(
        <div>
          <div style={{fontSize:9,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:"#9ca3af",marginBottom:6}}>{monthData.short} Events</div>
          {monthFests.slice(0,4).map((f,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:5,marginBottom:5,padding:"5px 7px",borderRadius:8,background:f.type==="holiday"?"#fef2f2":f.type==="festival"?"#fffbeb":"#f5f3ff",border:`1px solid ${f.type==="holiday"?"#fca5a5":f.type==="festival"?"#fde68a":"#ddd6fe"}`,animation:`fadeUp .3s ease ${i*0.07}s both`}}>
              <span style={{fontSize:13}}>{f.emoji}</span>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontSize:9,fontWeight:700,color:f.type==="holiday"?"#ef4444":f.type==="festival"?"#d97706":"#7c3aed",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{f.name}</div>
                <div style={{fontSize:8.5,color:"#9ca3af"}}>{f.d} {MONTHS[f.m].short}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   DAY DETAIL MODAL
═══════════════════════════════════════════════════════════ */
function DayModal({date,monthData,events,reminders,notes,alarms,moods,onClose,onUpdate}) {
  const [tab,setTab] = useState(0);
  const [txt,setTxt] = useState("");
  const [time,setTime] = useState("09:00");
  const [evType,setEvType] = useState("personal");
  const dk = fmtKey(date);
  const dow = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][date.getDay()];
  const fest = FESTIVALS.find(f=>f.m===date.getMonth()&&f.d===date.getDate());
  const dayEvs = events[dk]||[];
  const dayRems = reminders[dk]||[];
  const dayNotes = notes[dk]||[];
  const dayAlarms = alarms[dk]||[];
  const dayMood = moods[dk]??null;
  const acc = monthData.accent;

  const add = ()=>{
    if(!txt.trim())return;
    const item = {id:Date.now(),text:txt.trim(),time,type:evType};
    if(tab===0) onUpdate("events",dk,[item,...dayEvs]);
    else if(tab===1) onUpdate("reminders",dk,[{...item,on:true},...dayRems]);
    else if(tab===2) onUpdate("alarms",dk,[{...item,on:true},...dayAlarms]);
    else onUpdate("notes",dk,[{id:Date.now(),text:txt.trim()},...dayNotes]);
    setTxt("");
  };
  const del = (type,id) => {
    if(type==="events") onUpdate("events",dk,dayEvs.filter(x=>x.id!==id));
    else if(type==="reminders") onUpdate("reminders",dk,dayRems.filter(x=>x.id!==id));
    else if(type==="alarms") onUpdate("alarms",dk,dayAlarms.filter(x=>x.id!==id));
    else onUpdate("notes",dk,dayNotes.filter(x=>x.id!==id));
  };

  const suggestions = fest?(fest.type==="holiday"?SMART.holiday:SMART.festival):SMART.default;
  const tabs=[{i:"📅",l:"Events"},{i:"🔔",l:"Reminders"},{i:"⏰",l:"Alarms"},{i:"📝",l:"Notes"}];
  const curItems = [dayEvs,dayRems,dayAlarms,dayNotes][tab];
  const curType = ["events","reminders","alarms","notes"][tab];
  const tabColors = [acc,"#22c55e","#a78bfa",acc];

  return (
    <div onClick={e=>e.target===e.currentTarget&&onClose()} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.65)",backdropFilter:"blur(14px)",zIndex:1000,display:"flex",alignItems:"flex-end",justifyContent:"center",animation:"overlayFade .2s ease"}}>
      <div style={{background:"#fff",borderRadius:"28px 28px 0 0",width:"100%",maxWidth:680,maxHeight:"90vh",overflowY:"auto",animation:"modalUp .32s ease",boxShadow:"0 -30px 80px rgba(0,0,0,.3)"}}>
        <div style={{width:36,height:4,borderRadius:2,background:"#e5e7eb",margin:"12px auto 0"}}/>
        {fest&&(
          <div style={{margin:"12px 20px 0",background:`linear-gradient(135deg,${monthData.chevronDark},${acc})`,borderRadius:18,padding:"14px 18px",position:"relative",overflow:"hidden",boxShadow:`0 6px 24px ${acc}44`}}>
            <div style={{position:"absolute",right:16,top:10,fontSize:38,opacity:.65}}>{fest.emoji}</div>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:2,color:"rgba(255,255,255,.65)",textTransform:"uppercase"}}>{fest.type==="holiday"?"🏛️ National Holiday":"🎊 Indian Festival"}</div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:"#fff",margin:"4px 0 2px"}}>{fest.name}</div>
            <div style={{fontSize:20,letterSpacing:4,marginTop:6}}>{fest.emoji} ✨ {fest.emoji}</div>
          </div>
        )}
        <div style={{padding:"16px 20px 0",display:"flex",alignItems:"flex-start",gap:14,borderBottom:"1px solid #f3f4f6",paddingBottom:14}}>
          <div style={{flex:1}}>
            <div style={{display:"flex",alignItems:"baseline",gap:10}}>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:54,color:"#111",lineHeight:.9,letterSpacing:-1}}>{date.getDate()}</div>
              <div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:16,fontWeight:700,color:"#374151"}}>{dow}</div>
                <div style={{fontSize:12,color:acc,fontWeight:600,marginTop:2}}>{monthData.name} {date.getFullYear()}</div>
                {sameDay(date,TODAY)&&<span style={{background:acc,color:"#fff",borderRadius:8,padding:"2px 8px",fontSize:10,fontWeight:700,display:"inline-block",marginTop:4}}>Today</span>}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{width:36,height:36,borderRadius:"50%",border:"1px solid #e5e7eb",background:"#f9fafb",cursor:"pointer",fontSize:18,color:"#6b7280",display:"flex",alignItems:"center",justifyContent:"center",marginTop:6}}>✕</button>
        </div>
        <div style={{display:"flex",gap:7,padding:"12px 20px",overflowX:"auto",scrollbarWidth:"none"}}>
          {MOODS.map((mo,i)=>(
            <div key={i} onClick={()=>onUpdate("moods",dk,dayMood===i?null:i)}
              style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,padding:"9px 11px",borderRadius:12,border:`2px solid ${dayMood===i?mo.c:"#e5e7eb"}`,background:dayMood===i?`${mo.c}12`:"#f9fafb",cursor:"pointer",flexShrink:0,transition:"all .2s",transform:dayMood===i?"scale(1.06)":"scale(1)"}}>
              <span style={{fontSize:22}}>{mo.e}</span>
              <span style={{fontSize:8.5,fontWeight:700,color:dayMood===i?mo.c:"#9ca3af",textTransform:"uppercase",letterSpacing:.5}}>{mo.l}</span>
            </div>
          ))}
        </div>
        <div style={{display:"flex",padding:"0 20px",gap:2,borderBottom:"1px solid #f3f4f6"}}>
          {tabs.map((t,i)=>(
            <button key={i} onClick={()=>setTab(i)} style={{flex:1,padding:"10px 4px",border:"none",background:"transparent",cursor:"pointer",fontSize:10.5,fontWeight:700,color:tab===i?tabColors[i]:"#9ca3af",borderBottom:`2.5px solid ${tab===i?tabColors[i]:"transparent"}`,transition:"all .2s",display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
              <span style={{fontSize:18}}>{t.i}</span>{t.l}
            </button>
          ))}
        </div>
        <div style={{padding:"16px 20px 28px"}}>
          <div style={{background:`linear-gradient(135deg,${acc}10,${acc}05)`,border:`1px solid ${acc}25`,borderRadius:14,padding:14,marginBottom:14}}>
            <div style={{fontSize:10,fontWeight:700,letterSpacing:1.5,textTransform:"uppercase",color:monthData.accentDark,marginBottom:8,display:"flex",alignItems:"center",gap:5}}>
              <span>🤖</span> Smart Suggestions
            </div>
            {suggestions.slice(0,3).map((s,i)=>(
              <div key={i} onClick={()=>setTxt(s.replace(/\p{Emoji}/gu,"").trim())}
                style={{display:"flex",alignItems:"center",gap:8,background:"#fff",borderRadius:10,padding:"8px 12px",marginBottom:6,cursor:"pointer",border:`1px solid ${acc}15`,transition:"all .2s",animation:`fadeUp .25s ease ${i*0.06}s both`}}>
                <span style={{fontSize:16}}>{s.match(/\p{Emoji}/u)?.[0]||"💡"}</span>
                <span style={{fontSize:12.5,color:"#374151",flex:1}}>{s}</span>
                <span style={{color:acc,fontSize:20,fontWeight:300}}>+</span>
              </div>
            ))}
          </div>
          <div style={{display:"flex",gap:8,marginBottom:8,flexWrap:"wrap"}}>
            <input value={txt} onChange={e=>setTxt(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&txt.trim()&&add()}
              placeholder={`Add ${tabs[tab].l.toLowerCase()}…`}
              style={{flex:1,minWidth:140,background:"#f9fafb",border:"1px solid #e5e7eb",borderRadius:10,padding:"10px 13px",fontSize:13,color:"#111",outline:"none",fontFamily:"inherit"}}/>
            {tab<=2&&<input type="time" value={time} onChange={e=>setTime(e.target.value)}
              style={{background:"#f9fafb",border:"1px solid #e5e7eb",borderRadius:10,padding:"10px 8px",fontSize:13,color:"#111",outline:"none",width:90,flexShrink:0}}/>}
            {tab===0&&(
              <select value={evType} onChange={e=>setEvType(e.target.value)}
                style={{background:"#f9fafb",border:"1px solid #e5e7eb",borderRadius:10,padding:"10px 8px",fontSize:12,color:"#111",outline:"none",cursor:"pointer"}}>
                {["personal","festival","holiday","reminder"].map(t=><option key={t} value={t}>{t}</option>)}
              </select>
            )}
          </div>
          <button onClick={add} disabled={!txt.trim()}
            style={{width:"100%",marginBottom:16,padding:"11px 0",background:txt.trim()?`linear-gradient(135deg,${acc},${monthData.accentDark})`:"#f3f4f6",border:"none",borderRadius:12,color:txt.trim()?"#fff":"#9ca3af",fontSize:13,fontWeight:700,cursor:txt.trim()?"pointer":"not-allowed",transition:"all .2s",fontFamily:"inherit"}}>
            + Add {tabs[tab].l}
          </button>
          {curItems.map((item,i)=>(
            <div key={item.id} className="note-card-anim" style={{display:"flex",alignItems:"flex-start",gap:10,background:tab===0?`${EV_COLORS[item.type]||acc}08`:"#f9fafb",borderRadius:12,padding:"12px 14px",marginBottom:8,borderLeft:`3px solid ${EV_COLORS[item.type]||tabColors[tab]}`,position:"relative",animation:`fadeUp .2s ease ${i*0.05}s both`}}>
              <span style={{fontSize:18}}>{tab===0?(item.type==="festival"?"🎊":item.type==="holiday"?"🏛️":"📌"):tab===1?"🔔":tab===2?"⏰":"📝"}</span>
              <div style={{flex:1}}>
                <div style={{fontSize:13.5,color:"#111",lineHeight:1.45}}>{item.text}</div>
                {item.time&&<div style={{fontSize:11,color:"#6b7280",marginTop:2}}>⏰ {item.time}</div>}
              </div>
              <button onClick={()=>del(curType,item.id)} style={{position:"absolute",top:8,right:8,background:"transparent",border:"none",color:"#d1d5db",cursor:"pointer",fontSize:16}}>×</button>
            </div>
          ))}
          {!curItems.length&&<div style={{textAlign:"center",color:"#9ca3af",fontSize:13,fontStyle:"italic",padding:"16px 0"}}>No {tabs[tab].l.toLowerCase()} for this day</div>}
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   QUOTE STRIP
═══════════════════════════════════════════════════════════ */
function QuoteStrip({monthData, quoteIdx, onNext}) {
  return (
    <div onClick={onNext} style={{background:`linear-gradient(135deg,${monthData.accentLight},${monthData.accent}10)`,borderTop:`2px solid ${monthData.accent}20`,padding:"13px 24px",display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
      <span style={{fontSize:22,opacity:.5,color:monthData.accent}}>❝</span>
      <div style={{flex:1}}>
        <div style={{fontFamily:"'Playfair Display',serif",fontStyle:"italic",fontSize:12,color:monthData.accentDark,lineHeight:1.55}}>{QUOTES[quoteIdx]}</div>
        <div style={{fontSize:10,color:monthData.accent,fontWeight:600,marginTop:3}}>{monthData.author}</div>
      </div>
      <span style={{fontSize:16,color:monthData.accent,opacity:.5,flexShrink:0}}>↻</span>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   LEGEND BAR
═══════════════════════════════════════════════════════════ */
function LegendBar({accent}) {
  return (
    <div style={{display:"flex",gap:12,alignItems:"center",marginTop:10,flexWrap:"wrap"}}>
      {[{c:"#ef4444",l:"Holiday"},{c:"#f59e0b",l:"Festival"},{c:accent,l:"Personal"},{c:"#22c55e",l:"Reminder"},{c:"#a78bfa",l:"Notes"}].map(it=>(
        <div key={it.l} style={{display:"flex",alignItems:"center",gap:4,fontSize:9.5,color:"#6b7280"}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:it.c}}/>
          {it.l}
        </div>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   MAIN EXPORT
═══════════════════════════════════════════════════════════ */
export default function WallCalendar() {
  const [month,setMonth] = useState(TODAY.getMonth());
  const [year,setYear] = useState(TODAY.getFullYear());
  const [rStart,setRStart] = useState(null);
  const [rEnd,setREnd] = useState(null);
  const [hoverDay,setHoverDay] = useState(null);
  const [selDay,setSelDay] = useState(null);
  const [flipAnim,setFlipAnim] = useState("");
  const [isFlipping,setIsFlipping] = useState(false);
  const [quoteIdx,setQuoteIdx] = useState(TODAY.getDate()%QUOTES.length);
  const [cssInjected,setCssInjected] = useState(false);

  const [events,setEvents] = usePersist("wc2-events",{});
  const [reminders,setReminders] = usePersist("wc2-reminders",{});
  const [notes,setNotes] = usePersist("wc2-notes",{});
  const [alarms,setAlarms] = usePersist("wc2-alarms",{});
  const [moods,setMoods] = usePersist("wc2-moods",{});

  useEffect(()=>{
    if(cssInjected)return;
    const tag = document.createElement("style");
    tag.textContent = GLOBAL_CSS;
    document.head.appendChild(tag);
    setCssInjected(true);
    return ()=>{try{document.head.removeChild(tag)}catch{}};
  },[]);

  const md = MONTHS[month];

  const navigate = (dir)=>{
    if(isFlipping)return;
    setIsFlipping(true);
    setFlipAnim(dir>0?"flip-next":"flip-prev");
    setTimeout(()=>{
      if(dir>0){
        if(month===11){setMonth(0);setYear(y=>y+1);}else{setMonth(m=>m+1);}
      }else{
        if(month===0){setMonth(11);setYear(y=>y-1);}else{setMonth(m=>m-1);}
      }
      setFlipAnim("");
      setIsFlipping(false);
    },550);
  };

  const goToday=()=>{setMonth(TODAY.getMonth());setYear(TODAY.getFullYear());};

  // FIX 1: handleDayClick was missing its function declaration
  const handleDayClick = (date) => {
    if(!rStart){setRStart(date);setREnd(null);}
    else if(!rEnd){if(sameDay(date,rStart))setRStart(null);else{setREnd(date);}}
    else{setRStart(date);setREnd(null);}
    setSelDay(date);
  };

  const handleUpdate=(type,dk,val)=>{
    const setters={events:setEvents,reminders:setReminders,notes:setNotes,alarms:setAlarms,moods:setMoods};
    if(type==="moods"){
      setMoods(p=>val===null?{...p,[dk]:null}:{...p,[dk]:val});
    } else {
      setters[type](p=>({...p,[dk]:val}));
    }
  };

  const addNote=(text,dateLabel)=>{
    const mk=`month-${year}-${month}`;
    setNotes(p=>({...p,[mk]:[{id:Date.now(),text,dateLabel},...(p[mk]||[])]}));
  };
  const delNote=(id)=>{
    const mk=`month-${year}-${month}`;
    setNotes(p=>({...p,[mk]:(p[mk]||[]).filter(n=>n.id!==id)}));
  };

  const rangeLabel = rStart?(rEnd&&!sameDay(rStart,rEnd)?`${fmtShort(rStart)} – ${fmtShort(rEnd)}`:fmtShort(rStart)):"";

  useEffect(()=>{
    const h=(e)=>{
      if(e.key==="ArrowLeft")navigate(-1);
      else if(e.key==="ArrowRight")navigate(1);
      else if(e.key==="Escape")setSelDay(null);
    };
    window.addEventListener("keydown",h);
    return()=>window.removeEventListener("keydown",h);
  },[month,isFlipping]);

  return (
    <div style={{
      minHeight:"100vh",
      background:`radial-gradient(ellipse at 30% 20%,${md.accent}18 0%,transparent 50%), radial-gradient(ellipse at 70% 80%,${md.chevronDark}14 0%,transparent 50%), linear-gradient(160deg,#e8edf5 0%,#dde4ee 50%,#e2e8f0 100%)`,
      display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-start",
      padding:"60px 20px 48px",
      fontFamily:"'Plus Jakarta Sans',system-ui,sans-serif",
      transition:"background .8s ease",
    }}>

      {/* CONTROLS */}
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:28,width:"100%",maxWidth:720,flexWrap:"wrap",animation:"fadeUp .5s ease both"}}>
        <div style={{flex:1,display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:36,height:36,borderRadius:10,background:`linear-gradient(135deg,${md.accent},${md.chevronDark})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,boxShadow:`0 6px 20px ${md.accent}44`}}>📅</div>
          <div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:22,letterSpacing:3,background:`linear-gradient(135deg,${md.accent},${md.chevronDark})`,backgroundClip:"text",WebkitBackgroundClip:"text",color:"transparent",lineHeight:1}}>FOLIO</div>
            <div style={{fontSize:10,fontWeight:600,color:"#6b7280",letterSpacing:1}}>Wall Calendar</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6,background:"rgba(255,255,255,.7)",backdropFilter:"blur(10px)",borderRadius:20,padding:"4px 10px",border:"1px solid rgba(255,255,255,.9)"}}>
          <button onClick={()=>setYear(y=>y-1)} style={{width:24,height:24,borderRadius:"50%",border:"1px solid #e5e7eb",background:"#fff",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>‹</button>
          <span style={{fontSize:13,fontWeight:700,color:"#374151",padding:"0 4px"}}>{year}</span>
          <button onClick={()=>setYear(y=>y+1)} style={{width:24,height:24,borderRadius:"50%",border:"1px solid #e5e7eb",background:"#fff",cursor:"pointer",fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>›</button>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
          <button onClick={()=>navigate(-1)} disabled={isFlipping} style={{padding:"8px 14px",borderRadius:12,border:`1px solid ${md.accent}40`,background:"rgba(255,255,255,.85)",cursor:isFlipping?"wait":"pointer",fontSize:12,fontWeight:600,color:"#374151"}}>‹ Month</button>
          <button onClick={()=>navigate(1)} disabled={isFlipping} style={{padding:"8px 14px",borderRadius:12,border:`1px solid ${md.accent}40`,background:"rgba(255,255,255,.85)",cursor:isFlipping?"wait":"pointer",fontSize:12,fontWeight:600,color:"#374151"}}>Month ›</button>
          <button onClick={goToday} style={{padding:"8px 14px",borderRadius:12,border:"none",background:`linear-gradient(135deg,${md.accent},${md.chevronDark})`,color:"#fff",cursor:"pointer",fontSize:12,fontWeight:700}}>Today</button>
        </div>
      </div>
      {rangeLabel&&<div style={{width:"100%",maxWidth:720,textAlign:"center",fontSize:12,color:"#6b7280",marginTop:-8,marginBottom:4}}>Selected: {rangeLabel}</div>}

      <div style={{width:"100%",maxWidth:920,position:"relative",marginTop:8}}>
        <SpiralBinding/>
        <div className={flipAnim} style={{borderRadius:"0 0 24px 24px",overflow:"hidden",boxShadow:`0 28px 60px rgba(0,0,0,.12), 0 0 0 1px rgba(255,255,255,.8)`,background:md.panelBg}}>
          <div style={{height:220,position:"relative"}}>
            <HeroSection month={month} monthData={md}/>
          </div>
          <ChevronSeparator monthData={md} year={year}/>
          <div style={{display:"flex",padding:"18px 20px 22px",gap:16,alignItems:"flex-start",flexWrap:"wrap"}}>
            <NotesSection
              monthData={md}
              notes={notes}
              events={events}
              reminders={reminders}
              moods={moods}
              rStart={rStart}
              rEnd={rEnd}
              month={month}
              year={year}
              onAddNote={addNote}
              onDelNote={delNote}
            />
            <div style={{flex:1,minWidth:260}}>
              <CalendarGrid
                month={month}
                year={year}
                monthData={md}
                events={events}
                reminders={reminders}
                notes={notes}
                moods={moods}
                onDayClick={handleDayClick}
                rStart={rStart}
                rEnd={rEnd}
                hoverDay={hoverDay}
                setHoverDay={setHoverDay}
              />
              <QuoteStrip monthData={md} quoteIdx={quoteIdx} onNext={()=>setQuoteIdx(i=>(i+1)%QUOTES.length)}/>
              <LegendBar accent={md.accent}/>
            </div>
          </div>
        </div>
      </div>

      {selDay&&(
        <DayModal
          date={selDay}
          monthData={MONTHS[selDay.getMonth()]}
          events={events}
          reminders={reminders}
          notes={notes}
          alarms={alarms}
          moods={moods}
          onClose={()=>setSelDay(null)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
}