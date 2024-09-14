export default function Footer() {
  return (
    <footer className="mx-auto max-w-[1920px] px-6 bg-gray-900">
      <div className="flex flex-col items-center justify-between py-6 space-y-4 md:flex-row text-white">
        <div>
          <span>
            &copy; {new Date().getFullYear()}{' '}
            <a
              href="https://primodata.org"
              className="text-white underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Primo Data
            </a>
            . All rights reserved.
          </span>
        </div>
        <div className="flex items-center">
          <span className="text-white">Created by Primo Data</span>
          <a
            href="https://x.com/primo_data"
            aria-label="Primo Data Link"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/twitter.svg"
              alt="Twitter Logo"
              className="inline-block h-6 ml-4 text-white bg-white rounded-full p-1"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
