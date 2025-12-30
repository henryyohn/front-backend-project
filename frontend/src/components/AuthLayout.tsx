import { Link } from 'react-router-dom'

export function AuthLayout({
  active,
  title = 'Cool Wishlist App',
  subtitle = '你的愿望，在此闪耀',
  children,
}: {
  active: 'login' | 'register'
  title?: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div className="dark font-display">
      <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background-dark p-4">
        <div className="absolute inset-0 z-0">
          {/* 背景渐变（贴近效果图） */}
          <div className="absolute inset-0 bg-[radial-gradient(1200px_800px_at_50%_0%,rgba(151,25,240,0.22),transparent_55%),radial-gradient(900px_700px_at_75%_55%,rgba(34,211,238,0.18),transparent_55%),radial-gradient(900px_700px_at_20%_60%,rgba(151,25,240,0.18),transparent_60%)]" />
          {/* 旋转光斑 */}
          <div className="absolute left-1/4 top-1/4 h-96 w-96 rounded-full bg-primary/20 blur-3xl filter animate-[spin_20s_linear_infinite]" />
          <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl filter animate-[spin_25s_linear_infinite_reverse]" />
        </div>

        <div className="relative z-10 flex w-full max-w-md flex-col items-center">
          <div className="w-full">
            <h1 className="px-4 pb-2 pt-6 text-center text-3xl font-extrabold leading-tight tracking-tight text-white md:text-4xl">
              {title}
            </h1>
            <p className="px-4 pb-6 pt-1 text-center text-base font-normal leading-normal text-gray-400">{subtitle}</p>
          </div>

          {/* 玻璃卡片：边框+渐变+阴影，贴近效果图 */}
          <div className="w-full rounded-2xl border border-white/10 bg-[linear-gradient(135deg,rgba(151,25,240,0.12),rgba(34,211,238,0.10))] p-2 shadow-[0_25px_80px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl">
            <div className="flex p-1">
              <div className="flex h-12 flex-1 items-center justify-center rounded-full bg-black/25 p-1">
                <Link
                  to="/login"
                  className={[
                    'flex h-full grow items-center justify-center overflow-hidden rounded-full px-2 text-sm font-medium leading-normal transition-all duration-300',
                    active === 'login'
                      ? 'bg-primary text-white shadow-[0_10px_30px_-10px_rgba(151,25,240,0.9)]'
                      : 'text-gray-300 hover:text-white',
                  ].join(' ')}
                >
                  登录
                </Link>
                <Link
                  to="/register"
                  className={[
                    'flex h-full grow items-center justify-center overflow-hidden rounded-full px-2 text-sm font-medium leading-normal transition-all duration-300',
                    active === 'register'
                      ? 'bg-primary text-white shadow-[0_10px_30px_-10px_rgba(151,25,240,0.9)]'
                      : 'text-gray-300 hover:text-white',
                  ].join(' ')}
                >
                  注册
                </Link>
              </div>
            </div>

            {children}
          </div>
        </div>
      </div>
    </div>
  )
}


