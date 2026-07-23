export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="w-full bg-slate-50 border-t border-gray-200 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
        <div className="flex space-x-6 mb-4 md:mb-0">
          <span className="hover:text-slate-900 cursor-pointer transition-colors">Privacy</span>
          <span className="hover:text-slate-900 cursor-pointer transition-colors">Shipping</span>
          <span className="hover:text-slate-900 cursor-pointer transition-colors">FAQ</span>
        </div>
        <div>
          &copy; {currentYear} Let It Beans. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
