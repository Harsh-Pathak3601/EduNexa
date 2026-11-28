import React, { useState, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronUp } from "lucide-react"

export const BackToTop = ({ threshold = 260 }) => {
  const [isVisible, setIsVisible] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isHovered, setIsHovered] = useState(false)
  const [isReleasing, setIsReleasing] = useState(false)

  const handleScroll = useCallback(() => {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight
    const currentScroll = window.scrollY

    if (totalHeight > 0) {
      const progress = Math.min(Math.max((currentScroll / totalHeight) * 100, 0), 100)
      setScrollProgress(Math.round(progress))
    }

    if (currentScroll > threshold) {
      setIsVisible(true)
    } else {
      setIsVisible(false)
      setIsReleasing(false)
    }
  }, [threshold])

  useEffect(() => {
    window.addEventListener("scroll", handleScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener("scroll", handleScroll)
  }, [handleScroll])


  const handleLiquidRelease = () => {
    if (isReleasing) return
    setIsReleasing(true)

    try {
      if ("vibrate" in navigator) {
        navigator.vibrate([20, 35, 15])
      }
    } catch {

    }


    window.scrollTo({
      top: 0,
      behavior: "smooth",
    })


    setTimeout(() => {
      setIsReleasing(false)
    }, 850)
  }

  return (
    <>
      <svg
        className="pointer-events-none absolute w-0 h-0 overflow-hidden"
        style={{ position: "absolute", width: 0, height: 0 }}
        aria-hidden="true"
      >
        <defs>
          <filter id="gooey-liquid-filter" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 19 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>


      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.4, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.3, y: 25, transition: { duration: 0.25 } }}
            transition={{ type: "spring", stiffness: 380, damping: 22 }}
            className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 flex flex-col items-center select-none"
          >
            <div className="relative flex items-center justify-center">
              <div
                className="absolute inset-0 pointer-events-none flex items-center justify-center"
                style={{ filter: "url(#gooey-liquid-filter)" }}
              >
                <motion.div
                  animate={
                    isReleasing
                      ? {
                        y: [-8, -48, -65],
                        scale: [0.8, 1.3, 0],
                        opacity: [1, 1, 0],
                      }
                      : isHovered
                        ? {
                          y: [-8, -24, -16],
                          scale: [0.8, 1.15, 0.95],
                          opacity: 1,
                        }
                        : {
                          y: 0,
                          scale: 0.3,
                          opacity: 0,
                        }
                  }
                  transition={
                    isReleasing
                      ? { duration: 0.65, ease: [0.2, 0.9, 0.2, 1] }
                      : { duration: 0.4, ease: "easeOut" }
                  }
                  className="absolute w-4 h-4 rounded-full bg-yellow-50 shadow-[0_0_12px_rgba(255,214,10,0.8)]"
                />
                <motion.div
                  animate={
                    isReleasing
                      ? {
                        y: [-6, -38, -52],
                        x: [0, 8, 14],
                        scale: [0.6, 1, 0],
                        opacity: [1, 1, 0],
                      }
                      : {
                        y: 0,
                        x: 0,
                        scale: 0,
                        opacity: 0,
                      }
                  }
                  transition={{ duration: 0.55, ease: "easeOut" }}
                  className="absolute w-3 h-3 rounded-full bg-yellow-25"
                />
              </div>
              <motion.button
                onClick={handleLiquidRelease}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                aria-label="Back to top"
                animate={
                  isReleasing
                    ? {
                      scaleX: [1, 1.35, 0.6, 1.15, 0.92, 1],
                      scaleY: [1, 0.65, 1.55, 0.88, 1.08, 1],
                      y: [0, 10, -32, 4, -2, 0],
                    }
                    : isHovered
                      ? {
                        scaleX: [1, 1.08, 0.95, 1.03, 1],
                        scaleY: [1, 0.94, 1.06, 0.98, 1],
                        y: [-2, -6, -3],
                        transition: { repeat: Infinity, duration: 1.6, ease: "easeInOut" },
                      }
                      : {
                        scaleX: 1,
                        scaleY: 1,
                        y: 0,
                      }
                }
                transition={
                  isReleasing
                    ? {
                      duration: 0.8,
                      ease: [0.22, 1, 0.36, 1],
                    }
                    : { duration: 0.25 }
                }
                className="relative w-12 h-12 sm:w-[50px] sm:h-[50px] rounded-full bg-yellow-50 flex items-center justify-center shadow-[0_6px_22px_rgba(255,214,10,0.5)] cursor-pointer outline-none border-none p-0 overflow-hidden active:scale-95 transition-transform"
              >
                {/* Internal Liquid Surface Sheen */}
                <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_25%,rgba(255,255,255,0.7)_0%,transparent_60%)] pointer-events-none" />

                {/* Subtle depth shade at the bottom of the droplet */}
                <div className="absolute inset-x-1 bottom-0.5 h-2 rounded-full bg-yellow-200/50 blur-[1px] pointer-events-none" />

                {/* Subsurface Liquid Scroll Level */}
                <div
                  className="absolute inset-0 bg-yellow-100/60 pointer-events-none transition-all duration-150"
                  style={{
                    clipPath: `inset(${100 - scrollProgress}% 0 0 0)`,
                  }}
                />

                {/* Sharp, Crisp Richblack Icon & TOP Text Overlay */}
                <div className="relative z-10 flex flex-col items-center justify-center pointer-events-none select-none text-richblack-900">
                  {/* Slingshot Kinetic Chevron */}
                  <motion.div
                    animate={
                      isReleasing
                        ? {
                          y: [0, 6, -22, 0],
                          scale: [1, 0.8, 1.25, 1],
                          opacity: [1, 0.9, 0, 1],
                        }
                        : isHovered
                          ? {
                            y: [-1, -3, -1],
                            transition: { repeat: Infinity, duration: 0.9, ease: "easeInOut" },
                          }
                          : { y: 0 }
                    }
                    transition={
                      isReleasing
                        ? { duration: 0.75, ease: [0.16, 1, 0.3, 1] }
                        : { duration: 0.2 }
                    }
                    className="flex flex-col items-center drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]"
                  >
                    <ChevronUp className="w-4 h-4 stroke-[3.4]" />
                  </motion.div>

                  {/* TOP Text */}
                  <motion.span
                    animate={isReleasing ? { opacity: 0 } : { opacity: 1 }}
                    className="text-[9.5px] font-black uppercase tracking-wider text-center leading-none -mt-0.5 drop-shadow-[0_1px_1px_rgba(255,255,255,0.4)]"
                  >
                    TOP
                  </motion.span>
                </div>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default BackToTop
