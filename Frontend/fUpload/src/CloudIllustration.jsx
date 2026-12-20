import { motion } from "motion/react";
import { UploadIcon } from "./icons";

export default function CloudIllustration() {
  return (
    <motion.div
      className="cloud"
      initial={{ opacity: 0, scale: 0.82 }}
      animate={{ opacity: 1, scale: 1, y: [0, -5, 0] }}
      transition={{
        opacity: { duration: 0.5 },
        scale: { duration: 0.55, type: "spring", stiffness: 110 },
        y: { duration: 4.5, repeat: Infinity, ease: "easeInOut" },
      }}
    >
      <svg viewBox="0 0 180 118" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="cloudGradient" x1="40" y1="15" x2="145" y2="105" gradientUnits="userSpaceOnUse">
            <stop stopColor="#7BA9FF" />
            <stop offset="1" stopColor="#8844E8" />
          </linearGradient>
        </defs>
        <path d="M53 98H38C20.3 98 6 83.7 6 66S20.3 34 38 34h3.2C46.4 18.3 60.8 7 78 7c19.5 0 35.7 14.5 38.2 33.3A26.5 26.5 0 0 1 174 66c0 17.7-14.3 32-32 32H53Z" fill="url(#cloudGradient)" />
      </svg>
      <motion.span className="cloud-arrow" animate={{ y: [0, -4, 0] }} transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}>
        <UploadIcon size={49} />
      </motion.span>
    </motion.div>
  );
}
