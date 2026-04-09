export function Footer() {
  return (
    <footer className="bg-[#0d2b4e] text-white mt-20 pb-20 sm:pb-0">
      <div className="max-w-6xl mx-auto px-6 py-12 grid sm:grid-cols-3 gap-10">
        <div>
          <div className="font-display text-xl font-semibold mb-3">🦷 Dent<span className="text-[#1abc9c]">Care</span> Pro</div>
          <p className="text-slate-400 text-sm leading-relaxed">Professional dental care with a gentle touch. Your smile is our priority.</p>
        </div>
        <div>
          <h4 className="font-medium text-sm text-slate-300 uppercase tracking-wider mb-4">Services</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            {['General Checkup','Teeth Whitening','Dental Implants','Orthodontics','Root Canal','Veneers'].map(s => <li key={s}>{s}</li>)}
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-sm text-slate-300 uppercase tracking-wider mb-4">Contact</h4>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>📍 123 Dental Ave, New York, NY</li>
            <li>📞 +1 (555) 123-4567</li>
            <li>✉️ care@dentcarepro.com</li>
            <li>🕐 Mon–Fri: 8am – 6pm</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-700 py-5 text-center text-xs text-slate-500">
        © {new Date().getFullYear()} DentCare Pro. All rights reserved.
      </div>
    </footer>
  )
}
