import './globals.css'
import Link from 'next/link'

export default function NotFound() {
    return (
        <>
            <div
                className="relative min-h-screen w-full bg-cover bg-center flex flex-col justify-between p-8 md:p-16 text-white"
                style={{
                    backgroundImage: `url("https://images.unsplash.com/photo-1462690417829-5b41247f6b0e?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")`
                }}
            >
                {/* Background Overlay */}
                <div className="absolute inset-0 bg-black/40 z-0" />

                {/* Top-Left Content */}
                <div className="relative z-10 flex flex-col items-start gap-4 max-w-lg mt-12 md:mt-20">
                    <span className="text-xs font-mono tracking-widest text-white/70 uppercase">Error 404</span>
                    <h1
                        className="font-heading text-5xl md:text-8xl tracking-tight leading-none font-bold text-white"
                        style={{ color: '#fff' }}
                    >
                        PAGE NOT FOUND
                    </h1>
                    <p className="text-base text-white/80 leading-relaxed max-w-sm font-sans mt-2">
                        The highland coffee beans you are looking for might have been brewed, or the page path has moved.
                    </p>
                </div>

                {/* Footer / Home Link */}
                <div className="relative z-10 mb-8 md:mb-12">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-sm font-mono uppercase tracking-wider text-white hover:text-white/80 border-b border-white/40 pb-1 transition-colors duration-200"
                    >
                        Home →
                    </Link>
                </div>
            </div>
        </>
    )
}