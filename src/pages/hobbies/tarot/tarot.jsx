import { useEffect, useState, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import raw from "./deck.txt?raw";
import { dailyIndex } from "./draw.mjs";
import "./tarot.css";

const deck = raw.trim().split(/\r?\n/).map(line => line.split("|"));
const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: "America/New_York" });

function shuffleSound() {
  const ctx = new AudioContext();
  const noise = ctx.createBuffer(1, ctx.sampleRate * .095, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1850;
  filter.connect(ctx.destination);
  for (let i=0; i<18; i++) {
    const at = ctx.currentTime + Math.floor(i/6)*.4 + i%6*.047;
    const source = ctx.createBufferSource();
    source.buffer = noise;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(.23, at);
    gain.gain.exponentialRampToValueAtTime(.001, at+.09);
    source.connect(gain).connect(filter);
    source.start(at);
  }
  [880,1320,1760].forEach((hz,i) => {
    const at = ctx.currentTime + 1.25 + i*.085;
    const tone = ctx.createOscillator();
    const gain = ctx.createGain();
    tone.frequency.value = hz;
    gain.gain.setValueAtTime(.045, at);
    gain.gain.exponentialRampToValueAtTime(.0001, at+.7);
    tone.connect(gain).connect(ctx.destination);
    tone.start(at);
    tone.stop(at+.72);
  });
  return ctx;
}

export default function Tarot() {
  const [day,setDay] = useState(today);
  const [card,setCard] = useState(null);
  const [stage,setStage] = useState("ready");
  const [sound,setSound] = useState(true);
  const audio = useRef(null);
  const reduced = useReducedMotion();
  const drawing = stage === "shuffle";
  const shown = stage === "shown";
  useEffect(() => {
    const timer = setInterval(() => setDay(today()), 15000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    let active = true;
    setStage("ready");
    setCard(null);
    dailyIndex(day).then(i => { if (active) setCard(deck[i]); })
      .catch(() => { if (active) setStage("error"); });
    return () => { active = false; audio.current?.close(); audio.current = null; };
  }, [day]);
  useEffect(() => {
    if (!drawing) return;
    const timer = setTimeout(() => setStage("shown"), reduced ? 100 : 1250);
    return () => clearTimeout(timer);
  }, [drawing,reduced]);
  function draw() {
    if (!card || drawing) return;
    setStage("shuffle");
    if (sound) {
      try {
        audio.current?.close();
        audio.current = shuffleSound();
      } catch { setSound(false); }
    }
  }
  return <section className="tarot">
    <h1 className="my-4 text-5xl">Tarot</h1>
    <p className="italic tracking-widest">✧　card of the day　✧</p>
    <button className="deck" disabled={!card || drawing} onClick={draw} aria-label={shown ? "Replay today’s draw" : "Draw today’s card"}>
      {[0,1,2,3,4,5].map(i => {
        const side = i%2 ? 1 : -1;
        return <motion.span key={i} className="back" aria-hidden="true"
          animate={drawing && !reduced ? { x:[0,side*58,0], y:[0,-15,0], rotate:[0,side*17,0] } :
            { x:0,y:0,rotate:shown ? 0 : (i-5)*2.5 }}
          transition={drawing && !reduced ? {duration:.36,repeat:2,delay:i*.026} : {duration:reduced?0:.2}}>
          <span>✧<br/>☽<br/>✧</span>
        </motion.span>;
      })}
      {card && <motion.img src={"https://raw.githubusercontent.com/dolnuea/dolnuea/main/cards/"+card[0]}
        alt={shown ? card[1] : ""} initial={false}
        animate={{ rotateY:shown?0:90, opacity:shown?1:0 }} transition={{duration:shown && !reduced ? .42 : 0}} />}
      {shown && !reduced && Array.from({length:24},(_,i) => {
        const a = i*Math.PI/12;
        return <motion.span key={"spark"+i} className="spark" aria-hidden="true"
          initial={{x:80*Math.cos(a),y:145*Math.sin(a),scale:0}}
          animate={{x:155*Math.cos(a),y:218*Math.sin(a),scale:[0,1.3,0],rotate:100}}
          transition={{duration:.95,delay:.12+(i%4)*.09}}>✦</motion.span>;
      })}
    </button>
    <div aria-live="polite">
      {shown && card ? <>
        <strong className="text-2xl">{card[1]}</strong>
        <p className="font-mono text-sm text-indigo-200">{card[2]}</p>
        <p className="my-3 text-xl italic">{card[3]}</p>
        <small>{new Date(day).toLocaleDateString("en-US",{dateStyle:"long",timeZone:"UTC"})} · new york</small>
      </> : <p>{drawing ? "shuffling…" : stage==="error" ? "Open this page over HTTPS to draw." : "tap the deck to draw"}</p>}
    </div>
    <button className="sound" aria-pressed={sound} onClick={()=>{
      if (sound) { audio.current?.close(); audio.current=null; }
      setSound(!sound);
    }}>Sound {sound ? "on" : "off"}</button>
  </section>;
}
