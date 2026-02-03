let currentRooms = []

export function setRoomsForAllocation(rooms) {
  currentRooms = Array.isArray(rooms) ? rooms : []
}

/**
 * Allocate the smallest possible room that satisfies the requirements.
 *
 * @param {number} students - Number of students to allocate.
 * @param {boolean} needsAC - Whether AC is required.
 * @param {boolean} needsWashroom - Whether attached washroom is required.
 * @returns {object|null} The allocated room object or null if no room qualifies.
 */
export function AllocateRoom(students, needsAC, needsWashroom) {
  if (!Array.isArray(currentRooms) || currentRooms.length === 0) {
    return null
  }

  const validRooms = currentRooms.filter((room) => {
    if (typeof room.capacity !== 'number' || room.capacity < students) {
      return false
    }

    if (needsAC && !room.hasAC) {
      return false
    }

    if (needsWashroom && !room.hasAttachedWashroom) {
      return false
    }

    return true
  })

  if (validRooms.length === 0) {
    return null
  }

  // Best-fit: smallest capacity that can still accommodate the students.
  // If multiple rooms share the same capacity, use the smallest room number.
  const sorted = validRooms.slice().sort((a, b) => {
    if (a.capacity !== b.capacity) {
      return a.capacity - b.capacity
    }
    return a.roomNo - b.roomNo
  })

  return sorted[0] || null
}

