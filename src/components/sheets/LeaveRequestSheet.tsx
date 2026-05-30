import { useEffect, useState } from 'react'

import { supabase } from '../../lib/supabase'

import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import { saveAs } from 'file-saver'

type Props = {
  user: any
  profile: any
}

export default function LeaveRequestSheet({
  user,
  profile
}: Props) {

  const [leaveType, setLeaveType] =
    useState('')

  const [startDate, setStartDate] =
    useState('')

  const [endDate, setEndDate] =
    useState('')

  const [reason, setReason] =
    useState('')

  const [
    attachmentUrl,
    setAttachmentUrl
  ] = useState('')

  const [requests, setRequests] =
    useState<any[]>([])

  useEffect(() => {

    loadRequests()

  }, [])

  async function loadRequests() {

    const { data } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', {
        ascending: false
      })

    if (data) {
      setRequests(data)
    }
  }

  async function uploadFile(
    e: any
  ) {

    const file = e.target.files[0]

    if (!file) return

    const fileName =
      `${user.id}-${Date.now()}-${file.name}`

    const { error } =
      await supabase.storage
        .from('leave-files')
        .upload(fileName, file)

    if (error) {
      alert(error.message)
      return
    }

    const {
      data: { publicUrl }
    } = supabase.storage
      .from('leave-files')
      .getPublicUrl(fileName)

    setAttachmentUrl(publicUrl)

    alert('Upload file thành công')
  }

  async function createRequest() {

    if (
      !leaveType ||
      !startDate ||
      !endDate
    ) {

      alert('Nhập đầy đủ thông tin')
      return
    }

    const { error } = await supabase
      .from('leave_requests')
      .insert([
        {
          user_id: user.id,
          leave_type: leaveType,
          start_date: startDate,
          end_date: endDate,
          reason: reason,
          attachment_url: attachmentUrl,
          status: 'PENDING'
        }
      ])

    if (error) {
      alert(error.message)
      return
    }

    alert('Đã gửi đơn nghỉ phép')

    setLeaveType('')
    setStartDate('')
    setEndDate('')
    setReason('')
    setAttachmentUrl('')

    loadRequests()
  }

  async function cancelRequest(
  id: string
) {

  const confirmCancel =
    confirm(
      'Bạn muốn thu hồi đơn này?'
    )

  if (!confirmCancel) return

  const { error } =
    await supabase
      .from('leave_requests')
      .update({
        status: 'CANCELLED'
      })
      .eq('id', id)

  if (error) {

    alert(error.message)
    return

  }

  alert('Đã thu hồi đơn')

  loadRequests()
}

  function getLeaveTypeName(
    type: string
  ) {

    switch (type) {

      case 'ANNUAL':
        return 'Nghỉ phép năm'

      case 'SICK':
        return 'Nghỉ ốm'

      case 'UNPAID':
        return 'Nghỉ không lương'

      case 'MATERNITY':
        return 'Nghỉ thai sản'

      default:
        return type
    }
  }
function formatDateVN(
  date: string
) {

  if (!date) return ''

  const d = new Date(date)

  const day =
    String(d.getDate())
      .padStart(2, '0')

  const month =
    String(d.getMonth() + 1)
      .padStart(2, '0')

  const year =
    d.getFullYear()

  return `${day}/${month}/${year}`
}
  async function exportWord(
    item: any
  ) {

    try {

      const response =
        await fetch(
          '/templates/don-nghi-phep-template.docx'
        )

      const content =
        await response.arrayBuffer()

      const zip =
        new PizZip(content)

      const doc =
        new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true
        })

      doc.render({
        full_name: profile?.full_name || '',
        department: profile?.department || '',
        position: profile?.position || '',
        leave_type: getLeaveTypeName(item.leave_type),
        start_date: formatDateVN(item.start_date),
        end_date: formatDateVN(item.end_date),
        reason: item.reason || ''
      })

      const blob =
        doc.getZip().generate({

          type: 'blob',

          mimeType:
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

        })

      saveAs(
        blob,
        'don-xin-nghi-phep.docx'
      )

    } catch (err) {

      console.error(err)

      alert(
        'Lỗi export Word'
      )
    }
  }
function getStatusName(
  status: string
) {

  switch (status) {

    case 'PENDING':
      return 'Chờ duyệt'

    case 'APPROVED':
      return 'Đã duyệt'

    case 'REJECTED':
      return 'Từ chối'

    case 'CANCELLED':
      return 'Đã hủy'

    default:
      return status
  }
}
  return (

    <div className="
      space-y-8
    ">

      {/* FORM */}

      <div className="
        bg-white
        rounded-3xl
        shadow-sm
        border
        border-gray-100
        overflow-hidden
      ">

        <div className="
          bg-gradient-to-r
          from-blue-600
          to-indigo-600
          p-8
          text-white
        ">

          <h2 className="
            text-3xl
            font-bold
          ">
            Đơn nghỉ phép
          </h2>

          <p className="
            mt-2
            text-blue-100
          ">
            Tạo và gửi yêu cầu nghỉ phép
          </p>

        </div>

        <div className="
          p-8
        ">

          <div className="
            grid
            grid-cols-2
            gap-6
          ">

            <div>

              <label className="
                block
                mb-2
                text-sm
                font-semibold
                text-gray-700
              ">
                Loại phép
              </label>

              <select
                value={leaveType}
                onChange={(e) =>
                  setLeaveType(
                    e.target.value
                  )
                }
                className="
                  w-full
                  border
                  border-gray-200
                  rounded-2xl
                  p-4
                  outline-none
                  focus:border-blue-500
                "
              >

                <option value="">
                  Chọn loại phép
                </option>

                <option value="ANNUAL">
                  Nghỉ phép năm
                </option>

                <option value="SICK">
                  Nghỉ ốm
                </option>

                <option value="UNPAID">
                  Nghỉ không lương
                </option>

                <option value="MATERNITY">
                  Nghỉ thai sản
                </option>

              </select>

            </div>

            <div>

              <label className="
                block
                mb-2
                text-sm
                font-semibold
                text-gray-700
              ">
                Từ ngày
              </label>

              <input
                type="date"
                value={startDate}
                onChange={(e) =>
                  setStartDate(
                    e.target.value
                  )
                }
                className="
                  w-full
                  border
                  border-gray-200
                  rounded-2xl
                  p-4
                  outline-none
                  focus:border-blue-500
                "
              />

            </div>

            <div>

              <label className="
                block
                mb-2
                text-sm
                font-semibold
                text-gray-700
              ">
                Đến ngày
              </label>

              <input
                type="date"
                value={endDate}
                onChange={(e) =>
                  setEndDate(
                    e.target.value
                  )
                }
                className="
                  w-full
                  border
                  border-gray-200
                  rounded-2xl
                  p-4
                  outline-none
                  focus:border-blue-500
                "
              />

            </div>

            <div>

              <label className="
                block
                mb-2
                text-sm
                font-semibold
                text-gray-700
              ">
                Lý do nghỉ
              </label>

              <input
                placeholder="Nhập lý do nghỉ phép"
                value={reason}
                onChange={(e) =>
                  setReason(
                    e.target.value
                  )
                }
                className="
                  w-full
                  border
                  border-gray-200
                  rounded-2xl
                  p-4
                  outline-none
                  focus:border-blue-500
                "
              />

            </div>

            <div className="
              col-span-2
            ">

              <label className="
                block
                mb-2
                text-sm
                font-semibold
                text-gray-700
              ">
                File đính kèm
              </label>

              <input
                type="file"
                onChange={uploadFile}
                className="
                  w-full
                  border
                  border-dashed
                  border-gray-300
                  rounded-2xl
                  p-4
                  bg-gray-50
                "
              />

              {
                attachmentUrl && (

                  <div className="
                    mt-3
                    inline-flex
                    items-center
                    gap-2
                    bg-green-100
                    text-green-700
                    px-4
                    py-2
                    rounded-full
                    text-sm
                    font-semibold
                  ">
                    ✓ Đã upload file
                  </div>

                )
              }

            </div>

          </div>

          <button
            onClick={createRequest}
            className="
              mt-8
              bg-blue-600
              hover:bg-blue-700
              text-white
              px-8
              py-4
              rounded-2xl
              font-semibold
              transition-all
            "
          >
            Gửi đơn nghỉ phép
          </button>

        </div>

      </div>

      {/* LIST */}

      <div className="
        bg-white
        rounded-3xl
        shadow-sm
        border
        border-gray-100
        p-8
      ">

        <div className="
          flex
          items-center
          justify-between
          mb-8
        ">

          <div>

            <h2 className="
              text-3xl
              font-bold
            ">
              Danh sách đơn
            </h2>

            <p className="
              text-gray-500
              mt-1
            ">
              Theo dõi trạng thái duyệt đơn
            </p>

          </div>

        </div>

        <div className="
          space-y-5
        ">

          {
            requests.map((item) => (

              <div
                key={item.id}
                className="
                  border
                  border-gray-200
                  rounded-3xl
                  p-6
                  hover:shadow-md
                  transition-all
                "
              >

                <div className="
                  flex
                  items-start
                  justify-between
                ">

                  <div>

                    <div className="
                      text-xl
                      font-bold
                      mb-2
                    ">
                      {
                        getLeaveTypeName(
                          item.leave_type
                        )
                      }
                    </div>

                    <div className="
                      text-gray-600
                      space-y-1
                    ">

                      <p>
                        Từ ngày:
                        {' '}
                        <b>
                          {item.start_date}
                        </b>
                      </p>

                      <p>
                        Đến ngày:
                        {' '}
                        <b>
                          {item.end_date}
                        </b>
                      </p>

                    </div>

                  </div>

                  <div>

                   <span
  className={`
    px-3
    py-1
    rounded-full
    text-sm
    font-semibold

    ${
      item.status === 'APPROVED'
        ? 'bg-green-100 text-green-700'
        : item.status === 'REJECTED'
        ? 'bg-red-100 text-red-700'
        : item.status === 'CANCELLED'
        ? 'bg-gray-200 text-gray-700'
        : 'bg-yellow-100 text-yellow-700'
    }
  `}
>
                     {
  getStatusName(
    item.status
  )
}
                    </span>

                  </div>

                </div>

                <div className="
                  mt-5
                ">

                  <div className="
                    text-sm
                    font-semibold
                    text-gray-500
                    mb-2
                  ">
                    Lý do nghỉ
                  </div>

                  <div className="
                    bg-gray-50
                    border
                    rounded-2xl
                    p-4
                    text-gray-700
                  ">
                    {item.reason || 'Không có'}
                  </div>

                </div>

                {
                  item.attachment_url && (

                    <a
                      href={
                        item.attachment_url
                      }
                      target="_blank"
                      className="
                        inline-flex
                        mt-4
                        text-blue-600
                        font-semibold
                      "
                    >
                      Xem file đính kèm
                    </a>

                  )
                }

                <div className="
                  flex
                  gap-3
                  mt-6
                ">

                  {
                    item.status ===
                    'PENDING'
                    &&
                    (
                      <button
                        onClick={() =>
                          cancelRequest(
                            item.id
                          )
                        }
                        className="
                          bg-red-500
                          hover:bg-red-600
                          text-white
                          px-5
                          py-3
                          rounded-2xl
                          font-semibold
                        "
                      >
                        Thu hồi đơn
                      </button>
                    )
                  }

                  <button
                    onClick={() =>
                      exportWord(item)
                    }
                    className="
                      bg-green-600
                      hover:bg-green-700
                      text-white
                      px-5
                      py-3
                      rounded-2xl
                      font-semibold
                    "
                  >
                    Export Word
                  </button>

                </div>

              </div>

            ))
          }

        </div>

      </div>

    </div>
  )
}