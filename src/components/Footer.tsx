export default function Footer() {
  const year = new Date().getFullYear();
  
  return (
    <footer className="text-base-content text-sm py-4">
      <div className="container mx-auto flex flex-wrap justify-center space-x-6">
        <a href="/privacy" className="hover:text-primary-content transition">
          Privacy Policy
        </a>
        <a href="/terms" className="hover:text-primary-content transition">
          Terms of Use
        </a>
      </div>
      <p className="text-center mt-2">
        © 2025{year > 2025 ? `–${year}` : ""} MemEcho
      </p>
    </footer>
  );
}