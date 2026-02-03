import { useMemo, useState } from 'react'
import './App.css'
import { AllocateRoom, setRoomsForAllocation } from './utils/allocation.js'

const initialRooms = []

function App() {
  const [rooms, setRooms] = useState(initialRooms)

  const [addRoomForm, setAddRoomForm] = useState({
    roomNo: '',
    capacity: '',
    hasAC: false,
    hasAttachedWashroom: false,
  })
  const [addRoomError, setAddRoomError] = useState('')

  const [filterForm, setFilterForm] = useState({
    minCapacity: '',
    acRequired: 'no', // "yes" = must have AC, "no" = AC not required
    washroomRequired: 'no', // "yes" = must have washroom, "no" = not required
  })

  const [allocationForm, setAllocationForm] = useState({
    students: '',
    needsAC: 'no',
    needsWashroom: 'no',
  })
  const [allocationResult, setAllocationResult] = useState(null)
  const [allocationError, setAllocationError] = useState('')

  // Keep allocation helper in sync with current rooms
  setRoomsForAllocation(rooms)

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const minCapacity = Number(filterForm.minCapacity)
      if (!Number.isNaN(minCapacity) && minCapacity > 0 && room.capacity < minCapacity) {
        return false
      }

      if (filterForm.acRequired === 'yes' && !room.hasAC) {
        return false
      }

      if (filterForm.washroomRequired === 'yes' && !room.hasAttachedWashroom) {
        return false
      }

      return true
    })
  }, [rooms, filterForm])

  const handleAddRoomChange = (event) => {
    const { name, type, value, checked } = event.target
    setAddRoomForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  const handleAddRoomSubmit = (event) => {
    event.preventDefault()
    setAddRoomError('')

    const roomNo = Number(addRoomForm.roomNo)
    const capacity = Number(addRoomForm.capacity)

    if (!Number.isInteger(roomNo) || roomNo <= 0) {
      setAddRoomError('Room number must be a positive integer.')
      return
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
      setAddRoomError('Capacity must be a positive integer greater than 0.')
      return
    }

    const roomExists = rooms.some((room) => room.roomNo === roomNo)
    if (roomExists) {
      setAddRoomError(`Room ${roomNo} already exists. Room number must be unique.`)
      return
    }

    const nextRooms = [
      ...rooms,
      {
        roomNo,
        capacity,
        hasAC: addRoomForm.hasAC,
        hasAttachedWashroom: addRoomForm.hasAttachedWashroom,
      },
    ].sort((a, b) => a.roomNo - b.roomNo)

    setRooms(nextRooms)
    setAddRoomForm({
      roomNo: '',
      capacity: '',
      hasAC: false,
      hasAttachedWashroom: false,
    })
  }

  const handleFilterChange = (event) => {
    const { name, value } = event.target
    setFilterForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleAllocationChange = (event) => {
    const { name, value } = event.target
    setAllocationForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleAllocateSubmit = (event) => {
    event.preventDefault()
    setAllocationError('')
    setAllocationResult(null)

    const students = Number(allocationForm.students)
    if (!Number.isInteger(students) || students <= 0) {
      setAllocationError('Number of students must be a positive integer.')
      return
    }

    if (rooms.length === 0) {
      setAllocationError('No rooms available. Please add at least one room first.')
      return
    }

    const needsAC = allocationForm.needsAC === 'yes'
    const needsWashroom = allocationForm.needsWashroom === 'yes'

    const result = AllocateRoom(students, needsAC, needsWashroom)

    if (!result) {
      setAllocationError('No room available')
      return
    }

    setAllocationResult({
      students,
      room: result,
      needsAC,
      needsWashroom,
    })
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <div>
          <h1>Smart Hostel Room Allocation</h1>
          <p className="app-subtitle">
            Manage rooms, search by requirements, and automatically allocate the best-fit room.
          </p>
        </div>
      </header>

      <main className="app-layout">
        <section className="panel">
          <h2 className="panel-title">Add Room</h2>
          <form className="form" onSubmit={handleAddRoomSubmit} noValidate>
            <div className="form-row">
              <label htmlFor="roomNo">Room number</label>
              <input
                id="roomNo"
                name="roomNo"
                type="number"
                value={addRoomForm.roomNo}
                onChange={handleAddRoomChange}
                min="1"
                required
              />
            </div>
            <div className="form-row">
              <label htmlFor="capacity">Capacity (max students)</label>
              <input
                id="capacity"
                name="capacity"
                type="number"
                value={addRoomForm.capacity}
                onChange={handleAddRoomChange}
                min="1"
                required
              />
            </div>
            <div className="form-row form-row-inline">
              <label className="checkbox">
                <input
                  type="checkbox"
                  name="hasAC"
                  checked={addRoomForm.hasAC}
                  onChange={handleAddRoomChange}
                />
                <span>Has AC</span>
              </label>
              <label className="checkbox">
                <input
                  type="checkbox"
                  name="hasAttachedWashroom"
                  checked={addRoomForm.hasAttachedWashroom}
                  onChange={handleAddRoomChange}
                />
                <span>Attached washroom</span>
              </label>
            </div>
            {addRoomError && <p className="error-text">{addRoomError}</p>}
            <button type="submit" className="primary-button">
              Add room
            </button>
          </form>
        </section>

        <section className="panel">
          <h2 className="panel-title">Search & Allocate</h2>

          <div className="panel-section">
            <h3 className="section-title">Search / Filter rooms</h3>
            <form className="form form-inline">
              <div className="form-row">
                <label htmlFor="minCapacity">Minimum capacity</label>
                <input
                  id="minCapacity"
                  name="minCapacity"
                  type="number"
                  value={filterForm.minCapacity}
                  onChange={handleFilterChange}
                  min="0"
                  placeholder="Any"
                />
              </div>
              <div className="form-row">
                <label htmlFor="acRequired">AC required</label>
                <select
                  id="acRequired"
                  name="acRequired"
                  value={filterForm.acRequired}
                  onChange={handleFilterChange}
                >
                  <option value="no">No (does not matter)</option>
                  <option value="yes">Yes</option>
                </select>
              </div>
              <div className="form-row">
                <label htmlFor="washroomRequired">Attached washroom required</label>
                <select
                  id="washroomRequired"
                  name="washroomRequired"
                  value={filterForm.washroomRequired}
                  onChange={handleFilterChange}
                >
                  <option value="no">No (does not matter)</option>
                  <option value="yes">Yes</option>
                </select>
              </div>
            </form>
            <p className="helper-text">
              Filtered rooms are shown in the table below. Filters apply immediately as you type.
            </p>
          </div>

          <div className="panel-section">
            <h3 className="section-title">Allocate room</h3>
            <form className="form form-inline" onSubmit={handleAllocateSubmit} noValidate>
              <div className="form-row">
                <label htmlFor="students">Number of students</label>
                <input
                  id="students"
                  name="students"
                  type="number"
                  value={allocationForm.students}
                  onChange={handleAllocationChange}
                  min="1"
                  required
                />
              </div>
              <div className="form-row">
                <label htmlFor="needsAC">AC required</label>
                <select
                  id="needsAC"
                  name="needsAC"
                  value={allocationForm.needsAC}
                  onChange={handleAllocationChange}
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </div>
              <div className="form-row">
                <label htmlFor="needsWashroom">Attached washroom required</label>
                <select
                  id="needsWashroom"
                  name="needsWashroom"
                  value={allocationForm.needsWashroom}
                  onChange={handleAllocationChange}
                >
                  <option value="no">No</option>
                  <option value="yes">Yes</option>
                </select>
              </div>
              <button type="submit" className="primary-button">
                Allocate best-fit room
              </button>
            </form>
          </div>
        </section>
      </main>

      <section className="panel panel-full">
        <div className="panel-header">
          <h2 className="panel-title">Room listing</h2>
          <p className="helper-text">
            All rooms are shown here. Filtered results are highlighted below the header.
          </p>
        </div>

        <div className="tables-wrapper">
          <div className="table-block">
            <h3 className="section-title">All rooms</h3>
            {rooms.length === 0 ? (
              <p className="empty-state">No rooms added yet. Use the form on the left to add one.</p>
            ) : (
              <RoomTable rooms={rooms} />
            )}
          </div>

          <div className="table-block">
            <h3 className="section-title">Filtered rooms</h3>
            {filteredRooms.length === 0 ? (
              <p className="empty-state">
                No rooms match the current filters. Try relaxing the requirements.
              </p>
            ) : (
              <RoomTable rooms={filteredRooms} />
            )}
          </div>
        </div>
      </section>

      <section className="panel panel-full">
        <h2 className="panel-title">Allocation result</h2>
        {allocationError && <p className="error-text">{allocationError}</p>}
        {!allocationError && !allocationResult && (
          <p className="helper-text">
            Submit an allocation request to see the result here.
          </p>
        )}
        {allocationResult && !allocationError && (
          <div className="allocation-result">
            <p className="allocation-summary">
              Allocated room <strong>{allocationResult.room.roomNo}</strong> for{' '}
              <strong>{allocationResult.students}</strong> student
              {allocationResult.students > 1 ? 's' : ''}.
            </p>
            <ul className="allocation-details">
              <li>
                Capacity: <strong>{allocationResult.room.capacity}</strong>
              </li>
              <li>
                AC: <strong>{allocationResult.room.hasAC ? 'Yes' : 'No'}</strong> (
                {allocationResult.needsAC ? 'required' : 'not required'})
              </li>
              <li>
                Attached washroom:{' '}
                <strong>{allocationResult.room.hasAttachedWashroom ? 'Yes' : 'No'}</strong> (
                {allocationResult.needsWashroom ? 'required' : 'not required'})
              </li>
            </ul>
          </div>
        )}
      </section>
    </div>
  )
}

function RoomTable({ rooms }) {
  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>Room no.</th>
            <th>Capacity</th>
            <th>AC</th>
            <th>Attached washroom</th>
          </tr>
        </thead>
        <tbody>
          {rooms.map((room) => (
            <tr key={room.roomNo}>
              <td>{room.roomNo}</td>
              <td>{room.capacity}</td>
              <td>{room.hasAC ? 'Yes' : 'No'}</td>
              <td>{room.hasAttachedWashroom ? 'Yes' : 'No'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default App
