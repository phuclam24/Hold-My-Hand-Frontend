import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/stores'
import { notify } from '@/lib/toast'
import { Mail, Lock, User, UserPlus, Eye, EyeOff, Loader2, ArrowLeft, AlertCircle, Sparkles } from 'lucide-react'
import ParticleCanvas from '@/components/landing/ParticleCanvas'
import type { RegisterRequest } from '@/types'

export default function Register() {
  const navigate = useNavigate()
  const { register, isLoading, error: storeError, clearError } = useAuthStore()

  const [form, setForm] = useState({
    username: '',
    email: '',
    displayName: '',
    password: '',
    confirmPassword: '',
  })
  const [localError, setLocalError] = useState<string | null>(null)
  const [focus, setFocus] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleInputChange = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    if (localError) setLocalError(null)
    if (storeError) clearError()
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLocalError(null)
    clearError()

    const trimmedUsername = form.username.trim()
    const trimmedEmail = form.email.trim()
    const trimmedDisplayName = form.displayName.trim()

    // 1. Validate username
    if (!trimmedUsername) {
      const msg = 'Vui lòng nhập tên đăng nhập'
      setLocalError(msg)
      notify.error(msg)
      return
    }
    if (trimmedUsername.length < 3) {
      const msg = 'Tên đăng nhập phải có ít nhất 3 ký tự'
      setLocalError(msg)
      notify.error(msg)
      return
    }
    if (/\s/.test(trimmedUsername)) {
      const msg = 'Tên đăng nhập không được chứa khoảng trắng'
      setLocalError(msg)
      notify.error(msg)
      return
    }

    // 2. Validate email
    if (!trimmedEmail) {
      const msg = 'Vui lòng nhập địa chỉ email'
      setLocalError(msg)
      notify.error(msg)
      return
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(trimmedEmail)) {
      const msg = 'Địa chỉ email không đúng định dạng (vd: player@example.com)'
      setLocalError(msg)
      notify.error(msg)
      return
    }

    // 3. Validate password
    if (!form.password) {
      const msg = 'Vui lòng nhập mật khẩu'
      setLocalError(msg)
      notify.error(msg)
      return
    }
    if (form.password.length < 6) {
      const msg = 'Mật khẩu phải có ít nhất 6 ký tự'
      setLocalError(msg)
      notify.error(msg)
      return
    }

    // 4. Validate confirm password
    if (form.password !== form.confirmPassword) {
      const msg = 'Mật khẩu xác nhận không khớp'
      setLocalError(msg)
      notify.error(msg)
      return
    }

    // Prepare payload (POST /api/auth/register)
    // username, email, password và displayName tùy chọn
    const payload: RegisterRequest = {
      username: trimmedUsername,
      email: trimmedEmail,
      password: form.password,
      ...(trimmedDisplayName ? { displayName: trimmedDisplayName } : {}),
    }

    try {
      await register(payload)
      notify.success('Đăng ký tài khoản thành công! Hãy đăng nhập để bắt đầu cuộc phiêu lưu.', 'Chào mừng')
      navigate('/login', {
        state: {
          registered: true,
          username: trimmedUsername,
        },
      })
    } catch (err: any) {
      const status = err.response?.status
      let errorMsg = 'Đăng ký thất bại. Vui lòng thử lại sau.'

      if (status === 409) {
        errorMsg =
          err.response?.data?.message ||
          (typeof err.response?.data === 'string' ? err.response.data : '') ||
          'Tên đăng nhập hoặc email đã tồn tại trong hệ thống. Vui lòng chọn thông tin khác.'
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message
      } else if (typeof err.response?.data === 'string') {
        errorMsg = err.response.data
      }

      setLocalError(errorMsg)
      notify.error(errorMsg, status === 409 ? 'Trùng thông tin đăng ký' : 'Lỗi đăng ký')
    }
  }

  const fieldClass = (key: string) =>
    `flex items-center gap-3 rounded-xl border bg-[#0b0e17]/90 px-4 transition-all duration-300 ${
      focus === key
        ? 'border-amber-400/80 shadow-[0_0_24px_-6px_rgba(243,178,46,0.55)]'
        : 'border-slate-800 hover:border-slate-700'
    }`

  const inputClass =
    'w-full bg-transparent py-3.5 font-mono text-sm text-white placeholder:text-slate-600 focus:outline-none'

  const activeError = localError || storeError

  return (
    <div className="relative flex min-h-screen w-full flex-col overflow-hidden bg-[#06080e] text-slate-100 font-sans selection:bg-amber-400 selection:text-slate-950">
      {/* ─── Background ─── */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <img
          src="/world-secret-garden.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06080e] via-[#06080e]/70 to-[#06080e]/92" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(6,8,14,0.88)_100%)]" />

        <div className="absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-[120px] animate-pulse" />
        <div
          className="absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-amber-500/10 blur-[120px] animate-pulse"
          style={{ animationDelay: '2s' }}
        />

        <div className="absolute inset-0 opacity-60">
          <ParticleCanvas snowCount={40} embersCount={14} />
        </div>
      </div>

      {/* ─── Header ─── */}
      <header className="relative z-20 flex w-full items-center justify-between px-6 py-6 sm:px-8 md:px-12 lg:px-16">
        <Link to="/" className="group flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="Hold My Hand"
            className="h-10 w-10 rounded-lg object-cover shadow-lg shadow-amber-500/20 transition-transform group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="text-lg font-black leading-none tracking-tight text-white">
              HOLD MY HAND
            </span>
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-400">
              GAME PORTAL CO-OP
            </span>
          </div>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Trang chủ
        </Link>
      </header>

      {/* ─── Main ─── */}
      <main className="relative z-20 flex w-full flex-1 items-center justify-center px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[500px]"
        >
          <div className="mb-6 text-center">
            <div className="mb-3 inline-flex items-center justify-center gap-3">
              <img
                src="/logo.jpg"
                alt="Hold My Hand"
                className="h-12 w-12 rounded-xl object-cover shadow-lg shadow-amber-500/25"
              />
              <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-pink-400 bg-clip-text text-2xl font-black text-transparent">
                Hold My Hand
              </span>
            </div>
            <h1 className="text-3xl font-black text-white">TẠO TÀI KHOẢN MỚI</h1>
            <p className="mt-1 text-sm text-slate-400">
              Đăng ký để bước vào hành trình phiêu lưu cùng người bạn đồng hành
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/60 p-7 shadow-2xl backdrop-blur-2xl">
            {activeError && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs font-medium text-rose-300 shadow-sm"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                <span className="leading-relaxed">{activeError}</span>
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Username */}
              <div>
                <label className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  <span>Tên đăng nhập <span className="text-amber-400">*</span></span>
                  <span className="text-[10px] lowercase font-normal text-slate-500">tối thiểu 3 ký tự</span>
                </label>
                <div className={fieldClass('username')}>
                  <span
                    className={`shrink-0 transition-colors ${
                      focus === 'username' ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  >
                    <User className="h-5 w-5" />
                  </span>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) => handleInputChange('username', e.target.value)}
                    onFocus={() => setFocus('username')}
                    onBlur={() => setFocus(null)}
                    placeholder="vd: adventurer_01"
                    autoComplete="username"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  <span>Email <span className="text-amber-400">*</span></span>
                  <span className="text-[10px] lowercase font-normal text-slate-500">để nhận thông báo & hồ sơ</span>
                </label>
                <div className={fieldClass('email')}>
                  <span
                    className={`shrink-0 transition-colors ${
                      focus === 'email' ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  >
                    <Mail className="h-5 w-5" />
                  </span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    onFocus={() => setFocus('email')}
                    onBlur={() => setFocus(null)}
                    placeholder="player@example.com"
                    autoComplete="email"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Display Name (Optional) */}
              <div>
                <label className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300">
                  <span>Tên hiển thị</span>
                  <span className="text-[10px] font-normal text-amber-300/80">Tùy chọn</span>
                </label>
                <div className={fieldClass('displayName')}>
                  <span
                    className={`shrink-0 transition-colors ${
                      focus === 'displayName' ? 'text-amber-400' : 'text-slate-500'
                    }`}
                  >
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <input
                    type="text"
                    value={form.displayName}
                    onChange={(e) => handleInputChange('displayName', e.target.value)}
                    onFocus={() => setFocus('displayName')}
                    onBlur={() => setFocus(null)}
                    placeholder="Tên hoặc biệt danh hiển thị trong game"
                    autoComplete="nickname"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Password & Confirm */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    Mật khẩu <span className="text-amber-400">*</span>
                  </label>
                  <div className={fieldClass('password')}>
                    <span
                      className={`shrink-0 transition-colors ${
                        focus === 'password' ? 'text-amber-400' : 'text-slate-500'
                      }`}
                    >
                      <Lock className="h-5 w-5" />
                    </span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={form.password}
                      onChange={(e) => handleInputChange('password', e.target.value)}
                      onFocus={() => setFocus('password')}
                      onBlur={() => setFocus(null)}
                      placeholder="Tối thiểu 6 ký tự"
                      autoComplete="new-password"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="shrink-0 text-slate-500 transition-colors hover:text-amber-300"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    Xác nhận <span className="text-amber-400">*</span>
                  </label>
                  <div className={fieldClass('confirmPassword')}>
                    <span
                      className={`shrink-0 transition-colors ${
                        focus === 'confirmPassword' ? 'text-amber-400' : 'text-slate-500'
                      }`}
                    >
                      <Lock className="h-5 w-5" />
                    </span>
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      required
                      value={form.confirmPassword}
                      onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                      onFocus={() => setFocus('confirmPassword')}
                      onBlur={() => setFocus(null)}
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      aria-label={showConfirm ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      className="shrink-0 text-slate-500 transition-colors hover:text-amber-300"
                    >
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 py-3.5 font-bold text-white shadow-lg shadow-orange-500/30 transition-all hover:scale-[1.02] hover:shadow-orange-500/50 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    ĐANG TẠO TÀI KHOẢN...
                  </>
                ) : (
                  <>
                    <UserPlus className="h-5 w-5" />
                    ĐĂNG KÝ NGAY
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-center text-sm text-slate-400">
              Đã có tài khoản?{' '}
              <Link
                to="/login"
                className="font-bold text-amber-400 transition-colors hover:text-amber-300 underline underline-offset-4"
              >
                Đăng nhập ngay
              </Link>
            </p>
          </div>
        </motion.div>
      </main>

      {/* ─── Footer ─── */}
      <footer className="relative z-20 flex w-full items-center justify-center gap-4 border-t border-white/5 px-6 py-6 text-[11px] font-bold uppercase tracking-widest text-slate-600 sm:px-8 md:px-12 lg:px-16">
        <span>HOLD MY HAND · GAME PORTAL CO-OP</span>
        <span className="hidden sm:inline">|</span>
        <span className="hidden sm:inline">HAI NGƯỜI. MỘT HÀNH TRÌNH.</span>
      </footer>
    </div>
  )
}
