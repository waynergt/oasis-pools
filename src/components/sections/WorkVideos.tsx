import { useEffect, useRef, useState } from 'react'
import { workVideos, type WorkVideo } from '../../data/site'
import { Icon } from '../Icon'
import { Modal } from '../ui/Modal'
import { Reveal } from '../ui/Reveal'

/** Muted preview that plays only while it is on screen (and never if the user prefers reduced motion). */
function VideoCard({ video, onOpen }: { video: WorkVideo; onOpen: () => void }) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {})
        else el.pause()
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Play video: ${video.caption}`}
      className="group relative block h-full w-full overflow-hidden rounded-2xl bg-navy-900 md:rounded-[20px]"
    >
      <video
        ref={ref}
        src={video.src}
        poster={video.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-navy-900/60 via-transparent to-transparent" />
      <span className="absolute top-3 right-3 grid size-10 place-items-center rounded-full bg-white/90 text-navy-800 shadow-lg transition-transform group-hover:scale-110">
        <Icon name="play" size={18} className="translate-x-px" />
      </span>
      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-navy-800 backdrop-blur md:bottom-4 md:left-4 md:px-3.5 md:py-2 md:text-[15px]">
        {video.caption}
      </span>
    </button>
  )
}

export function WorkVideos() {
  const [open, setOpen] = useState<WorkVideo | null>(null)
  if (workVideos.length === 0) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <span className="eyebrow text-ocean-600">On the Job</span>
        <h3 className="font-display text-[28px] font-semibold text-navy-800">Watch Our Work</h3>
      </div>

      {/* Phones & tablets: swipeable row. Desktop: one row, landscape clip spans two columns. */}
      <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 md:gap-5 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0">
        {workVideos.map((video, i) => (
          <Reveal
            key={video.src}
            delay={i * 90}
            className={`h-[360px] shrink-0 snap-start md:h-[420px] ${
              video.wide ? 'w-[300px] md:w-[440px] lg:col-span-2 lg:w-auto' : 'w-[205px] md:w-[235px] lg:w-auto'
            }`}
          >
            <VideoCard video={video} onOpen={() => setOpen(video)} />
          </Reveal>
        ))}
      </div>

      <Modal open={open !== null} onClose={() => setOpen(null)} labelledBy="video-caption" variant="bare" className="max-w-4xl">
        {open && (
          <figure className="relative">
            <video
              key={open.src}
              src={open.src}
              poster={open.poster}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="mx-auto max-h-[80svh] w-auto rounded-2xl bg-black"
            />
            <figcaption id="video-caption" className="mt-4 text-center text-lg font-semibold text-white">
              {open.caption}
            </figcaption>
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Close"
              className="absolute -top-3 -right-3 grid size-11 place-items-center rounded-full bg-white text-navy-800 shadow-lg transition-transform hover:scale-110"
            >
              <Icon name="x" size={22} />
            </button>
          </figure>
        )}
      </Modal>
    </div>
  )
}
