import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

export default function AttendanceManagementSheet() {

  const [attendance, setAttendance] =
    useState<any[]>([])

  const [businessTrips, setBusinessTrips] =
    useState<any[]>([])

  async function loadAttendance() {

    const { data } = await supabase
      .from('attendance')
      .select(`
        *,
        profiles (
          full_name,
          department
        )
      `)
      .order('created_at', {
        ascending: false
      })

    if (data) {
      setAttendance(data)
    }
  }

  async function loadBusinessTrips() {

    const { data } = await supabase
      .from('business_trip_requests')
      .select(`
        *,
        profiles (
          full_name,
          department
        )
      `)
      .order('created_at', {
        ascending: false
      })

    if (data) {
      setBusinessTrips(data)
    }
  }

  async function approveTrip(id: string) {

    await supabase
      .from('business_trip_requests')
      .update({
        status: 'APPROVED'
      })
      .eq('id', id)

    loadBusinessTrips()
  }

  async function rejectTrip(id: string) {

    await supabase
      .from('business_trip_requests')
      .update({
        status: 'REJECTED'
      })
      .eq('id', id)

    loadBusinessTrips()
  }

  useEffect(() => {

    loadAttendance()

    loadBusinessTrips()

  }, [])

  return (

    <div className="space-y-10">

      {/* CHẤM CÔNG */}
      <div className="bg-white p-5 rounded shadow">

        <h2 className="text-2xl font-bold mb-5">
          Danh sách chấm công
        </h2>

        <table className="w-full border">

          <thead className="bg-gray-100">

            <tr>

              <th className="p-3 border">
                Nhân viên
              </th>

              <th className="p-3 border">
                Phòng ban
              </th>

              <th className="p-3 border">
                Checkin
              </th>

              <th className="p-3 border">
                Checkout
              </th>

              <th className="p-3 border">
                IP
              </th>

            </tr>

          </thead>

          <tbody>

            {attendance.map((item) => (

              <tr key={item.id}>

                <td className="p-3 border">
                  {item.profiles?.full_name}
                </td>

                <td className="p-3 border">
                  {item.profiles?.department}
                </td>

                <td className="p-3 border">
                  {
                    item.checkin_time
                    ?
                    new Date(
                      item.checkin_time
                    ).toLocaleString()
                    :
                    ''
                  }
                </td>

                <td className="p-3 border">
                  {
                    item.checkout_time
                    ?
                    new Date(
                      item.checkout_time
                    ).toLocaleString()
                    :
                    'Chưa checkout'
                  }
                </td>

                <td className="p-3 border">
                  {item.checkin_ip}
                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      {/* CÔNG TÁC */}
      <div className="bg-white p-5 rounded shadow">

        <h2 className="text-2xl font-bold mb-5">
          Đơn công tác
        </h2>

        <table className="w-full border">

          <thead className="bg-gray-100">

            <tr>

              <th className="p-3 border">
                Nhân viên
              </th>

              <th className="p-3 border">
                Nơi công tác
              </th>

              <th className="p-3 border">
                Thời gian
              </th>

              <th className="p-3 border">
                Lý do
              </th>

              <th className="p-3 border">
                Trạng thái
              </th>

              <th className="p-3 border">
                Hành động
              </th>

            </tr>

          </thead>

          <tbody>

            {businessTrips.map((item) => (

              <tr key={item.id}>

                <td className="p-3 border">
                  {item.profiles?.full_name}
                </td>

                <td className="p-3 border">
                  {item.work_location}
                </td>

                <td className="p-3 border">
                  {item.start_date}
                  {' - '}
                  {item.end_date}
                </td>

                <td className="p-3 border">
                  {item.reason}
                </td>

                <td className="p-3 border">
                  {item.status}
                </td>

                <td className="p-3 border">

                  {
                    item.status === 'PENDING'
                    &&
                    <div className="flex gap-3">

                      <button
                        onClick={() =>
                          approveTrip(item.id)
                        }
                        className="
                          bg-green-500
                          text-white
                          px-3
                          py-1
                          rounded
                        "
                      >
                        Duyệt
                      </button>

                      <button
                        onClick={() =>
                          rejectTrip(item.id)
                        }
                        className="
                          bg-red-500
                          text-white
                          px-3
                          py-1
                          rounded
                        "
                      >
                        Từ chối
                      </button>

                    </div>
                  }

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

    </div>
  )
}