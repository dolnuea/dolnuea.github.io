import { useEffect, useRef, useState } from "react";
import Snackbar from "@mui/material/Snackbar";
import { motion } from "framer-motion";
import MyPicture from "../../assets/my_picture.jpg";
import CuteCat from "../../assets/cutecat.gif";
import SectionBg from "../../assets/section_bg.gif";

// One loop, including the browser's 100 ms delay for zero-delay frames.
const CAT_DURATION_MS = 7900;

export default function Home() {
  const [playing, setPlaying] = useState(false);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const [toastOpen, setToastOpen] = useState(false);

  return (
    <motion.div>
      <section
        className="relative grid grid-cols-1 md:grid-cols-2 gap-8 items-center p-8 min-h-screen text-white"
        style={{
          background: `url(${SectionBg}) center/cover no-repeat`,
        }}
      >
        <div className="relative z-10">
          <motion.h2
            initial={{ opacity: 0, y: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold mb-4"
          >
            Hi, I’m Luna, a software engineer.
          </motion.h2>
          <p className="aboutme mb-6 text-gray-200">
            A whimsical tech gal who enjoys coding, artificial intelligence and
            esotericism.
          </p>
          <motion.button
            onClick={() => setToastOpen(true)}
            whileHover={{
              scale: 1.1,
              boxShadow: "0px 0px 10px rgba(0, 255, 255, 0.8)",
            }}
            transition={{ duration: 0.3 }}
            className="mt-4 px-6 py-3 rounded-lg bg-gradient-to-r from-blue-500 to-violet-500 text-white font-semibold"
          >
            Explore my work
          </motion.button>
        </div>
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="flex justify-center relative z-10"
        >
          <button
            type="button"
            aria-label="Play Luna’s cat animation"
            onClick={() => setPlaying(true)}
            className="relative w-120 max-w-full overflow-hidden shadow-2xl"
            style={{ padding: 0, border: 0, borderRadius: "50%", background: "white" }}
          >
            <img src={MyPicture} alt="Luna" className="block w-full" />
            {playing && (
              <img
                src={CuteCat}
                alt="Animated cat"
                className="absolute inset-0 h-full w-full bg-white object-contain"
                onLoad={() => {
                  timer.current = setTimeout(() => setPlaying(false), CAT_DURATION_MS);
                }}
                onError={() => setPlaying(false)}
              />
            )}
          </button>
        </motion.div>

        <div className="absolute inset-0 bg-black/40"></div>
      </section>
      <Snackbar
        open={toastOpen}
        onClose={() => setToastOpen(false)}
        autoHideDuration={3000}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        sx={{
          "& .MuiSnackbarContent-root": {
            flex: "0 0 auto",
            minWidth: 0,
            width: "fit-content",
            maxWidth: "100%",
            justifyContent: "center",
            textAlign: "center",
            backgroundColor: "rgba(20, 18, 40, 0.82)",
            color: "#fff",
            borderRadius: "12px",
            padding: "10px 16px",
          },
          "& .MuiSnackbarContent-message": { padding: 0 },
        }}
        message="Coming soon! 👀"
      />
    </motion.div>
  );
}
