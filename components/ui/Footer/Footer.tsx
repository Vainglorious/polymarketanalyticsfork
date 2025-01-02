export default function Footer() {
  return (
    <footer className="mx-auto max-w-[1920px] px-6 bg-[#060759]">
      <div className="flex flex-col items-center justify-between py-6 space-y-4 md:flex-row md:space-y-0 text-[#e5e5e5]">
        <div className="flex items-center text-sm">
          <span>
            Copyright &copy; {new Date().getFullYear()}{' '}
            <a
              href="https://primodata.org"
              className="text-[#e5e5e5] underline hover:text-[#d5d5d5]"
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
              className="inline-block h-6 ml-4 text-[#e5e5e5] bg-[#e5e5e5] rounded-full p-1 hover:bg-[#d5d5d5]"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
