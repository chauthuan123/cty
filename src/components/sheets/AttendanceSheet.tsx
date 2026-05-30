import { useEffect, useState } from 'react'

import { supabase } from '../../lib/supabase'

type Props = {
  user: any
}

export default function AttendanceSheet({
  user
}: Props) {

  const [
    todayAttendance,
    setTodayAttendance
  ] = useState<any>(null)

  const [startDate, setStartDate] =
    useState('')

  const [endDate, setEndDate] =
    useState('')

  const [location, setLocation] =
    useState('')

  const [note, setNote] =
    useState('')

  const [
    pendingTrips,
    setPendingTrips
  ] = useState<any[]>([])

  useEffect(() => {

    loadAttendance()

    loadTrips()

  }, [])

  async function loadAttendance() {

    const today =
      new Date()
        .toISOString()
        .split('T')[0]

    const { data } = await supabase
      .from('attendance')
      .select('*')
      .eq('user_id', user.id)
      .eq('work_date', today)
      .maybeSingle()

    if (data) {
      setTodayAttendance(data)
    }
  }

  async function loadTrips() {

    const { data } = await supabase
      .from('business_trip_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', {
        ascending: false
      })

    if (data) {
      setPendingTrips(data)
    }
  }

  async function checkIn() {

    const today =
      new Date()
        .toISOString()
        .split('T')[0]

    const now =
      new Date()
        .toISOString()

    const { error } = await supabase
      .from('attendance')
      .insert([
        {
          user_id: user.id,
          work_date: today,
          check_in: now,
          status: 'PRESENT'
        }
      ])

    if (error) {
      alert(error.message)
      return
    }

    alert('Check-in thành công')

    loadAttendance()
  }

  async function checkOut() {

    const now =
      new Date()
        .toISOString()

    const { error } = await supabase
      .from('attendance')
      .update({
        check_out: now
      })
      .eq('id', todayAttendance.id)

    if (error) {
      alert(error.message)
      return
    }

    alert('Check-out thành công')

    loadAttendance()
  }

  async function createBusinessTrip() {

    const { error } = await supabase
      .from('business_trip_requests')
      .insert([
        {
          user_id: user.id,
          start_date: startDate,
          end_date: endDate,
          location: location,
          note: note,
          status: 'PENDING'
        }
      ])

    if (error) {
      alert(error.message)
      return
    }

    alert('Đã gửi yêu cầu công tác')

    setStartDate('')
    setEndDate('')
    setLocation('')
    setNote('')

    loadTrips()
  }

  return (

    <div className="space-y-10">

      {/* CHẤM CÔNG */}

      <div className="
        bg-white
        p-6
        rounded
        shadow
      ">

        <h2 className="
          text-2xl
          font-bold
          mb-5
        ">
          Chấm công hôm nay
        </h2>

        <div className="flex gap-5">

          <button
            onClick={checkIn}
            disabled={todayAttendance}
            className="
              bg-green-500
              text-white
              px-6
              py-3
              rounded
            "
          >
            Check-in
          </button>

          <button
            onClick={checkOut}
            disabled={
              !todayAttendance
              ||
              todayAttendance?.check_out
            }
            className="
              bg-red-500
              text-white
              px-6
              py-3
              rounded
            "
          >
            Check-out
          </button>

        </div>

      </div>

      {/* ĐI CÔNG TÁC */}

      <div className="
        bg-white
        p-6
        rounded
        shadow
      ">

        <h2 className="
          text-2xl
          font-bold
          mb-5
        ">
          Đăng ký công tác
        </h2>

        <div className="
          grid
          grid-cols-2
          gap-5
        ">

          <input
            type="date"
            value={startDate}
            onChange={(e) =>
              setStartDate(
                e.target.value
              )
            }
            className="
              border
              p-3
              rounded
            "
          />

          <input
            type="date"
            value={endDate}
            onChange={(e) =>
              setEndDate(
                e.target.value
              )
            }
            className="
              border
              p-3
              rounded
            "
          />

          <input
            placeholder="Nơi công tác"
            value={location}
            onChange={(e) =>
              setLocation(
                e.target.value
              )
            }
            className="
              border
              p-3
              rounded
            "
          />

          <input
            placeholder="Nội dung công tác"
            value={note}
            onChange={(e) =>
              setNote(
                e.target.value
              )
            }
            className="
              border
              p-3
              rounded
            "
          />

        </div>

        <button
          onClick={createBusinessTrip}
          className="
            mt-5
            bg-blue-500
            text-white
            px-6
            py-3
            rounded
          "
        >
          Gửi yêu cầu
        </button>

      </div>

      {/* DANH SÁCH */}

      <div className="
        bg-white
        p-6
        rounded
        shadow
      ">

        <h2 className="
          text-2xl
          font-bold
          mb-5
        ">
          Danh sách công tác
        </h2>

        <div className="space-y-3">

          {
            pendingTrips.map((item) => (

              <div
                key={item.id}
                className="
                  border
                  p-4
                  rounded
                "
              >

                <p>
                  Từ:
                  {' '}
                  {item.start_date}
                </p>

                <p>
                  Đến:
                  {' '}
                  {item.end_date}
                </p>

                <p>
                  Địa điểm:
                  {' '}
                  {item.location}
                </p>

                <p>
                  Nội dung:
                  {' '}
                  {item.note}
                </p>

                <p>
                  Trạng thái:
                  {' '}
                  <b>
                    {item.status}
                  </b>
                </p>

              </div>

            ))
          }

        </div>

      </div>

    </div>
  )
}