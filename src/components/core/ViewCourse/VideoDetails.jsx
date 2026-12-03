import React, { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useLocation, useNavigate, useParams } from "react-router-dom"
import { BookmarkPlus, Clock, StickyNote, Trash2 } from "lucide-react"

import { markLectureAsComplete } from "../../../services/operations/courseDetailsAPI"
import IconBtn from "../../common/IconBtn"

function formatTimestamp(seconds = 0) {
  const total = Math.max(0, Math.floor(seconds))
  const hrs = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = total % 60
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

const VideoDetails = () => {
  const { courseId, sectionId, subSectionId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const playerRef = useRef(null)
  const dispatch = useDispatch()
  const { token } = useSelector((state) => state.auth)
  const { courseSectionData, courseEntireData, completedLectures } =
    useSelector((state) => state.viewCourse)

  const [videoData, setVideoData] = useState([])
  const [videoEnded, setVideoEnded] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resumedFrom, setResumedFrom] = useState(null)
  const [notes, setNotes] = useState([])
  const [noteInput, setNoteInput] = useState("")
  const lastSavedTimeRef = useRef(0)

  const positionStorageKey = `edunexa_video_pos_${courseId}_${subSectionId}`
  const notesStorageKey = `edunexa_notes_${courseId}_${subSectionId}`

  useEffect(() => {
    setResumedFrom(null)
    lastSavedTimeRef.current = 0
    try {
      const savedNotes = localStorage.getItem(notesStorageKey)
      setNotes(savedNotes ? JSON.parse(savedNotes) : [])
    } catch {
      setNotes([])
    }
  }, [notesStorageKey])

  useEffect(() => {
    ;(() => {
      if (!courseSectionData.length) return
      if (!courseId && !sectionId && !subSectionId) {
        navigate(`/dashboard/enrolled-courses`)
        return
      }
      const filteredData = courseSectionData.filter(
        (course) => course._id === sectionId
      )
      const filteredVideoData = filteredData?.[0]?.subSection.filter(
        (data) => data._id === subSectionId
      )
      setVideoData(filteredVideoData?.[0])
      setVideoEnded(false)
    })()
  }, [courseSectionData, courseEntireData, location.pathname, courseId, sectionId, subSectionId, navigate])

  const isFirstVideo = () => {
    const currentSectionIndx = courseSectionData.findIndex(
      (data) => data._id === sectionId
    )
    const currentSubSectionIndx = courseSectionData[
      currentSectionIndx
    ]?.subSection.findIndex((data) => data._id === subSectionId)

    if (currentSectionIndx === 0 && currentSubSectionIndx === 0) {
      return true
    }
    return false
  }

  const isLastVideo = () => {
    const currentSectionIndx = courseSectionData.findIndex(
      (data) => data._id === sectionId
    )
    const noOfSubsections =
      courseSectionData[currentSectionIndx]?.subSection.length
    const currentSubSectionIndx = courseSectionData[
      currentSectionIndx
    ]?.subSection.findIndex((data) => data._id === subSectionId)

    if (
      currentSectionIndx === courseSectionData.length - 1 &&
      currentSubSectionIndx === noOfSubsections - 1
    ) {
      return true
    }
    return false
  }

  const goToNextVideo = () => {
    const currentSectionIndx = courseSectionData.findIndex(
      (data) => data._id === sectionId
    )
    const noOfSubsections =
      courseSectionData[currentSectionIndx]?.subSection.length
    const currentSubSectionIndx = courseSectionData[
      currentSectionIndx
    ]?.subSection.findIndex((data) => data._id === subSectionId)

    if (currentSubSectionIndx !== noOfSubsections - 1) {
      const nextSubSectionId =
        courseSectionData[currentSectionIndx].subSection[
          currentSubSectionIndx + 1
        ]._id
      navigate(
        `/view-course/${courseId}/section/${sectionId}/sub-section/${nextSubSectionId}`
      )
    } else {
      const nextSectionId = courseSectionData[currentSectionIndx + 1]._id
      const nextSubSectionId =
        courseSectionData[currentSectionIndx + 1].subSection[0]._id
      navigate(
        `/view-course/${courseId}/section/${nextSectionId}/sub-section/${nextSubSectionId}`
      )
    }
  }

  const goToPrevVideo = () => {
    const currentSectionIndx = courseSectionData.findIndex(
      (data) => data._id === sectionId
    )
    const currentSubSectionIndx = courseSectionData[
      currentSectionIndx
    ]?.subSection.findIndex((data) => data._id === subSectionId)

    if (currentSubSectionIndx !== 0) {
      const prevSubSectionId =
        courseSectionData[currentSectionIndx].subSection[
          currentSubSectionIndx - 1
        ]._id
      navigate(
        `/view-course/${courseId}/section/${sectionId}/sub-section/${prevSubSectionId}`
      )
    } else {
      const prevSectionId = courseSectionData[currentSectionIndx - 1]._id
      const prevSubSectionLength =
        courseSectionData[currentSectionIndx - 1].subSection.length
      const prevSubSectionId =
        courseSectionData[currentSectionIndx - 1].subSection[
          prevSubSectionLength - 1
        ]._id
      navigate(
        `/view-course/${courseId}/section/${prevSectionId}/sub-section/${prevSubSectionId}`
      )
    }
  }

  const handleLoadedMetadata = () => {
    const player = playerRef.current
    if (!player) return
    try {
      const saved = parseFloat(localStorage.getItem(positionStorageKey) || "0")
      if (saved > 5 && player.duration && saved < player.duration - 5) {
        player.currentTime = saved
        setResumedFrom(formatTimestamp(saved))
      }
    } catch {
      // Ignore storage errors
    }
  }

  const handleTimeUpdate = () => {
    const player = playerRef.current
    if (!player) return
    const current = player.currentTime
    if (Math.abs(current - lastSavedTimeRef.current) >= 2) {
      lastSavedTimeRef.current = current
      try {
        localStorage.setItem(positionStorageKey, String(Math.floor(current)))
      } catch {
        // Ignore storage errors
      }
    }
  }

  const handleVideoEnded = () => {
    setVideoEnded(true)
    try {
      localStorage.removeItem(positionStorageKey)
    } catch {
      // Ignore storage errors
    }
  }

  const handleAddNote = (e) => {
    e.preventDefault()
    const trimmed = noteInput.trim()
    if (!trimmed) return
    const timestamp = Math.floor(playerRef.current?.currentTime || 0)
    const newNote = {
      id: Date.now().toString(),
      timestamp,
      text: trimmed,
      createdAt: new Date().toISOString(),
    }
    const updated = [newNote, ...notes]
    setNotes(updated)
    setNoteInput("")
    try {
      localStorage.setItem(notesStorageKey, JSON.stringify(updated))
    } catch {
      // Ignore storage errors
    }
  }

  const handleDeleteNote = (noteId) => {
    const updated = notes.filter((n) => n.id !== noteId)
    setNotes(updated)
    try {
      localStorage.setItem(notesStorageKey, JSON.stringify(updated))
    } catch {
      // Ignore storage errors
    }
  }

  const handleJumpToTimestamp = (seconds) => {
    const player = playerRef.current
    if (!player) return
    player.currentTime = seconds
    player.play()
    setVideoEnded(false)
  }

  const handleLectureCompletion = async () => {
    setLoading(true)
    await markLectureAsComplete(
      {
        courseId: courseId,
        subSectionId: subSectionId,
      },
      token,
      dispatch
    )
    setLoading(false)
  }

  return (
    <div className="flex flex-col gap-5 text-white">
      {!videoData ? (
        <div className="h-[400px] grid place-items-center text-richblack-200">
          No Data Found
        </div>
      ) : (
        <div className="relative aspect-video w-full rounded-md overflow-hidden bg-richblack-800">
          <video
            ref={playerRef}
            src={videoData?.videoUrl}
            controls
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            className="h-full w-full object-cover"
          />

          {resumedFrom && !videoEnded && (
            <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 rounded-full bg-richblack-900/85 border border-richblack-600 px-3 py-1 text-xs text-yellow-50 backdrop-blur-sm">
              <Clock className="h-3.5 w-3.5" />
              <span>Resumed from {resumedFrom}</span>
            </div>
          )}

          {videoEnded && (
            <div
              style={{
                backgroundImage:
                  "linear-gradient(to top, rgb(0, 0, 0), rgba(0,0,0,0.7), rgba(0,0,0,0.5))",
              }}
              className="full absolute inset-0 z-[100] grid h-full place-content-center font-inter"
            >
              {!completedLectures.includes(subSectionId) && (
                <IconBtn
                  disabled={loading}
                  onclick={() => handleLectureCompletion()}
                  text={!loading ? "Mark As Completed" : "Loading..."}
                  customClasses="text-xl max-w-max px-4 mx-auto"
                />
              )}

              <IconBtn
                disabled={loading}
                onclick={() => {
                  if (playerRef?.current) {
                    playerRef?.current?.play()
                    setVideoEnded(false)
                  }
                }}
                text="Re-watch"
                customClasses="text-xl max-w-max px-4 mx-auto mt-2"
              />

              <div className="mt-10 flex min-w-[250px] justify-center gap-x-4 text-xl">
                {!isFirstVideo() && (
                  <button
                    disabled={loading}
                    onClick={goToPrevVideo}
                    className="blackButton"
                  >
                    Prev
                  </button>
                )}
                {!isLastVideo() && (
                  <button
                    disabled={loading}
                    onClick={goToNextVideo}
                    className="blackButton"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <h1 className="mt-4 text-3xl font-semibold">{videoData?.title}</h1>
      <p className="pt-2 pb-4 text-richblack-200">{videoData?.description}</p>

      {/* Timestamped Lecture Notes */}
      <div className="mb-8 rounded-xl border border-richblack-700 bg-richblack-800 p-5">
        <div className="flex items-center gap-2 text-lg font-semibold text-richblack-5">
          <StickyNote className="h-5 w-5 text-yellow-50" />
          <h2>Lecture Notes</h2>
        </div>

        <form onSubmit={handleAddNote} className="mt-4 flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={noteInput}
            onChange={(e) => setNoteInput(e.target.value)}
            placeholder="Write a note at the current timestamp..."
            className="flex-1 rounded-lg border border-richblack-600 bg-richblack-700 px-4 py-2.5 text-sm text-richblack-5 placeholder-richblack-400 outline-none focus:border-yellow-50"
          />
          <button
            type="submit"
            className="flex items-center justify-center gap-2 rounded-lg bg-yellow-50 px-4 py-2.5 text-sm font-semibold text-richblack-900 hover:bg-yellow-100 transition"
          >
            <BookmarkPlus className="h-4 w-4" />
            Save Note
          </button>
        </form>

        {notes.length > 0 ? (
          <ul className="mt-4 space-y-2.5">
            {notes.map((note) => (
              <li
                key={note.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-richblack-700 bg-richblack-900/60 px-4 py-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => handleJumpToTimestamp(note.timestamp)}
                    className="mt-0.5 shrink-0 rounded bg-yellow-50/15 px-2 py-0.5 font-mono text-xs font-semibold text-yellow-50 hover:bg-yellow-50/25 transition"
                    title="Jump to timestamp"
                  >
                    {formatTimestamp(note.timestamp)}
                  </button>
                  <p className="text-sm text-richblack-100">{note.text}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteNote(note.id)}
                  className="text-richblack-400 hover:text-pink-200 transition"
                  aria-label="Delete note"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs text-richblack-400">
            No notes yet for this lecture. Pause or play and save a note to jump back anytime.
          </p>
        )}
      </div>
    </div>
  )
}

export default VideoDetails

