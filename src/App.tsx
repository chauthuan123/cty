import { useEffect, useState } from 'react'

import { supabase } from './lib/supabase'

import Sidebar from './components/Sidebar'

import PersonalInfoSheet from './components/sheets/PersonalInfoSheet'

import AttendanceSheet from './components/sheets/AttendanceSheet'

import LeaveRequestSheet from './components/sheets/LeaveRequestSheet'

export default function App() {

  // LOGIN

  const [email, setEmail] =
    useState('')

  const [password, setPassword] =
    useState('')

  // USER

  const [user, setUser] =
    useState<any>(null)

  const [profile, setProfile] =
    useState<any>(null)

  // REQUEST
  
  const [
    pendingRequest,
    setPendingRequest
  ] = useState(false)

  // SHEET

  const [
    selectedSheet,
    setSelectedSheet
  ] = useState('Thông tin cá nhân')

  // LOAD

  useEffect(() => {

    checkUser()

  }, [])

  // TẠO PROFILE

  async function createProfileIfNotExists(
    authUser: any
  ) {

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .maybeSingle()

    if (!data) {

      await supabase
        .from('profiles')
        .insert([
          {
            id: authUser.id,
            company_email: authUser.email,
            role: 'NHAN_VIEN'
          }
        ])
    }
  }

  // LOAD PROFILE

  async function getProfile(
    userId: string
  ) {

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()

    if (data) {
      setProfile(data)
    }

    // CHECK REQUEST

    const {
      data: requests
    } = await supabase
      .from('profile_update_requests')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'PENDING')

    if (
      requests &&
      requests.length > 0
    ) {

      setPendingRequest(true)

    } else {

      setPendingRequest(false)
    }
  }

  // CHECK LOGIN

  async function checkUser() {

    const {
      data: { session }
    } =
    await supabase.auth.getSession()

    if (session) {

      setUser(session.user)

      await createProfileIfNotExists(
        session.user
      )

      await getProfile(
        session.user.id
      )
    }
  }

  // LOGIN

  async function login() {

    const { error } =
      await supabase.auth
        .signInWithPassword({
          email,
          password
        })

    if (error) {

      alert(error.message)

      return
    }

    checkUser()
  }

  // LOGOUT

  async function logout() {

    await supabase.auth.signOut()

    setUser(null)

    setProfile(null)
  }

  // LOGIN PAGE

  if (!user) {

    return (

      <div className="
        h-screen
        flex
        items-center
        justify-center
        bg-gray-100
      ">

        <div className="
          bg-white
          p-10
          rounded
          shadow
          w-[400px]
        ">

          <h1 className="
            text-3xl
            font-bold
            mb-5
          ">
            HRM Login
          </h1>

          <input
            type="email"
            placeholder="Company Email"
            className="
              border
              p-3
              w-full
              mb-3
              rounded
            "
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
          />

          <input
            type="password"
            placeholder="Password"
            className="
              border
              p-3
              w-full
              mb-5
              rounded
            "
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
          />

          <button
            onClick={login}
            className="
              bg-blue-500
              text-white
              w-full
              p-3
              rounded
            "
          >
            Login
          </button>

        </div>

      </div>
    )
  }

  // DASHBOARD

  return (

    <div className="h-screen flex">

      <Sidebar
        selectedSheet={selectedSheet}
        setSelectedSheet={
          setSelectedSheet
        }
        logout={logout}
      />

      <div className="
        flex-1
        p-10
        bg-gray-100
        overflow-auto
      ">

        <h1 className="
          text-3xl
          font-bold
          mb-5
        ">
          {selectedSheet}
        </h1>

        {/* THÔNG TIN CÁ NHÂN */}

        {
          selectedSheet ===
          'Thông tin cá nhân'
          &&
          (
            <PersonalInfoSheet
              user={user}
              profile={profile}
              setProfile={setProfile}
              pendingRequest={
                pendingRequest
              }
            />
          )
        }

        {/* CHẤM CÔNG */}

        {
          selectedSheet ===
          'Chấm công'
          &&
          (
            <AttendanceSheet
              user={user}
            />
          )
        }

         {
          selectedSheet ===
          'Đơn nghỉ phép'
          && (
           <LeaveRequestSheet
            user={user}
            profile={profile}
          />
        )
      }

      </div>

    </div>
  )
}