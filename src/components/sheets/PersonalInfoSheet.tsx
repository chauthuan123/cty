import { supabase } from '../../lib/supabase'

type Props = {
  user: any
  profile: any
  setProfile: any
  pendingRequest?: boolean
}

export default function PersonalInfoSheet({
  user,
  profile,
  setProfile,
  pendingRequest
}: Props) {

  const canEditJobInfo =
    profile?.role === 'HR'
    ||
    profile?.role === 'BAN_GIAM_DOC'

  function handleChange(
    field: string,
    value: any
  ) {

    setProfile({
      ...profile,
      [field]: value
    })
  }

  async function saveProfile() {

    const updateData = {
      full_name: profile?.full_name,
      avatar_url: profile?.avatar_url,

      gender: profile?.gender,
      birth_date: profile?.birth_date,
      birth_place: profile?.birth_place,
      nationality: profile?.nationality,
      ethnicity: profile?.ethnicity,
      religion: profile?.religion,
      marital_status: profile?.marital_status,

      phone: profile?.phone,
      personal_email: profile?.personal_email,
      address: profile?.address,
      temporary_address:
        profile?.temporary_address,

      cccd: profile?.cccd,
      cccd_issue_date:
        profile?.cccd_issue_date,
      cccd_issue_place:
        profile?.cccd_issue_place,

      tax_code: profile?.tax_code,
      social_insurance:
        profile?.social_insurance,

      bank_name: profile?.bank_name,
      bank_account:
        profile?.bank_account,
      bank_owner:
        profile?.bank_owner,

      emergency_contact_name:
        profile?.emergency_contact_name,

      emergency_contact_phone:
        profile?.emergency_contact_phone
    }

    // HR / BGD update trực tiếp
    if (canEditJobInfo) {

      const { error } = await supabase
        .from('profiles')
        .update({
          ...updateData,

          department:
            profile?.department,

          position:
            profile?.position,

          join_date:
            profile?.join_date,

          contract_type:
            profile?.contract_type,

          salary:
            profile?.salary,

          manager_name:
            profile?.manager_name
        })
        .eq('id', user.id)

      if (error) {
        alert(error.message)
        return
      }

      alert('Cập nhật thành công')
      return
    }

    // Nhân viên gửi yêu cầu duyệt
    const { error } = await supabase
      .from('profile_update_requests')
      .insert([
        {
          user_id: user.id,
          data: updateData,
          status: 'PENDING'
        }
      ])

    if (error) {
      alert(error.message)
      return
    }

    alert(
      'Đã gửi yêu cầu cập nhật cho HR/BGD duyệt'
    )
  }

  async function uploadAvatar(
    e: any
  ) {

    const file = e.target.files[0]

    if (!file) return

    const fileExt =
      file.name.split('.').pop()

    const fileName =
      `${user.id}-${Date.now()}.${fileExt}`

    const { error } =
  await supabase.storage
    .from('avatars')
    .upload(`avatars/${fileName}`, file)

    if (error) {
      alert(error.message)
      return
    }

    const {
  data: { publicUrl }
} = supabase.storage
  .from('avatars')
  .getPublicUrl(`avatars/${fileName}`)

    setProfile({
      ...profile,
      avatar_url: publicUrl
    })
  }

  return (

    <div className="bg-white p-10 rounded shadow space-y-10">

      {/* HEADER */}
      <div className="flex gap-10">

        <div className="flex flex-col items-center">

          <img
            src={
              profile?.avatar_url
              ||
              'https://dummyimage.com/150x150/e5e7eb/6b7280.jpg&text=Avatar'
            }
            className="
              w-[150px]
              h-[150px]
              rounded-xl
              object-cover
              border
            "
          />

          <input
            type="file"
            accept="image/*"
            onChange={uploadAvatar}
            className="mt-3"
          />

        </div>

        <div className="flex-1">

          <h2 className="text-3xl font-bold mb-3">
            Hồ sơ nhân viên
          </h2>

          <p className="text-gray-500 leading-7">
            Hoàn thiện hồ sơ phục vụ:
            hợp đồng lao động,
            onboarding,
            bảo hiểm,
            tính lương,
            thuế TNCN,
            hồ sơ nhân sự nội bộ
          </p>

          {pendingRequest && (

            <div className="
              mt-5
              bg-yellow-100
              text-yellow-700
              p-4
              rounded
            ">
              Bạn đang có yêu cầu cập nhật
              chờ HR/BGD duyệt
            </div>

          )}

        </div>

      </div>

      {/* THÔNG TIN CÁ NHÂN */}
      <div>

        <h2 className="text-xl font-bold mb-5">
          Thông tin cá nhân
        </h2>

        <div className="grid grid-cols-2 gap-5">

          <input
            placeholder="Họ và tên"
            value={profile?.full_name || ''}
            onChange={(e) =>
              handleChange(
                'full_name',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            type="date"
            value={profile?.birth_date || ''}
            onChange={(e) =>
              handleChange(
                'birth_date',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Giới tính"
            value={profile?.gender || ''}
            onChange={(e) =>
              handleChange(
                'gender',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Nơi sinh"
            value={profile?.birth_place || ''}
            onChange={(e) =>
              handleChange(
                'birth_place',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Quốc tịch"
            value={profile?.nationality || ''}
            onChange={(e) =>
              handleChange(
                'nationality',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Dân tộc"
            value={profile?.ethnicity || ''}
            onChange={(e) =>
              handleChange(
                'ethnicity',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Tôn giáo"
            value={profile?.religion || ''}
            onChange={(e) =>
              handleChange(
                'religion',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Tình trạng hôn nhân"
            value={
              profile?.marital_status || ''
            }
            onChange={(e) =>
              handleChange(
                'marital_status',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

        </div>

      </div>

      {/* LIÊN HỆ */}
      <div>

        <h2 className="text-xl font-bold mb-5">
          Thông tin liên hệ
        </h2>

        <div className="grid grid-cols-2 gap-5">

          <input
            placeholder="Số điện thoại"
            value={profile?.phone || ''}
            onChange={(e) =>
              handleChange(
                'phone',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Email cá nhân"
            value={
              profile?.personal_email || ''
            }
            onChange={(e) =>
              handleChange(
                'personal_email',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Địa chỉ thường trú"
            value={profile?.address || ''}
            onChange={(e) =>
              handleChange(
                'address',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Địa chỉ tạm trú"
            value={
              profile?.temporary_address || ''
            }
            onChange={(e) =>
              handleChange(
                'temporary_address',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

        </div>

      </div>

      {/* CCCD + BẢO HIỂM */}
      <div>

        <h2 className="text-xl font-bold mb-5">
          CCCD • Thuế • Bảo hiểm
        </h2>

        <div className="grid grid-cols-2 gap-5">

          <input
            placeholder="Số CCCD"
            value={profile?.cccd || ''}
            onChange={(e) =>
              handleChange(
                'cccd',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            type="date"
            value={
              profile?.cccd_issue_date || ''
            }
            onChange={(e) =>
              handleChange(
                'cccd_issue_date',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Nơi cấp CCCD"
            value={
              profile?.cccd_issue_place || ''
            }
            onChange={(e) =>
              handleChange(
                'cccd_issue_place',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Mã số thuế"
            value={profile?.tax_code || ''}
            onChange={(e) =>
              handleChange(
                'tax_code',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Số BHXH"
            value={
              profile?.social_insurance || ''
            }
            onChange={(e) =>
              handleChange(
                'social_insurance',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

        </div>

      </div>

      {/* NGÂN HÀNG */}
      <div>

        <h2 className="text-xl font-bold mb-5">
          Thông tin ngân hàng
        </h2>

        <div className="grid grid-cols-2 gap-5">

          <input
            placeholder="Tên ngân hàng"
            value={profile?.bank_name || ''}
            onChange={(e) =>
              handleChange(
                'bank_name',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Số tài khoản"
            value={
              profile?.bank_account || ''
            }
            onChange={(e) =>
              handleChange(
                'bank_account',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="Tên chủ tài khoản"
            value={
              profile?.bank_owner || ''
            }
            onChange={(e) =>
              handleChange(
                'bank_owner',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

        </div>

      </div>

      {/* KHẨN CẤP */}
      <div>

        <h2 className="text-xl font-bold mb-5">
          Liên hệ khẩn cấp
        </h2>

        <div className="grid grid-cols-2 gap-5">

          <input
            placeholder="Tên người liên hệ"
            value={
              profile?.emergency_contact_name
              || ''
            }
            onChange={(e) =>
              handleChange(
                'emergency_contact_name',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

          <input
            placeholder="SĐT người liên hệ"
            value={
              profile?.emergency_contact_phone
              || ''
            }
            onChange={(e) =>
              handleChange(
                'emergency_contact_phone',
                e.target.value
              )
            }
            className="border p-3 rounded"
          />

        </div>

      </div>

      {/* CÔNG VIỆC */}
      <div>

        <h2 className="text-xl font-bold mb-5">
          Thông tin công việc
        </h2>

        <div className="grid grid-cols-2 gap-5">

          <input
            placeholder="Phòng ban"
            disabled={!canEditJobInfo}
            value={profile?.department || ''}
            onChange={(e) =>
              handleChange(
                'department',
                e.target.value
              )
            }
            className={`
              border p-3 rounded
              ${!canEditJobInfo
                ? 'bg-gray-100'
                : ''}
            `}
          />

          <input
            placeholder="Chức vụ"
            disabled={!canEditJobInfo}
            value={profile?.position || ''}
            onChange={(e) =>
              handleChange(
                'position',
                e.target.value
              )
            }
            className={`
              border p-3 rounded
              ${!canEditJobInfo
                ? 'bg-gray-100'
                : ''}
            `}
          />

          <input
            type="date"
            disabled={!canEditJobInfo}
            value={profile?.join_date || ''}
            onChange={(e) =>
              handleChange(
                'join_date',
                e.target.value
              )
            }
            className={`
              border p-3 rounded
              ${!canEditJobInfo
                ? 'bg-gray-100'
                : ''}
            `}
          />

          <input
            placeholder="Loại hợp đồng"
            disabled={!canEditJobInfo}
            value={
              profile?.contract_type || ''
            }
            onChange={(e) =>
              handleChange(
                'contract_type',
                e.target.value
              )
            }
            className={`
              border p-3 rounded
              ${!canEditJobInfo
                ? 'bg-gray-100'
                : ''}
            `}
          />

          <input
            placeholder="Mức lương"
            disabled={!canEditJobInfo}
            value={profile?.salary || ''}
            onChange={(e) =>
              handleChange(
                'salary',
                e.target.value
              )
            }
            className={`
              border p-3 rounded
              ${!canEditJobInfo
                ? 'bg-gray-100'
                : ''}
            `}
          />

          <input
            placeholder="Quản lý trực tiếp"
            disabled={!canEditJobInfo}
            value={
              profile?.manager_name || ''
            }
            onChange={(e) =>
              handleChange(
                'manager_name',
                e.target.value
              )
            }
            className={`
              border p-3 rounded
              ${!canEditJobInfo
                ? 'bg-gray-100'
                : ''}
            `}
          />

        </div>

      </div>

      <button
        onClick={saveProfile}
        className="
          bg-blue-500
          text-white
          px-6
          py-3
          rounded
        "
      >
        {canEditJobInfo
          ? 'Lưu thông tin'
          : 'Gửi yêu cầu cập nhật'}
      </button>

    </div>
  )
}