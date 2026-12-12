import Tarot from "./tarot/tarot";
﻿import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FaInstagram } from "react-icons/fa";

const profile = "https://www.instagram.com/dolunaydagci/";

export default function Hobbies() {
  const [tarot,setTarot] = useState(false);
  const reduced = useReducedMotion();
  const [photos, setPhotos] = useState([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(Boolean(reduced));
  const photo = photos[index];

  useEffect(() => {
    const controller = new AbortController();
    fetch("/instagram/photos.json", { signal: controller.signal })
      .then(response => response.json())
      .then(items => { if (Array.isArray(items)) setPhotos(items); })
      .catch(() => {}); // The profile embed works without a synced feed.
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (tarot || paused || photos.length < 2) return;
    const timer = setInterval(() => setIndex(i => (i + 1) % photos.length), 5000);
    return () => clearInterval(timer);
  }, [tarot, paused, photos.length]);

  return (
    <main className="bg-gradient-to-b from-slate-950 via-indigo-950 to-black px-5 py-8 overflow-hidden">
      <p className="text-xs uppercase tracking-[0.35em] text-indigo-200">Hobbies</p>
      <nav className="hobby-nav" aria-label="Hobbies">
        <button aria-pressed={!tarot} onClick={()=>setTarot(false)}>Travelling</button>
        <button aria-pressed={tarot} onClick={()=>setTarot(true)}>Tarot →</button>
      </nav>
      <motion.div key={String(tarot)} style={{touchAction:"pan-y"}}
        initial={reduced ? false : { x: tarot ? "100%" : "-100%" }}
        animate={{ x:0 }} transition={{duration:.35}}
        onPanEnd={(_, {offset})=>{
          if (Math.abs(offset.x)>48 && Math.abs(offset.x)>Math.abs(offset.y)) setTarot(!tarot);
        }}>
      {tarot ? <Tarot /> : <>
      <h1 className="my-5 text-5xl">Travelling</h1>
      <a href={profile} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:underline">
        <FaInstagram /> @dolunaydagci
      </a>
      <motion.section aria-label="Instagram travel photos"
        initial={reduced ? false : { opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto mt-8 max-w-lg overflow-hidden rounded-2xl border border-indigo-300/30 bg-slate-950 shadow-xl">
        {photo ? (
          <a href={photo.href} target="_blank" rel="noreferrer" className="block overflow-hidden">
            <motion.img key={photo.src} src={photo.src}
              alt={`Open travel photo ${index + 1} on Instagram`}
              className="aspect-[4/5] w-full object-cover"
              initial={reduced ? false : { opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ opacity: { duration: 0.45 }, scale: { duration: 5 } }} />
          </a>
        ) : (
          <iframe title="Dolunay Dagci on Instagram" src={profile + "embed/"}
            className="block h-[560px] w-full bg-white" />
        )}
        {photos.length > 1 && (
          <div className="flex items-center justify-evenly py-4">
            <button onClick={() => setIndex((index + photos.length - 1) % photos.length)}>Previous</button>
            <span>{index + 1} / {photos.length}</span>
            <button onClick={() => setPaused(!paused)}>{paused ? "Play" : "Pause"}</button>
            <button onClick={() => setIndex((index + 1) % photos.length)}>Next</button>
          </div>
        )}
      </motion.section>
      </>}
      </motion.div>
    </main>
  );
}
