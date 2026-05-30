type Props = {
  selectedSheet: string
  setSelectedSheet: any
  logout: any
}

export default function Sidebar({
  selectedSheet,
  setSelectedSheet,
  logout
}: Props) {

  const menus = [

  'Thông tin cá nhân',

  'Chấm công',

  'Đơn nghỉ phép'

]

  return (

    <div className="
      w-[260px]
      bg-[#111827]
      text-white
      p-5
      flex
      flex-col
    ">

      <h1 className="
        text-2xl
        font-bold
        mb-10
      ">
        HRM System
      </h1>

      <div className="flex-1 space-y-2">

        {
          menus.map((item) => (

            <button
              key={item}
              onClick={() =>
                setSelectedSheet(item)
              }
              className={`
                w-full
                text-left
                p-3
                rounded
                transition

                ${
                  selectedSheet === item
                  ? 'bg-blue-500'
                  : 'bg-gray-800'
                }
              `}
            >
              {item}
            </button>

          ))
        }

      </div>

      <button
        onClick={logout}
        className="
          bg-red-500
          p-3
          rounded
          mt-5
        "
      >
        Đăng xuất
      </button>

    </div>
  )
}