export default function Footer() {
  return (
    <footer className="mx-auto max-w-[1920px] px-6 bg-orange-500">
      <div className="flex items-center justify-between py-6 text-black/70">
        <div className="flex items-center text-sm">
          <span>
            Copyright &copy; {new Date().getFullYear()}{' '}
            <a
              href="https://primodata.org"
              className="text-black underline hover:text-black/80 transition-colors"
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
            href="https://x.com/primo_data"
            aria-label="Primo Data Link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/twitter.svg"
              alt="Twitter Logo"
              className="inline-block h-6 ml-4 rounded-full p-1 hover:bg-white/80 transition-colors"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
