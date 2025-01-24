export default function Footer() {
  return (
    <footer className="mx-auto max-w-[1920px] px-6 bg-[#1652f0]">
      <div className="flex items-center justify-between py-6 text-white/70">
        <div className="flex items-center text-sm">
          <span>
            Copyright &copy; {new Date().getFullYear()}{' '}
            <a
              href="https://x.com/primo_data"
              className="text-white underline hover:text-white/80 transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              Primo Data
            </a>
            . All rights reserved.
          </span>
        </div>
        <div className="flex items-center">
          <a
            href="https://x.com/poly_data"
            aria-label="Primo Data Link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/twitter.svg"
              alt="Twitter Logo"
              className="inline-block h-6 ml-4 rounded-full p-1 hover:bg-white/20 transition-colors invert"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
